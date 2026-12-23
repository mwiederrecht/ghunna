import { ALEF, ALEF_MAKSURA, FEH, HAMZAT_WASL, HAMZA_FAMILY, NOON, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { Word } from "../../tokenizer.js";
import { HAFS_READING_EXCEPTIONS, type ReadingExceptions } from "../common/reading-exceptions.js";
import { resolveReading } from "../common/resolve-reading.js";
import type { Reading, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";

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
  const seen = new Set<string>(), items: ReadingItem[] = [];
  for (const item of base.items) {
    if (!("origin" in item) || !unresolved.has(item.origin.word)) { items.push(item); continue; }
    const key = `${item.origin.word}:${item.origin.letter}`;
    if (!seen.has(key)) {
      seen.add(key);
      items.push({ kind: "unresolved", origin: item.origin, reason: unresolved.get(item.origin.word)! });
    }
  }
  return { ...base, items };
}
