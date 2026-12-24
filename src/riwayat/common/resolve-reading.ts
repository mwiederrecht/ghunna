import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, QAF, SEEN, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, THEH, WAW, YEH } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem, SoundOrigin } from "./phonology.js";
import type { ReadingInputItem, ReadingPosition } from "./reading-input.js";
import { isOpeningLetters, openingReading } from "./opening-reading.js";
import { HAFS_READING_EXCEPTIONS, type ReadingExceptions } from "./reading-exceptions.js";
import { endsInUnwrittenYa, isJunctionVowel, isYawmaidhin } from "./junction-vowel.js";
import { isLinkingSakinParticle } from "./linking-sakin.js";
import { isArticleLam, isSunArticleLam, isVerbLam } from "./article-reading.js";

interface SourceWord { positions: ReadingPosition[]; start: boolean; stop: boolean }

function vowelOfTanwin(value: "fath" | "damm" | "kasr"): Vowel {
  return value === "fath" ? "fatha" : value === "damm" ? "damma" : "kasra";
}
function bare(p: ReadingPosition): boolean { return !p.vowel && !p.tanwin && !p.shadda && !p.sukun; }
function maddVowel(word: readonly ReadingPosition[], i: number, exceptions: ReadingExceptions): Vowel | undefined {
  const p = word[i]!;
  if (p.silent || !bare(p)) return undefined;
  if (p.base === SMALL_WAW) return "damma";
  if (p.base === SMALL_YEH) return "kasra";
  let j = i - 1;
  while (j >= 0) {
    const q = word[j]!;
    if (q.silent || ([ALEF, ALEF_MAKSURA, WAW].includes(q.base) && bare(q))) j--;
    else break;
  }
  const previous = word[j];
  if (!previous) return undefined;
  // Some editions write final ā as maqṣūrah without a separate small alif.
  // When a small alif follows, that next position is the sounded carrier.
  if (p.base === ALEF_MAKSURA && word[i + 1]?.base !== DAGGER_ALIF && previous.vowel === "fatha") return "fatha";
  if ((p.base === ALEF || p.base === DAGGER_ALIF) && (previous.vowel === "fatha" || exceptions.inclinedVowel(word, j) || (p.base === DAGGER_ALIF && previous.tanwin === "fath"))) return "fatha";
  if ((p.base === YEH || p.base === ALEF_MAKSURA) && previous.vowel === "kasra") return "kasra";
  if (p.base === WAW && previous.vowel === "damma") return "damma";
  return undefined;
}

function waslStartVowel(positions: readonly ReadingPosition[], exceptions: ReadingExceptions): Vowel | undefined {
  const a = positions[1]?.base, b = positions[2]?.base;
  const noun = (a === BEH && b === NOON) || (a === MEEM && b === 0x0631) || (a === THEH && b === NOON) || (a === SEEN && b === MEEM);
  if (a !== LAM && positions[1]?.shadda && positions[1]?.vowel === "damma") return "damma";
  if (a !== LAM && !noun && positions[2]?.vowel === "damma") return exceptions.waslVerbVowel?.(positions);
  return a === LAM && !isVerbLam(positions, 1) ? "fatha" : "kasra";
}

/** Abū ʿAmr's two words with ḍammah among his kasrahs (495–497). */
const isQulOrAw = (word: readonly ReadingPosition[], prefix: number) => word.length === prefix + 2 &&
  (word[prefix]!.base === QAF && word[prefix + 1]!.base === LAM || word[prefix]!.base === ALEF_HAMZA_ABOVE && word[prefix + 1]!.base === WAW);

/** Resolve a spelling using the supplied recitation's lexical policies.
 * Unestablished lexical cases remain explicit unresolved events. */
export function resolveReading(text: string, input: readonly ReadingInputItem[], exceptions: ReadingExceptions = HAFS_READING_EXCEPTIONS,
  params?: Pick<RiwayahParams, "waslSakinVowel">): Reading {
  const words: SourceWord[] = [];
  for (const item of input) {
    if (item.kind === "word-start") words[item.word] = { positions: [], start: item.utteranceStart, stop: false };
    else if (item.kind === "position") words[item.position.word]!.positions.push(item.position);
    else if (item.kind === "word-end") words[item.word]!.stop = item.stop;
  }
  const items: ReadingItem[] = [{ kind: "verse-boundary", edge: "start" }];
  const sourceWords = words.map((word) => word.positions);
  words.forEach((word, wi) => {
    // A recitation's own lexical policy identifies silent carriers without
    // looking at an outcome sign; explicit flags come from lexical readers.
    let positions = word.positions.map((p, i) => p.silent || !exceptions.silentCarrier ? p :
      { ...p, silent: exceptions.silentCarrier(word.positions, i, { words: sourceWords, wordIndex: wi }) ?? null });
    const nextPositions = words[wi + 1]?.positions;
    if (nextPositions?.[0]?.base === HAMZAT_WASL && isLinkingSakinParticle(positions)) {
      const i = positions.length - 1, original = positions[i]!;
      const starts = waslStartVowel(nextPositions, exceptions);
      const prefix = positions[0] && [WAW, FEH].includes(positions[0]!.base) && positions[0]!.vowel === "fatha" ? 1 : 0;
      const minArticle = positions[prefix]?.base === MEEM && positions[prefix]?.vowel === "kasra" && nextPositions[1]?.base === LAM;
      const vowel = word.stop ? null : minArticle ? "fatha" : starts === "damma" && (params?.waslSakinVowel === "follow-start" || params?.waslSakinVowel === "qul-aw-damma" && isQulOrAw(positions, prefix)) ? "damma" : "kasra";
      const linkingUnresolved = !word.stop && !minArticle && params?.waslSakinVowel === "follow-start" && !starts;
      positions = positions.map((p, at) => at === i ? { ...original, vowel, underlyingSakin: true, ...(linkingUnresolved ? { linkingUnresolved } : {}) } : p);
    }
    if (word.stop) {
      const final = positions.length - 1 - [...positions].reverse().findIndex((p) => !p.silent), sounded = positions.slice(0, final + 1);
      if (isYawmaidhin(sounded)) positions = positions.map((p, at) => at === final ? { ...p, tanwin: null, underlyingSakin: true } : p);
      else if (nextPositions?.[0]?.base === HAMZAT_WASL && isJunctionVowel(sounded)) {
        const at = sounded.at(-1)!.base === ALEF ? final - 1 : final;
        positions = positions.map((p, i) => i === at ? { ...p, underlyingSakin: true } : p);
      } else if (endsInUnwrittenYa(sounded))
        positions = [...positions.slice(0, final + 1), { ...positions[final]!, base: SMALL_YEH, vowel: null, sukun: false }, ...positions.slice(final + 1)];
    }
    let initialWaslVowel: Vowel | undefined;
    let last = positions.length - 1;
    while (last >= 0 && ["always", "link", "ya"].includes(positions[last]!.silent ?? "")) last--;
    const silaAtStop = word.stop && last > 0 && [SMALL_WAW, SMALL_YEH].includes(positions[last]!.base) && [HEH, MEEM].includes(positions[last - 1]!.base) ? last : -1;
    if (silaAtStop >= 0) last--;
    const opening = isOpeningLetters(positions);
    if (opening) {
      items.push(...openingReading(positions));
      items.push({ kind: "word-boundary", afterWord: wi, stop: word.stop });
      return;
    }
    positions.forEach((p, i) => {
      const origin: SoundOrigin = { word: p.word, letter: p.letter, range: p.range }, before0 = positions[i - 1];
      // In al-layl and the relative pronouns the article and the initial
      // lexical lām share one written, doubled lām. Preserve both origins so
      // the article pass can name the assimilation (Tuhfat al-Aṭfāl 26–27).
      if (before0?.base === HAMZAT_WASL && p.base === LAM && p.shadda && p.vowel === "fatha")
        items.push({ kind: "omitted", origin, reason: "sun-article-lam", base: LAM, mergedInto: origin });
      if (p.linkingUnresolved) items.push({ kind: "unresolved", origin, reason: "wasl-junction-vowel" });
      const nextIsTanwinSeat = i === last - 1 && p.tanwin === "fath" &&
        !!positions[last] && [ALEF, ALEF_MAKSURA].includes(positions[last]!.base) && bare(positions[last]!);
      const stopped = word.stop && (i === last || nextIsTanwinSeat);
      const before = positions[i - 1];
      const after = positions[i + 1];
      // Ghayth on bināʾan (2:22). Even after a long alif, a final
      // hamzah bearing fatḥ-tanwīn keeps its fatḥah before unwritten ā.
      const iwadConsonant = stopped && p.tanwin === "fath" && p.base !== TEH_MARBUTA;
      if (i === silaAtStop) { items.push({ kind: "omitted", origin, reason: "sila-at-stop", base: p.base }); return; }
      if (p.silent === "link" || p.silent === "ya") { items.push({ kind: "omitted", origin, reason: p.silent === "link" ? "written-link" : "ya-omitted", base: p.base }); return; }
      // A sākin hamzah read as the madd letter of the vowel before it.
      if (p.role === "hamza-replaced" && before?.vowel) {
        items.push({ kind: "hamzah", origin, state: "replaced", vowel: null, base: p.base },
          { kind: "vowel", origin, vowel: before.vowel, length: "long", carrier: before.vowel === "damma" ? "waw" : before.vowel === "kasra" ? "ya" : "alif", cause: "hamza-replacement" });
        return;
      }
      if (p.silent === "always" || (p.silent === "wasl" && !stopped)) {
        items.push({ kind: "omitted", origin, reason: p.silent === "always" ? "silent-always" : "silent-in-connection", base: p.base,
          ...(p.lexeme ? { lexeme: p.lexeme } : {}) }); return;
      }
      if (p.role === "hamza-fasl") { items.push({ kind: "vowel", origin, vowel: "fatha", length: "long", carrier: "alif", cause: "hamza-fasl" }); return; }
      if (p.silent === "wasl" && stopped) { items.push({ kind: "vowel", origin, vowel: "fatha", length: "long", cause: "wasl-surface", ...(p.lexeme ? { lexeme: p.lexeme } : {}) }); return; }
      if (p.base === HAMZAT_WASL) {
        const startVowel = waslStartVowel(positions.slice(i), exceptions);
        if (i !== 0 || !word.start) items.push({ kind: "wasl", origin, state: "omitted", vowel: null, ...(startVowel ? { startVowel } : {}) });
        else if (startVowel) { initialWaslVowel = startVowel; items.push({ kind: "wasl", origin, state: "realized", vowel: startVowel, startVowel }); }
        else items.push({ kind: "unresolved", origin, reason: "wasl-verb-original-vowel" });
        return;
      }
      // A final moving yāʾ after kasrah becomes a long ī when its fatḥah
      // is dropped at a stop; it is not a separate sākin consonant.
      if (stopped && [YEH, ALEF_MAKSURA].includes(p.base) && p.vowel === "fatha" && !p.shadda && before?.vowel === "kasra") {
        items.push({ kind: "vowel", origin, vowel: "kasra", length: "long", carrier: "ya", stopTail: true });
        return;
      }
      // So too huwa and yaʿfuwa end in a long ū (al-Nashr on madd before a
      // changed hamzah: "like huwa and hiya at a stop").
      if (stopped && p.base === WAW && p.vowel === "fatha" && !p.shadda && before?.vowel === "damma") {
        items.push({ kind: "vowel", origin, vowel: "damma", length: "long", carrier: "waw", stopTail: true });
        return;
      }
      const tanwinSeat = (p.base === ALEF || p.base === ALEF_MAKSURA) && bare(p) && before?.tanwin === "fath";
      if (tanwinSeat) {
        items.push(stopped ? { kind: "vowel", origin, vowel: "fatha", length: "long", cause: "iwad",
          governingOrigin: { word: before!.word, letter: before!.letter, range: before!.range } } : { kind: "omitted", origin, reason: "tanwin-seat" }); return;
      }
      if (exceptions.softenedHamza(positions, i)) {
        items.push({ kind: "hamzah", origin, state: "softened", vowel: "fatha" }); return;
      }
      // Al-Wāfī on Shāṭibiyyah 225: at a fresh start, a sākin second
      // hamzah is replaced by a long vowel matching the waṣl vowel.
      if (i === 1 && before?.base === HAMZAT_WASL && word.start && initialWaslVowel &&
          HAMZA_FAMILY.has(p.base) && !p.vowel && !p.tanwin && !p.shadda) {
        items.push({ kind: "hamzah", origin, state: "replaced", vowel: null, base: p.base });
        items.push({ kind: "vowel", origin, vowel: initialWaslVowel, length: "long" });
        return;
      }
      const long = maddVowel(positions, i, exceptions);
      if (long) {
        const next = words[wi + 1]?.positions[0];
        if (i === last && !word.stop && next?.base === HAMZAT_WASL)
          items.push({ kind: "omitted", origin, reason: "madd-before-wasl" });
        else {
          const start = i === 1 ? 0 : i === 2 && positions[0]?.vowel === "fatha" && [WAW, FEH, ALEF_HAMZA_ABOVE].includes(positions[0]!.base) ? 1 : -1;
          const particleBoundary = p.base === DAGGER_ALIF && start >= 0 && [YEH, HEH].includes(positions[start]!.base) && !!after && HAMZA_FAMILY.has(after.base);
          const carrier = p.base === ALEF_MAKSURA && long === "fatha" ? "alif" : [YEH, ALEF_MAKSURA, SMALL_YEH].includes(p.base) ? "ya" : [WAW, SMALL_WAW].includes(p.base) ? "waw" : "alif";
          const cause = [SMALL_WAW, SMALL_YEH].includes(p.base) && before?.base === HEH ? "sila-ha" :
            p.base === SMALL_WAW && before?.base === MEEM ? "sila-mim" : undefined;
          items.push({ kind: "vowel", origin, vowel: long, length: "long", carrier, ...(cause ? { cause } : {}), ...(particleBoundary ? { particleBoundary: true } : {}) });
        }
        return;
      }
      if (p.base === DAGGER_ALIF) { items.push({ kind: "unresolved", origin, reason: "long-alif-governor" }); return; }
      if ([ALEF, ALEF_MAKSURA, WAW].includes(p.base) && bare(p) && after?.base === DAGGER_ALIF) {
        items.push({ kind: "omitted", origin, reason: "madd-seat", base: p.base }); return;
      }
      if (p.base === ALEF && bare(p)) { items.push({ kind: "omitted", origin, reason: "bare-alif-seat" }); return; }
      const article = isArticleLam(positions, i);
      // Al-aykah (26:176, 38:13) without its alif: a start still sounds it.
      if (article && i === 0 && word.start) items.push({ kind: "wasl", origin, state: "realized", vowel: "fatha", startVowel: "fatha" });
      if (article && after && isSunArticleLam(positions, i)) {
        items.push({ kind: "omitted", origin, reason: "sun-article-lam", base: LAM,
          mergedInto: { word: after.word, letter: after.letter, range: after.range } }); return;
      }
      const inclined = exceptions.inclinedVowel(positions, i);
      const substitution = exceptions.consonantSubstitution?.(positions, i);
      if (HAMZA_FAMILY.has(p.base)) items.push({ kind: "hamzah", origin, state: "realized", vowel: iwadConsonant ? "fatha" : stopped ? null : p.vowel,
        base: p.base, stopTail: stopped && !iwadConsonant, sourceVowel: p.underlyingSakin ? null : p.vowel, sourceTanwin: p.tanwin });
      else items.push({ kind: "consonant", origin, base: substitution ?? (stopped && p.base === TEH_MARBUTA ? HEH : p.base === ALEF_MAKSURA ? YEH : p.base),
        geminated: p.shadda && !(i === 0 && word.start) || isSunArticleLam(positions, i - 1), article,
        ...(before && isSunArticleLam(positions, i - 1) ? { mergedFrom: [{ word: before.word, letter: before.letter, range: before.range }] } : {}),
        ...(exceptions.taamanna?.(positions, i) ? { lexeme: "taamanna" as const } : {}),
        sakin: (stopped && !iwadConsonant) || (!stopped && !p.vowel && !inclined && !p.tanwin && !p.shadda), originalSakin: !!p.underlyingSakin || !p.vowel && !inclined && !p.tanwin && !p.shadda,
        lin: [WAW, YEH, ALEF_MAKSURA].includes(p.base) && !p.vowel && !p.tanwin && !p.shadda &&
          (before?.silent === "always" ? positions[i - 2] : before)?.vowel === "fatha" && after?.base !== DAGGER_ALIF,
        stopTail: stopped && !iwadConsonant, sourceBase: p.base, sourceVowel: p.underlyingSakin ? null : p.vowel, sourceTanwin: p.tanwin });
      if (!stopped && p.vowel) items.push({ kind: "vowel", origin, vowel: p.vowel, length: "short" });
      if (!stopped && inclined) items.push({ kind: "vowel", origin, vowel: "fatha", length: "short", quality: "imala" });
      if (iwadConsonant) items.push({ kind: "vowel", origin, vowel: "fatha", length: "short" });
      if (!stopped && p.tanwin) {
        const nextWord = words[wi + 1], next = nextWord?.positions[0];
        const joinsWasl = !word.stop && (i === last || nextIsTanwinSeat) && next?.base === HAMZAT_WASL;
        const nextStart = joinsWasl && nextWord ? waslStartVowel(nextWord.positions, exceptions) : undefined;
        const unknown = joinsWasl && params?.waslSakinVowel === "follow-start" && !nextStart;
        const linkingVowel = joinsWasl && !unknown ? (params?.waslSakinVowel === "follow-start" && nextStart === "damma" ? "damma" as const : "kasra" as const) : undefined;
        items.push({ kind: "tanwin", origin, vowel: p.tanwin, ...(linkingVowel ? { linkingVowel } : {}) });
        if (unknown) items.push({ kind: "unresolved", origin, reason: "wasl-junction-vowel" });
      }
      if (iwadConsonant && !nextIsTanwinSeat)
        items.push({ kind: "vowel", origin, vowel: vowelOfTanwin(p.tanwin), length: "long", cause: "iwad" });
    });
    items.push({ kind: "word-boundary", afterWord: wi, stop: word.stop });
  });
  items.push({ kind: "verse-boundary", edge: "end" });
  return { text, items };
}
