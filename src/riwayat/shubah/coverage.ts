import type { TokenizedVerse, Word } from "../../tokenizer.js";
import { SHUBAH_FARSH } from "./farsh.js";
import { SHUBAH_HA_KINAYAH } from "./ha-kinayah.js";
import { shubahRidwan } from "./ridwan.js";
import { shubahRauf } from "./rauf.js";
import { shubahAkhadhMerger } from "./mergers.js";
import { shubahHuzuwan } from "./huzuwan.js";
import { shubahKhutuwat } from "./khutuwat.js";
import { shubahBuyut } from "./buyut.js";
import { shubahAlMayyit } from "./mayyit.js";
import { shubahAdraStem, shubahRaaStem } from "./inclination.js";
import { shubahPluralVowel } from "./plural-vowels.js";
import { SHUBAH_OPENING_INCLINATIONS } from "./openings.js";
import { shubahMut } from "./mut.js";
import { shubahMakanat, shubahTadhakkarun } from "./lexical-variants.js";

export interface WordGroup {
  /** Zero-based positions in each source verse; a group can join two words. */
  readonly shubahIndices: readonly number[];
  readonly hafsIndices: readonly number[];
}
export interface ComparedWord extends WordGroup {
  /** Candidate citations require independent review; they are not proofs. */
  readonly candidateEntries: readonly string[];
  readonly category: "unreviewed" | "structural-sign-only" | "hamza-seat-spelling";
}
export type VerseCoverage =
  | { readonly alignment: "positional" | "documented-segmentation"; readonly differences: readonly ComparedWord[];
      readonly segmentationDifferences: readonly WordGroup[]; readonly entriesWithoutLiteralDifference: readonly string[] }
  | { readonly alignment: "unresolved"; readonly shubahIndices: readonly number[]; readonly hafsIndices: readonly number[];
      readonly candidateEntries: readonly { readonly shubahIndex: number; readonly id: string }[] };

function sourceWord(verse: TokenizedVerse, word: Word): string {
  return [...verse.text].slice(word.start, word.end).join("");
}
const structural = new Set([0x06d6, 0x06d7, 0x06d8, 0x06d9, 0x06da, 0x06db, 0x06de, 0x06e9, 0x200d, 0x200f]);
const withoutStructure = (value: string) => [...value].filter((ch) => !structural.has(ch.codePointAt(0)!)).join("");
const lexicalSignature = (word: Word) => JSON.stringify(word.letters.map((letter) =>
  [letter.base, letter.vowel, letter.tanwin, letter.shadda, letter.sukun, letter.silent]));
// In 2:72 the two editions differ in whether the hamzah seat carries an
// explicit sukūn; this comparison is only for that cited spelling exception.
const hamzaSeatSignature = (word: Word) => JSON.stringify(word.letters.map((letter, index) =>
  [letter.base, letter.vowel, letter.tanwin, letter.shadda, index === 5 ? null : letter.sukun, letter.silent]));

/**
 * An evidence inventory, not a proof of coverage. Equal word counts are
 * paired provisionally by position. Three documented join/split spellings
 * are grouped only when their source characters actually match. Other
 * unequal counts remain unaligned. Literal differences include typography
 * and printed outcome hints; table locations are candidate explanations only.
 */
export function inspectShubahVerse(surah: number, ayah: number, shubah: TokenizedVerse, hafs: TokenizedVerse): VerseCoverage {
  const entries = new Map<number, string[]>();
  const add = (index: number, id: string) => entries.set(index, [...(entries.get(index) ?? []), id]);
  for (const entry of SHUBAH_FARSH) if (entry.surah === surah && entry.ayah === ayah) add(entry.wordIndex, entry.word);
  for (const entry of SHUBAH_OPENING_INCLINATIONS) {
    if (entry.surah === surah && entry.ayah === ayah) add(entry.wordIndex, `opening-inclination-${entry.letterIndex}`);
  }
  for (const entry of SHUBAH_HA_KINAYAH) for (const location of entry.locations) {
    if (location.surah === surah && location.ayah === ayah) for (const index of location.wordIndices) add(index, entry.word);
  }
  for (const word of shubah.words) if (shubahRidwan(word, surah, ayah)) add(word.index, "ridwan");
  for (const word of shubah.words) if (shubahRauf(word)) add(word.index, "rauf");
  for (const word of shubah.words) if (shubahAkhadhMerger(word)) add(word.index, "akhadh-ta");
  for (const word of shubah.words) {
    const reading = shubahHuzuwan(word);
    if (reading) add(word.index, reading.lexical);
  }
  for (const word of shubah.words) if (shubahKhutuwat(word)) add(word.index, "khutuwat");
  for (const word of shubah.words) if (shubahBuyut(word)) add(word.index, "buyut");
  for (const word of shubah.words) if (shubahAlMayyit(word)) add(word.index, "al-mayyit");
  for (const word of shubah.words) if (shubahRaaStem(word)) add(word.index, "raa-inclination");
  for (const word of shubah.words) if (shubahAdraStem(word)) add(word.index, "adra-inclination");
  for (const word of shubah.words) {
    const reading = shubahPluralVowel(word, surah, ayah);
    if (reading) add(word.index, reading.lexical);
  }
  for (const word of shubah.words) if (shubahMut(word, surah)) add(word.index, "mut");
  for (const word of shubah.words) {
    if (shubahTadhakkarun(word)) add(word.index, "tadhakkarun");
    if (shubahMakanat(word)) add(word.index, "makanat");
  }
  const unresolved = (): VerseCoverage => ({ alignment: "unresolved", shubahIndices: shubah.words.map((word) => word.index),
    hafsIndices: hafs.words.map((word) => word.index),
    candidateEntries: [...entries].flatMap(([shubahIndex, ids]) => ids.map((id) => ({ shubahIndex, id }))) });

  const ref = `${surah}:${ayah}`;
  const split = ref === "36:22" || ref === "37:17" ? { shubah: 0, hafs: 0, shubahLength: 2, hafsLength: 1 }
    : ref === "41:51" ? { shubah: 5, hafs: 5, shubahLength: 1, hafsLength: 2 } : undefined;
  const groupedText = (verse: TokenizedVerse, indices: readonly number[]) => indices.map((index) => sourceWord(verse, verse.words[index]!)).join("");
  const groups: WordGroup[] = [];
  let s = 0, h = 0, usedSplit = false;
  while (s < shubah.words.length && h < hafs.words.length) {
    if (shubah.words.length !== hafs.words.length && split && !usedSplit && s === split.shubah && h === split.hafs) {
      const shubahIndices = Array.from({ length: split.shubahLength }, (_, i) => s + i);
      const hafsIndices = Array.from({ length: split.hafsLength }, (_, i) => h + i);
      if (shubahIndices.some((index) => index >= shubah.words.length) || hafsIndices.some((index) => index >= hafs.words.length) ||
          groupedText(shubah, shubahIndices) !== groupedText(hafs, hafsIndices)) return unresolved();
      groups.push({ shubahIndices, hafsIndices });
      s += split.shubahLength; h += split.hafsLength; usedSplit = true;
    } else {
      groups.push({ shubahIndices: [s++], hafsIndices: [h++] });
    }
  }
  if (s !== shubah.words.length || h !== hafs.words.length || (shubah.words.length !== hafs.words.length && !usedSplit)) return unresolved();
  const differences: ComparedWord[] = [], segmentationDifferences: WordGroup[] = [];
  const entriesWithoutLiteralDifference: string[] = [];
  for (const group of groups) {
    const candidateEntries = group.shubahIndices.flatMap((index) => entries.get(index) ?? []);
    if (group.shubahIndices.length !== group.hafsIndices.length) segmentationDifferences.push(group);
    const shubahText = groupedText(shubah, group.shubahIndices), hafsText = groupedText(hafs, group.hafsIndices);
    if (shubahText !== hafsText) {
      const single = group.shubahIndices.length === 1 && group.hafsIndices.length === 1;
      const sameTatweelSpelling = single && shubahText.replace(/\u0640/gu, "") === hafsText.replace(/\u0640/gu, "") &&
        lexicalSignature(shubah.words[group.shubahIndices[0]!]!) === lexicalSignature(hafs.words[group.hafsIndices[0]!]!);
      const category = withoutStructure(shubahText) === withoutStructure(hafsText) || sameTatweelSpelling ? "structural-sign-only"
        : ref === "2:72" && group.shubahIndices[0] === 3 && single &&
          hamzaSeatSignature(shubah.words[3]!) === hamzaSeatSignature(hafs.words[group.hafsIndices[0]!]!)
          ? "hamza-seat-spelling" : "unreviewed";
      differences.push({ ...group, candidateEntries, category });
    } else entriesWithoutLiteralDifference.push(...candidateEntries);
  }
  for (const [index, ids] of entries) if (index < 0 || index >= shubah.words.length) entriesWithoutLiteralDifference.push(...ids);
  return { alignment: usedSplit ? "documented-segmentation" : "positional", differences, segmentationDifferences, entriesWithoutLiteralDifference };
}
