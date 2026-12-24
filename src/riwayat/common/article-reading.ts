import { AIN, ALEF, BEH, FEH, GHAIN, HAMZAT_WASL, HAMZA_FAMILY, HEH, KAF, LAM, MEEM, NOON, QAF, QAMARI_LETTERS, SHAMSI_LETTERS, SEEN, TEH, WAW } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** A lām after hamzat al-waṣl which is the first letter of the verb's root, in
 * twelve words of the text: iltaqā, iltaqaṭa, iltaqama, iltamasa, iltaffa,
 * ilghaw and ilʿan. The letters and vowels of the root tell them from nouns
 * with the article: al-taqwā doubles its tāʾ, al-ʿanat opens its nūn and
 * al-ʿankabūt goes on with kāf. */
export function isVerbLam(word: readonly ReadingPosition[], index: number): boolean {
  const first = word[index + 1], second = word[index + 2], third = word[index + 3];
  if (word[index]?.base !== LAM || word[index]!.shadda || !first || !second || first.vowel !== "fatha" || first.shadda) return false;
  if (first.base === TEH) return second.base === QAF && second.vowel === "fatha" || second.base === FEH && second.vowel === "fatha" && second.shadda ||
    second.base === MEEM && second.vowel === "kasra" && third?.base === SEEN;
  if (first.base === GHAIN) return second.base === WAW && !second.vowel && (!third || third.base === ALEF && index + 4 === word.length);
  return first.base === AIN && second.base === NOON && !second.vowel && !second.shadda && (!third || third.base === HEH);
}

/** Recognize the article from its lexical position and following letter.
 * Neither a printed sukūn nor a printed assimilation shaddah is needed. */
export function isArticleLam(word: readonly ReadingPosition[], index: number): boolean {
  const p = word[index], before = word[index - 1], after = word[index + 1];
  if (!p || p.base !== LAM || p.shadda || p.vowel || p.tanwin || !after) return false;
  // No other word begins with a still lām: the article of al-aykah, whose
  // alif the muṣḥafs leave out in al-Shuʿarāʾ and Ṣād.
  if (index === 0) return HAMZA_FAMILY.has(after.base) && !!after.vowel;
  // A preceding lām can be a preposition, but an interior lām is also
  // common in verb roots such as ẓallalnā. Only recognized combinations of
  // attached conjunctions, interrogatives, prepositions and oath prefixes
  // may precede the article here.
  const prefix = word.slice(0, index - 1);
  const conjunction = (part: ReadingPosition | undefined) => !!part && [WAW, FEH].includes(part.base) && part.vowel === "fatha";
  const preposition = (part: ReadingPosition | undefined) => !!part && [BEH, KAF, LAM].includes(part.base) &&
    (part.vowel === "kasra" || part.vowel === "fatha");
  const singlePrefix = prefix.length === 1 && (conjunction(prefix[0]) || preposition(prefix[0]) ||
    !!prefix[0] && HAMZA_FAMILY.has(prefix[0].base) && prefix[0].vowel === "fatha" ||
    prefix[0]?.base === TEH && prefix[0].vowel === "fatha" && after.base === LAM && word[index + 2]?.base === HEH);
  const interrogative = (part: ReadingPosition | undefined) => !!part && HAMZA_FAMILY.has(part.base) && part.vowel === "fatha";
  const emphaticLam = (part: ReadingPosition | undefined) => part?.base === LAM && part.vowel === "fatha";
  const oath = (part: ReadingPosition | undefined) => part?.base === TEH && part.vowel === "fatha" && after.base === LAM && word[index + 2]?.base === HEH;
  const twoPrefixes = prefix.length === 2 && ((conjunction(prefix[0]) || interrogative(prefix[0]) || emphaticLam(prefix[0])) && preposition(prefix[1]) ||
    conjunction(prefix[0]) && oath(prefix[1]));
  const threePrefixes = prefix.length === 3 && interrogative(prefix[0]) && conjunction(prefix[1]) && preposition(prefix[2]);
  if (prefix.length !== 0 && !singlePrefix && !twoPrefixes && !threePrefixes) return false;
  if (isVerbLam(word, index)) return false;
  const articlePrefix = before?.base === HAMZAT_WASL || before?.base === LAM && (before.vowel === "kasra" || before.vowel === "fatha") ||
    before?.base === ALEF && !before.vowel && !before.tanwin && !before.shadda && !before.sukun;
  return !!articlePrefix && (QAMARI_LETTERS.has(after.base) || SHAMSI_LETTERS.has(after.base) || HAMZA_FAMILY.has(after.base));
}

export function isSunArticleLam(word: readonly ReadingPosition[], index: number): boolean {
  return isArticleLam(word, index) && SHAMSI_LETTERS.has(word[index + 1]?.base ?? -1);
}
