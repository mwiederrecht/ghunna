import { ALEF, ALEF_MAKSURA, FEH, HAMZAT_WASL, HAMZA_FAMILY, NOON, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { Word } from "../../tokenizer.js";
import { HAFS_READING_EXCEPTIONS, type ReadingExceptions } from "../common/reading-exceptions.js";
import { resolveReading } from "../common/resolve-reading.js";
import type { Reading, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { QALUN } from "../../riwayah.js";
import { qalunSuiReading } from "./sui.js";
import { qalunUlaReading } from "./ula.js";
import { QALUN_REDUCED_VOWELS, qalunReducedVowel } from "./reduced-vowels.js";
import { qalunMahyaya } from "./yaat.js";
import { qalunAlImranOpening } from "./opening.js";

/** Qālūn does not inherit Ḥafṣ's lexical imālah or ṣād-to-sīn readings. */
const EXCEPTIONS: ReadingExceptions = {
  softenedHamza: () => false,
  inclinedVowel: () => false,
  ...(HAFS_READING_EXCEPTIONS.waslVerbVowel ? { waslVerbVowel: HAFS_READING_EXCEPTIONS.waslVerbVowel } : {}),
};

function alignWord(target: readonly ReadingPosition[], source: Word | undefined): { positions?: ReadingPosition[]; reason?: string } {
  if (!source) return { reason: "no-aligned-source" };
  if (target.length !== source.letters.length) return { reason: "word-shape-differs" };
  const positions: ReadingPosition[] = [];
  for (let i = 0; i < target.length; i++) {
    const p = target[i]!, original = source.letters[i]!;
    const wasl = original.base === HAMZAT_WASL && p.base === ALEF;
    const sameHamzah = HAMZA_FAMILY.has(original.base) && HAMZA_FAMILY.has(p.base);
    const previous = source.letters[i - 1], targetPrevious = target[i - 1];
    const sameYa = [YEH, ALEF_MAKSURA].includes(original.base) && [YEH, ALEF_MAKSURA].includes(p.base) &&
      !p.vowel && !p.tanwin && !p.shadda && previous?.vowel === "kasra" && targetPrevious?.vowel === "kasra";
    if (!wasl && !sameHamzah && !sameYa && original.base !== p.base) return { reason: "word-shape-differs" };
    if (!wasl && (original.vowel !== p.vowel || original.tanwin !== p.tanwin || original.shadda !== p.shadda))
      return { reason: "word-vocalization-differs" };
    // Bare carriers after a seated hamzah can have lexical silence that is
    // not recoverable from these fields. Do not consult the printed zero.
    if (p.base === WAW && !p.vowel && !p.tanwin && !p.shadda && previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "damma")
      return { reason: "ambiguous-carrier" };
    // The alif in anā has connection- and recitation-specific behavior.
    const prefix = source.letters[0] && [WAW, FEH].includes(source.letters[0]!.base) ? 1 : 0;
    if (p.base === ALEF && i === prefix + 2 && target.length === prefix + 3 &&
        !!source.letters[prefix] && HAMZA_FAMILY.has(source.letters[prefix]!.base) &&
        source.letters[prefix + 1]?.base === NOON && source.letters[prefix + 1]?.vowel === "fatha") {
      positions.push({ ...p, silent: "wasl", lexeme: "ana" });
      continue;
    }
    positions.push(wasl ? { ...p, base: HAMZAT_WASL, vowel: null } : p);
  }
  return { positions };
}

/** Produce only independently aligned ordinary readings. Unsupported words
 * are explicit unresolved positions and block cross-word rule predicates. */
export function qalunReading(text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions): Reading {
  const grouped = new Map<number, ReadingPosition[]>();
  for (const item of input) if (item.kind === "position") {
    const list = grouped.get(item.position.word) ?? [];
    list.push(item.position); grouped.set(item.position.word, list);
  }
  const replacements = new Map<string, ReadingPosition>(), unresolved = new Map<number, string>();
  for (const [word, positions] of grouped) {
    const match = alignWord(positions, opts.alignedSourceWords?.[word]);
    if (!match.positions) { unresolved.set(word, match.reason ?? "word-unresolved"); continue; }
    for (const p of match.positions) replacements.set(`${p.word}:${p.letter}`, p);
  }
  const normalized = input.map((item): ReadingInputItem => item.kind === "position" ?
    { kind: "position", position: replacements.get(`${item.position.word}:${item.position.letter}`) ?? item.position } : item);
  const base = resolveReading(text, normalized, EXCEPTIONS);
  const isSui = opts.verseRef?.surah === 12 && opts.verseRef.ayah === 53;
  const stopAtSui = input.some((item) => item.kind === "word-end" && item.word === 6 && item.stop);
  const sui = isSui ? qalunSuiReading(grouped.get(6) ?? [], grouped.get(7)?.[0], stopAtSui, opts.riwayah ?? QALUN) : undefined;
  const isUla = opts.verseRef?.surah === 53 && opts.verseRef.ayah === 49;
  const firstStop = input.some((item) => item.kind === "word-end" && item.word === 2 && item.stop);
  const secondStart = input.some((item) => item.kind === "word-start" && item.word === 3 && item.utteranceStart);
  const secondStop = input.some((item) => item.kind === "word-end" && item.word === 3 && item.stop);
  const ula = isUla ? qalunUlaReading(grouped.get(2) ?? [], grouped.get(3) ?? [], firstStop, secondStart, secondStop, opts.riwayah ?? QALUN) : undefined;
  const reducedSite = QALUN_REDUCED_VOWELS.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef.ayah);
  const reducedStart = reducedSite ? input.some((item) => item.kind === "word-start" && item.word === reducedSite.word && item.utteranceStart) : false;
  const reducedStop = reducedSite ? input.some((item) => item.kind === "word-end" && item.word === reducedSite.word && item.stop) : false;
  const reduced = reducedSite ? qalunReducedVowel(reducedSite, grouped.get(reducedSite.word) ?? [], reducedStart, reducedStop, opts.riwayah ?? QALUN) : undefined;
  const isMahyaya = opts.verseRef?.surah === 6 && opts.verseRef.ayah === 164;
  const mahyayaStart = input.some((item) => item.kind === "word-start" && item.word === 4 && item.utteranceStart);
  const mahyayaStop = input.some((item) => item.kind === "word-end" && item.word === 4 && item.stop);
  const mahyaya = isMahyaya ? qalunMahyaya(grouped.get(4) ?? [], mahyayaStart, mahyayaStop, opts.riwayah ?? QALUN) : undefined;
  const opening = opts.verseRef?.surah === 3 && opts.verseRef.ayah === 1 ? qalunAlImranOpening(grouped.get(0) ?? []) : undefined;
  const seen = new Set<string>(), items: ReadingItem[] = [];
  for (const item of base.items) {
    if (opening && "origin" in item && item.origin.word === 0) {
      if (!seen.has("opening")) { seen.add("opening"); items.push(...opening); }
      continue;
    }
    if (sui && "origin" in item && item.origin.word === 6) {
      if (!seen.has("sui")) { seen.add("sui"); items.push(...sui.items); }
      continue;
    }
    if (ula && "origin" in item && (item.origin.word === 2 || item.origin.word === 3)) {
      const key = `ula${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...(item.origin.word === 2 ? ula.first : ula.second)); }
      continue;
    }
    if (reduced && reducedSite && "origin" in item && item.origin.word === reducedSite.word) {
      if (!seen.has("reduced")) { seen.add("reduced"); items.push(...reduced.items); }
      continue;
    }
    if (mahyaya && "origin" in item && item.origin.word === 4) {
      if (!seen.has("mahyaya")) { seen.add("mahyaya"); items.push(...mahyaya.items); }
      continue;
    }
    if (!("origin" in item) || !unresolved.has(item.origin.word)) { items.push(item); continue; }
    const key = `${item.origin.word}:${item.origin.letter}`;
    if (!seen.has(key)) {
      seen.add(key);
      items.push({ kind: "unresolved", origin: item.origin, reason: unresolved.get(item.origin.word)! });
    }
  }
  return { ...base, items, ...(sui?.pair ? { crossHamzas: [sui.pair] } : {}), ...((ula || mahyaya) ? { lexicalChoices: [...(ula ? [ula.choice] : []), ...(mahyaya ? [mahyaya.choice] : [])] } : {}),
    ...(reduced ? { vowelChoices: [reduced.choice] } : {}) };
}
