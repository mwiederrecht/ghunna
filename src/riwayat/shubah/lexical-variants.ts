import { ALEF, DAGGER_ALIF, FEH, HEH, KAF, MEEM, NOON, REH, TEH, THAL, WAW } from "../../chars.js";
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
