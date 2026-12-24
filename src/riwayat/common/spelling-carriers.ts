import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, HAMZAT_WASL, HEH, KAF, LAM, MEEM, NOON, QAF, REH, SEEN, SMALL_WAW, TEH, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { LetterEdit } from "./align-word.js";
import type { ReadingPosition } from "./reading-input.js";

/* Letters of the KFGQPC spelling that carry no sound. Each is recognized by
 * its letters and vowels or by the aligned word, never by a printed zero. */

/** An alif that the letters around it leave without a sound: after kasrah or
 * ḍammah (miʾah); after fatḥah before a still single letter inside the word,
 * where no long ā can stand (tāyʾasū, li-shāyʾin, la-aʾadhbaḥannahu); and
 * after the open root wāw of a verb (yaʿfuwa, nadʿuwa), not of a dual (daʿawā). */
function isSilentAlif(word: readonly ReadingPosition[], i: number): boolean {
  const p = word[i]!, before = word[i - 1], next = word[i + 1];
  if (p.base !== ALEF || p.vowel || p.tanwin || p.shadda || p.silent || !before) return false;
  if (!next) return before.base === WAW && before.vowel === "fatha" && word[i - 2]?.vowel === "damma";
  if (before.vowel === "kasra" || before.vowel === "damma") return HAMZA_FAMILY.has(next.base);
  return before.vowel === "fatha" && i + 2 < word.length && !next.vowel && !next.tanwin && !next.shadda && !next.silent && next.base !== LAM &&
    ![ALEF, DAGGER_ALIF, HAMZAT_WASL].includes(next.base) && !HAMZA_FAMILY.has(next.base) && !(word[i + 2]?.base === DAGGER_ALIF);
}

/** Orthographic final alifs after plural ū, after a final hamzah on its
 * seat, and in the written form of ribā.
 * The decision uses letter and vowel structure, not the printed zero. */
export function separatorAlifs(positions: readonly ReadingPosition[]): ReadingPosition[] {
  if (positions.some((_, i) => isSilentAlif(positions, i))) positions = positions.map((p, i) => isSilentAlif(positions, i) ? { ...p, silent: "always" } : p);
  const n = positions.length, last = positions[n - 1], before = positions[n - 2], prior = positions[n - 3], earlier = positions[n - 4];
  if (!last || last.base !== ALEF || last.vowel || last.tanwin || last.shadda || !before) return [...positions];
  const plural = before.base === WAW && !before.vowel && !before.tanwin && !before.shadda && (prior?.vowel === "damma" || prior?.vowel === "fatha");
  const smallWaw = before.base === SMALL_WAW && prior?.base === WAW && prior.vowel === "damma";
  const riba = before.base === DAGGER_ALIF && prior?.base === WAW && !prior.vowel && earlier?.vowel === "fatha";
  // After ḍammah or kasrah no ā can sound: the seat of a final hamzah
  // (al-malaʾu, imruʾun) is followed by an alif of the spelling only.
  const seat = before.vowel === "damma" || before.vowel === "kasra" || before.tanwin === "damm" || before.tanwin === "kasr";
  return plural || smallWaw || riba || seat ? positions.map((p, i) => i === n - 1 ? { ...p, silent: "always" } : p) : [...positions];
}

/** The first wāw in ulāʾika and the ulū/ulī/ulāt families is an
 * orthographic carrier; in ordinary ʾū words the wāw is sounded. */
export function hamzaWaw(word: readonly ReadingPosition[], index: number): ReadingPosition | undefined {
  const p = word[index], previous = word[index - 1], lam = word[index + 1], after = word[index + 2], next = word[index + 3];
  if (!p || p.base !== WAW || p.vowel || p.tanwin || p.shadda || !previous || !HAMZA_FAMILY.has(previous.base) || previous.vowel !== "damma") return undefined;
  // In masʾūlūn the hamzah stands inside the word and its wāw is a true ū.
  const initial = word.slice(0, index - 1).every((letter) => [WAW, FEH, LAM, BEH, KAF, YEH, ALEF, DAGGER_ALIF].includes(letter.base));
  const silent = initial && lam?.base === LAM && !!after && (
    lam.vowel === "damma" && after.base === WAW && !after.vowel && !after.tanwin && !after.shadda ||
    lam.vowel === "kasra" && after.base === YEH && !after.vowel && !after.tanwin && !after.shadda ||
    lam.vowel === "fatha" && [ALEF, DAGGER_ALIF].includes(after.base) && !!next && (next.base === TEH || HAMZA_FAMILY.has(next.base)));
  // The future verb sa-urīkum has an orthographic wāw after its hamzah;
  // the independently identified rāʾ, yāʾ and -kum complete the stem.
  const urikum = index === 2 && word[0]?.base === SEEN && word[0]?.vowel === "fatha" &&
    lam?.base === REH && lam.vowel === "kasra" && after?.base === YEH && !after.vowel &&
    next?.base === KAF && word[index + 4]?.base === MEEM && index + 5 === word.length;
  return silent || urikum ? { ...p, silent: "always", sukun: false } : { ...p, silent: null, sukun: false };
}

/** Lexemes whose Maghribī spelling has an extra yāʾ after a final hamzah.
 * The independently aligned word must additionally establish its reading. */
const STEMS: readonly (readonly number[])[] = [
  [TEH, LAM, QAF, ALEF, -1], // tilqāʾ
  [-1, YEH, TEH, ALEF, -1], // ītāʾ
  [-1, ALEF, NOON, ALEF, -1], // ānāʾ
  [NOON, BEH, -1], // nabaʾ
  [WAW, REH, ALEF, -1], // warāʾ
  [ALEF, LAM, SEEN, YEH, -1], // al-sayyiʾ
];

export function extraHamzaYa(target: readonly ReadingPosition[]): number | undefined {
  const last = target.length - 1;
  if (last < 1 || target[last]?.base !== YEH || !HAMZA_FAMILY.has(target[last - 1]?.base ?? -1) || target[last - 1]?.vowel !== "kasra") return undefined;
  const bases = target.slice(0, last).map((position) => HAMZA_FAMILY.has(position.base) ? -1 : position.base);
  const forms = [bases];
  if ([WAW, FEH, BEH, LAM].includes(bases[0] ?? -1)) forms.push(bases.slice(1));
  return forms.some((form) => STEMS.some((stem) => stem.length === form.length && stem.every((base, i) => base === form[i]))) ? last : undefined;
}

/** Match the independently aligned ayyām stem when this edition writes two
 * yāʾ positions where the other text uses one doubled yāʾ and an alif seat. */
function ayyamSeat(target: readonly ReadingPosition[], source: Word): number | undefined {
  if (target.length !== source.letters.length) return undefined;
  for (let i = 1; i + 3 < target.length; i++) {
    const hamza = source.letters[i - 1], first = source.letters[i], seat = source.letters[i + 1];
    if (!hamza || !HAMZA_FAMILY.has(hamza.base) || hamza.vowel !== "fatha" || first?.base !== YEH ||
        first.vowel !== "fatha" || seat?.base !== ALEF_MAKSURA || seat.vowel ||
        target[i]?.base !== YEH || target[i]?.vowel || target[i + 1]?.base !== YEH ||
        target[i + 2]?.base !== DAGGER_ALIF || source.letters[i + 2]?.base !== DAGGER_ALIF ||
        target[i + 3]?.base !== MEEM || source.letters[i + 3]?.base !== MEEM) continue;
    return i;
  }
  return undefined;
}

/** In bi-ayyikum both aligned spellings carry an extra yāʾ position before
 * the doubled lexical yāʾ. It is not a second consonant merger. */
function ayyikumSeat(target: readonly ReadingPosition[], source: Word): number | undefined {
  if (target.length !== 6 || source.letters.length !== 6 || target[0]?.base !== BEH || source.letters[0]?.base !== BEH ||
      !HAMZA_FAMILY.has(target[1]?.base ?? -1) || !HAMZA_FAMILY.has(source.letters[1]?.base ?? -1) || source.letters[1]?.vowel !== "fatha" ||
      target[2]?.base !== YEH || source.letters[2]?.base !== YEH || target[2]?.vowel || source.letters[2]?.vowel ||
      target[3]?.base !== YEH || source.letters[3]?.base !== YEH || source.letters[3]?.vowel !== "kasra" ||
      target[4]?.base !== KAF || source.letters[4]?.base !== KAF || target[5]?.base !== MEEM || source.letters[5]?.base !== MEEM) return undefined;
  return 2;
}

/** The written yāʾ in malaʾihī is a spelling carrier. Both independently
 * aligned words establish this lexical form; its printed zero is irrelevant. */
function malaihiSilentYa(target: readonly ReadingPosition[], source: Word, index: number): boolean {
  if (index < 3) return false;
  const targetStem = target.slice(index - 3, index + 2), original = source.letters.slice(index - 3, index + 2);
  return targetStem.length === 5 && original.length === 5 && [targetStem, original].every((stem) =>
    stem[0]?.base === MEEM && stem[0].vowel === "fatha" && stem[1]?.base === LAM && stem[1].vowel === "fatha" &&
    HAMZA_FAMILY.has(stem[2]?.base ?? -1) && stem[2]?.vowel === "kasra" && stem[3]?.base === YEH &&
    stem[4]?.base === HEH && stem[4]?.vowel === "kasra");
}

/** All silent seats which leave the aligned word's length unchanged. */
export function spellingSeats(target: readonly ReadingPosition[], source: Word): LetterEdit[] {
  const edits: LetterEdit[] = [];
  for (let i = 0; i < target.length; i++) if (malaihiSilentYa(target, source, i)) edits.push({ index: i, silent: "always" });
  const ayyam = ayyamSeat(target, source), ayyikum = ayyikumSeat(target, source);
  if (ayyam !== undefined) edits.push({ index: ayyam, silent: "always" }, { index: ayyam + 1, vowel: "fatha", shadda: true });
  if (ayyikum !== undefined) edits.push({ index: ayyikum, silent: "always" }, { index: ayyikum + 1, vowel: "kasra", shadda: true });
  // Both editions can write the yāʾ after the hamzah of nabaʾi (6:34) and
  // inside a-fa-in (3:144, 21:34). It is the hamzah's seat, not an ī.
  const extra = extraHamzaYa(target), n = target.length;
  if (extra !== undefined && target.length === source.letters.length) edits.push({ index: extra, silent: "always" });
  if (n >= 5 && target[n - 1]!.base === NOON && !target[n - 1]!.vowel && target[n - 2]!.base === YEH && !target[n - 2]!.vowel &&
      HAMZA_FAMILY.has(target[n - 3]!.base) && target[n - 3]!.vowel === "kasra" && target[n - 4]!.base === FEH && HAMZA_FAMILY.has(target[n - 5]!.base))
    edits.push({ index: n - 2, silent: "always" });
  return edits;
}
