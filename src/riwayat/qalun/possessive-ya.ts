import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, ALEF_MAKSURA, BEH, DAD, DAGGER_ALIF, DAL, FEH, HAH, HAMZA, HAMZAT_WASL, HAMZA_FAMILY, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, WAW, YEH, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";
import type { OpenedYa, WordContext } from "../common/word-reader.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

type Stem = { readonly bases: readonly number[]; readonly next: "fatha" | "kasra" | "damma"; readonly lines: readonly number[]; readonly doubled?: readonly number[] };
/** Sourced lexical instances of Nāfiʿ's open possessive yāʾ. These are
 * independent word families, not a decision from a printed outcome mark. */
const STEMS: readonly Stem[] = [
  { bases: [YEH, DAL], next: "kasra", lines: [402] },
  { bases: [ALEF_HAMZA_ABOVE, MEEM], next: "kasra", lines: [403], doubled: [1] },
  { bases: [MEEM, AIN], next: "fatha", lines: [398,399] },
  { bases: [AIN, THAL, ALEF, BEH], next: "damma", lines: [405, 406] },
  { bases: [AIN, NOON], next: "kasra", lines: [400], doubled: [1] },
  { bases: [NOON, SAD, HAH], next: "kasra", lines: [400] },
  { bases: [TEH, WAW, FEH, YEH, QAF], next: "kasra", lines: [400] },
  { bases: [HAH, ZAIN, NOON], next: "kasra", lines: [400] },
  { bases: [BEH, NOON, ALEF, TEH], next: "kasra", lines: [400] },
  { bases: [LAM, AIN, NOON, TEH], next: "kasra", lines: [400] },
  { bases: [REH, SEEN, LAM], next: "kasra", lines: [400] },
  { bases: [BEH, AIN, DAL], next: "kasra", lines: [400] },
  { bases: [ALEF_HAMZA_ABOVE, MEEM, REH], next: "kasra", lines: [400] },
  { bases: [SEEN, TEH, JEEM, DAL, NOON], next: "kasra", lines: [400] },
  { bases: [AIN, BEH, ALEF, DAL], next: "kasra", lines: [400] },
  { bases: [REH, ALEF_HAMZA_ABOVE, SEEN], next: "kasra", lines: [400] },
  { bases: [ALEF_HAMZA_ABOVE, BEH], next: "kasra", lines: [400] },
  { bases: [DAL, AIN, ALEF, HAMZA], next: "kasra", lines: [400] },
  { bases: [DAD, YEH, FEH], next: "fatha", lines: [393, 399] },
  { bases: [FEH, TAH, REH, NOON], next: "fatha", lines: [393, 399] },
  { bases: [SEEN, BEH, YEH, LAM], next: "fatha", lines: [393, 399] },
  { bases: [ALEF_HAMZA_ABOVE, REH, HEH, TAH], next: "fatha", lines: [393, 399] },
  { bases: [SHEEN, QAF, ALEF, QAF], next: "fatha", lines: [390, 391] },
  { bases: [AIN, BEH, ALEF, DAL], next: "fatha", lines: [390, 391] },
  { bases: [DAL, WAW, NOON], next: "fatha", lines: [393, 399] },
  { bases: [HAH, SHEEN, REH, TEH, NOON], next: "fatha", lines: [393, 399] },
  { bases: [YEH, BEH, LAM, WAW, NOON], next: "fatha", lines: [393, 399] },
  { bases: [AIN, NOON, DAL], next: "fatha", lines: [393, 399] },
  { bases: [TEH, HAH, TEH], next: "fatha", lines: [393, 399] },
  { bases: [ALEF_HAMZA_ABOVE, BEH], next: "fatha", lines: [390, 391] },
  { bases: [LAM, DAGGER_ALIF, KAF, NOON], next: "fatha", lines: [393, 399], doubled: [3] },
  { bases: [REH, BEH], next: "fatha", lines: [390, 391], doubled: [1] },
];

export function qalunPossessiveYah(word: readonly ReadingPosition[], source: Word, next: Word | undefined): { index: number; lines: readonly number[] } | undefined {
  const last = word.length - 1, original = source.letters[last], following = next?.letters[0];
  if (word.length !== source.letters.length || !original || !following || !HAMZA_FAMILY.has(following.base) || !following.vowel ||
      ![YEH, ALEF_MAKSURA].includes(word[last]?.base ?? -1) ||
      ![YEH, ALEF_MAKSURA].includes(original.base) || original.shadda || source.letters[last - 1]?.vowel !== "kasra") return undefined;
  const offsets = [0];
  if (word[0] && [WAW, FEH].includes(word[0]!.base) && word[0]!.vowel === "fatha") offsets.push(1);
  for (const offset of [...offsets])
    if ((word[offset]?.base === BEH || word[offset]?.base === LAM) && word[offset]?.vowel === "kasra") offsets.push(offset + 1);
  const entry = offsets.map((offset) => word.slice(offset, last)).flatMap((stem) => STEMS.filter((candidate) =>
    candidate.next === following.vowel && candidate.bases.length === stem.length &&
    candidate.bases.every((base, i) => stem[i]?.base === base && (!candidate.doubled?.includes(i) || stem[i]?.shadda))))[0];
  return entry ? { index: last, lines: entry.lines } : undefined;
}

/** The explicitly identified possessive yāʾ families, before the relevant
 * moving qaṭʿ hamzah: al-Wāfī on Shāṭibiyyah 390–391 and 398–406. */
export function qalunInniYah(word: readonly ReadingPosition[], source: Word, next: ReadingPosition | undefined, nextSource: Word | undefined): number | undefined {
  const offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  const stem = word.slice(offset, -1);
  const inni = stem.length === 2 && [ALEF_HAMZA_BELOW, ALEF_HAMZA_ABOVE].includes(stem[0]?.base ?? -1) &&
    stem[1]?.base === NOON && stem[1]?.vowel === "kasra" && stem[1]?.shadda ||
    stem.length === 3 && stem[0]?.base === ALEF_HAMZA_BELOW && stem[1]?.base === NOON && stem[1]?.shadda &&
      stem[2]?.base === NOON && stem[2]?.vowel === "kasra";
  // The commentary explicitly gives rabbī and nafsī before a kasra hamzah;
  // do not extend the productive rule to lookalike yāʾs that have exceptions.
  const nextVowel = next?.vowel ?? nextSource?.letters[0]?.vowel;
  const rabbi = stem.length === 2 && stem[0]?.base === 0x0631 && stem[0]?.vowel === "fatha" &&
    stem[1]?.base === 0x0628 && stem[1]?.vowel === "kasra" && stem[1]?.shadda;
  const nafsi = stem.length === 3 && stem[0]?.base === NOON && stem[0]?.vowel === "fatha" &&
    stem[1]?.base === FEH && stem[2]?.base === 0x0633 && stem[2]?.vowel === "kasra";
  const minni = stem.length === 2 && stem[0]?.base === MEEM && stem[0]?.vowel === "kasra" &&
    stem[1]?.base === NOON && stem[1]?.vowel === "kasra" && stem[1]?.shadda;
  const li = stem.length === 1 && stem[0]?.base === LAM && stem[0]?.vowel === "kasra";
  const bi = stem.length === 1 && stem[0]?.base === BEH && stem[0]?.vowel === "kasra";
  const laalli = stem.length === 3 && stem[0]?.base === LAM && stem[0]?.vowel === "fatha" &&
    stem[1]?.base === AIN && stem[1]?.vowel === "fatha" && stem[2]?.base === LAM && stem[2]?.vowel === "kasra" && stem[2]?.shadda;
  const ansari = stem.length === 5 && [ALEF_HAMZA_ABOVE, NOON, SAD, ALEF, REH].every((base, i) => stem[i]?.base === base) && stem[4]?.vowel === "kasra";
  const badi = stem.length === 3 && [BEH, AIN, DAL].every((base, i) => stem[i]?.base === base) &&
    stem[0]?.vowel === "fatha" && !stem[1]?.vowel && stem[2]?.vowel === "kasra";
  const index = word.length - 1;
  if ((!inni && !(["fatha", "kasra"].includes(nextVowel ?? "") && (rabbi || nafsi || li)) &&
      !(nextVowel === "kasra" && (minni || ansari || bi)) && !(nextVowel === "fatha" && (laalli || badi))) || source.letters.length !== word.length ||
      ![YEH, ALEF_MAKSURA].includes(word[index]?.base ?? -1) ||
      ![YEH, ALEF_MAKSURA].includes(source.letters[index]?.base ?? -1) ||
      !next || !HAMZA_FAMILY.has(next.base) || nextSource?.letters[0]?.base === HAMZAT_WASL) return undefined;
  if (!nextVowel) return undefined;
  return index;
}

/** Nāfiʿ opens the yāʾ of wa-mamātiya li-llāh (413–419). */
export function qalunMamatiYah(word: readonly ReadingPosition[], source: Word, nextSource: Word | undefined): number | undefined {
  const offset = word[0]?.base === WAW && word[0].vowel === "fatha" ? 1 : 0;
  const stem = word.slice(offset), aligned = source.letters.slice(offset);
  if (stem.length !== 5 || aligned.length !== 5 || nextSource?.letters[0]?.base !== LAM || nextSource.letters[1]?.base !== LAM) return undefined;
  if (![MEEM, MEEM, ALEF, TEH].every((base, i) => stem[i]?.base === base) || stem[3]?.vowel !== "kasra" ||
      ![YEH, ALEF_MAKSURA].includes(stem[4]?.base ?? -1) || ![YEH, ALEF_MAKSURA].includes(aligned[4]?.base ?? -1) || aligned[4]?.vowel) return undefined;
  return offset + 4;
}

/** ʿahdī before the article: Nāfiʿ opens the possessive yāʾ (407–410). */
export function qalunAhdiYah(word: readonly ReadingPosition[], source: Word, nextSource: Word | undefined): number | undefined {
  const offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  const stem = word.slice(offset), aligned = source.letters.slice(offset);
  if (stem.length !== 4 || aligned.length !== 4 || nextSource?.letters[0]?.base !== HAMZAT_WASL || nextSource.letters[1]?.base !== LAM) return undefined;
  if (stem[0]?.base !== AIN || stem[0]?.vowel !== "fatha" || stem[1]?.base !== HEH || stem[2]?.base !== DAL || stem[2]?.vowel !== "kasra" ||
      ![YEH, ALEF_MAKSURA].includes(stem[3]?.base ?? -1) || ![YEH, ALEF_MAKSURA].includes(aligned[3]?.base ?? -1) || aligned[3]?.vowel) return undefined;
  return offset + 3;
}

/** The named yāʾs before an unarticled waṣl, including the two Tā Hā
 * junctions which cross this edition's verse boundary (al-Wāfī 411–412). */
export function qalunWaslYah(word: readonly ReadingPosition[], source: Word, next: Word | undefined,
  ref: { readonly surah: number; readonly ayah: number } | undefined): { index: number; lines: readonly number[] } | undefined {
  const last = word.length - 1, original = source.letters[last];
  if (word.length !== source.letters.length || !original || ![YEH, ALEF_MAKSURA].includes(original.base) ||
      ![YEH, ALEF_MAKSURA].includes(word[last]?.base ?? -1) || source.letters[last - 1]?.vowel !== "kasra") return undefined;
  // 407–410. The opening applies to this entire group even when
  // the other edition agrees, and to the two agreed massanī forms.
  if (next?.letters[0]?.base === HAMZAT_WASL && next.letters[1]?.base === LAM &&
      /^(?:[وف])?(?:[لي]?عبادي|ارادني|ربي|ااتيني|ايتي|اهلكني|مسني)$/u.test(tanwinSkeleton(source)))
    return { index: last, lines: [407,408,409,410] };
  const offsets = [0];
  if (word[0] && [WAW, FEH].includes(word[0]!.base) && word[0]!.vowel === "fatha") offsets.push(1);
  for (const offset of [...offsets]) if (word[offset]?.base === LAM && word[offset]?.vowel === "kasra") offsets.push(offset + 1);
  const has = (bases: readonly number[]) => offsets.some((offset) => last - offset === bases.length && bases.every((base, i) => word[offset + i]?.base === base));
  const sourceWasl = next?.letters[0]?.base === HAMZAT_WASL && next.letters[1]?.base !== LAM;
  const begins = (bases: readonly number[]) => bases.every((base, i) => next?.letters[i]?.base === base);
  if (sourceWasl && ((has([NOON, FEH, SEEN]) && begins([HAMZAT_WASL, THAL, HEH, BEH])) ||
      (has([QAF, WAW, MEEM]) && begins([HAMZAT_WASL, TEH, KHAH, THAL])) ||
      (has([BEH, AIN, DAL]) && begins([HAMZAT_WASL, SEEN, MEEM])))) return { index: last, lines: [411, 412] };
  if (ref?.surah === 20 && ref.ayah === 41 && word[0]?.word === 9 && has([THAL, KAF, REH])) return { index: last, lines: [411, 412] };
  // The following verses start with a known kasrah hamzah. The sound is
  // lexical even if a caller has not supplied the following text.
  if (ref?.surah === 20 && ((ref.ayah === 13 && word[0]?.word === 10 && has([THAL, KAF, REH])) ||
      (ref.ayah === 39 && word[0]?.word === 2 && has([AIN, YEH, NOON])))) return { index: last, lines: [400] };
  return undefined;
}

/** Al-Wāfī on 1017. Rabbī before inna in Fuṣṣilat has both ways. */
const fussilat = ({ ref, index }: WordContext) => ref?.surah === 41 && ref.ayah === 49 && index === 18;

/** The possessive yāʾ that Nāfiʿ opens at this word's junction, if any. */
export function qalunOpenYa(w: WordContext): OpenedYa | undefined {
  const { positions, source, nextSource, ref } = w, next = w.next?.[0];
  if (!source) return undefined;
  const ahdi = qalunAhdiYah(positions, source, nextSource);
  if (ahdi !== undefined) return { index: ahdi, lines: [407, 408, 409, 410] };
  const mamati = qalunMamatiYah(positions, source, nextSource);
  if (mamati !== undefined) return { index: mamati, lines: [413, 419] };
  const named = qalunPossessiveYah(positions, source, nextSource) ?? qalunWaslYah(positions, source, nextSource, ref);
  if (named) return named;
  const index = qalunInniYah(positions, source, next, nextSource);
  if (index === undefined) return undefined;
  if (fussilat(w)) return { index, lines: [1017], ways: { selected: w.params.rabbiFussilat ?? "fath", options: ["fath", "sukun"] } };
  const vowel = next?.vowel ?? nextSource?.letters[0]?.vowel;
  const laalli = positions.some((p, i) => p.base === LAM && positions[i + 1]?.base === AIN && positions[i + 2]?.base === LAM);
  return { index, lines: vowel === "kasra" ? [400] : vowel === "damma" ? [405, 406] : laalli ? [398] : [390, 391] };
}
