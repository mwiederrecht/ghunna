import { ALEF, DAGGER_ALIF, FEH, HEH, KAF, MEEM, NOON, REH, TEH, THAL, WAW, JEEM, AIN, HAMZAT_WASL, LAM, ALEF_HAMZA_ABOVE, HAH, SEEN, BEH, YEH, KHAH, SAD, QAF } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Al-Shāṭibiyyah 677 and 681: second-person plural tadhakkarūn. */
export function shubahTadhakkarun(word: Word):
  { readonly line: 677; readonly dhalIndex: number; readonly readings: readonly ["geminated"]; readonly hafs: "unGeminated" } | undefined {
  const bases = word.letters.map((letter) => letter.base);
  const i = bases[0] === WAW || bases[0] === FEH ? 1 : 0;
  const stem = [TEH, THAL, KAF, REH, WAW, NOON];
  if (bases.length !== i + stem.length || !stem.every((base, index) => bases[i + index] === base)) return undefined;
  return { line: 677, dhalIndex: i + 1, readings: ["geminated"], hafs: "unGeminated" };
}

/** Al-Shāṭibiyyah 669 and al-Wāfī: makānātikum and makānātihim. */
export function shubahMakanat(word: Word):
  { readonly line: 669; readonly nunIndex: number; readonly readings: readonly ["long"]; readonly hafs: "short" } | undefined {
  const bases = word.letters.map((letter) => letter.base).filter((base) => base !== DAGGER_ALIF);
  const i = bases[0] === WAW || bases[0] === FEH ? 1 : 0;
  const stem = [MEEM, KAF, ALEF, NOON, TEH];
  if (bases.length !== i + stem.length + 2 || !stem.every((base, index) => bases[i + index] === base) ||
      ![KAF, HEH].includes(bases[i + 5]!) || bases[i + 6] !== MEEM) return undefined;
  return { line: 669, nunIndex: i + 3, readings: ["long"], hafs: "short" };
}

/** Al-Shāṭibiyyah 507 and al-Wāfī: the passive turjaʿu followed by
 * al-umūr, wherever it occurs. The next word is part of the selector;
 * other uses of the same verb need not have the same reading. */
export function shubahTurjauAlUmur(word: Word, nextWord: Word | undefined):
  { readonly line: 507; readonly shubah: "passive"; readonly hafs: "passive" } | undefined {
  if (!nextWord) return undefined;
  const bases = word.letters.map((letter) => letter.base);
  const i = bases[0] === WAW || bases[0] === FEH ? 1 : 0;
  const stem = [TEH, REH, JEEM, AIN];
  const next = nextWord.letters.map((letter) => letter.base);
  const alUmur = [HAMZAT_WASL, LAM, ALEF_HAMZA_ABOVE, MEEM, WAW, REH];
  if (bases.length !== i + stem.length || !stem.every((base, index) => bases[i + index] === base) ||
      next.length !== alUmur.length || !alUmur.every((base, index) => next[index] === base)) return undefined;
  return { line: 507, shubah: "passive", hafs: "passive" };
}


/** Al-Shāṭibiyyah 538 and al-Wāfī: every imperfect of ḥasiba has fatḥa
 * on sīn for ʿĀṣim. The perfect tense is outside this entry. */
export function shubahYahsabu(word: Word):
  { readonly line: 538; readonly sinIndex: number; readonly shubah: "fatha"; readonly hafs: "fatha" } | undefined {
  const bases = word.letters.map((letter) => letter.base);
  let i = 0;
  while ([WAW, FEH, ALEF_HAMZA_ABOVE, LAM, SEEN].includes(bases[i]!)) i++;
  if ((bases[i] !== YEH && bases[i] !== TEH) || bases[i + 1] !== HAH ||
      bases[i + 2] !== SEEN || bases[i + 3] !== BEH) return undefined;
  return { line: 538, sinIndex: i + 2, shubah: "fatha", hafs: "fatha" };
}


/** Al-Shāṭibiyyah 778 and al-Wāfī: the definite plural al-mukhlaṣīn.
 * The indefinite active participle is explicitly outside this entry. */
export function shubahAlMukhlasin(word: Word):
  { readonly line: 778; readonly lamIndex: number; readonly shubah: "fatha"; readonly hafs: "fatha" } | undefined {
  const bases = word.letters.map((letter) => letter.base);
  const i = bases[0] === WAW || bases[0] === FEH ? 1 : 0;
  const stem = [HAMZAT_WASL, LAM, MEEM, KHAH, LAM, SAD, YEH, NOON];
  if (bases.length !== i + stem.length || !stem.every((base, index) => bases[i + index] === base)) return undefined;
  return { line: 778, lamIndex: i + 4, shubah: "fatha", hafs: "fatha" };
}


/** Al-Shāṭibiyyah 447 and al-Wāfī: the passive verb qīla wherever it
 * occurs is pure kasra for Shuʿbah and Ḥafṣ, without an ishmām gesture.
 * Longer noun forms such as qīlan and qīlihi are excluded by the stem. */
export function shubahQila(word: Word):
  { readonly line: 447; readonly qafIndex: number; readonly shubah: "pure-kasra"; readonly hafs: "pure-kasra" } | undefined {
  const bases = word.letters.map((letter) => letter.base);
  const i = bases[0] === WAW || bases[0] === FEH ? 1 : 0;
  const stem = [QAF, YEH, LAM];
  if (bases.length !== i + stem.length || !stem.every((base, index) => bases[i + index] === base)) return undefined;
  return { line: 447, qafIndex: i, shubah: "pure-kasra", hafs: "pure-kasra" };
}

/** Line 681 restates the family: both transmitters use tāʾ of address;
 * Shuʿbah doubles the dhāl, while Ḥafṣ leaves it light. */
export const SHUBAH_TADHAKKARUN_GENDER = {
  line: 681,
  shubah: "second-person tāʾ with geminated dhāl",
  hafs: "second-person tāʾ with ungeminated dhāl",
} as const;
