import { AIN, ALEF, BEH, FEH, GHAIN, HAMZAT_WASL, HAMZA_FAMILY, HEH, KAF, LAM, MEEM, NOON, QAF, QAMARI_LETTERS, SHAMSI_LETTERS, SEEN, TEH, WAW } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Recognize the article from its lexical position and following letter.
 * Neither a printed sukūn nor a printed assimilation shaddah is needed. */
export function isArticleLam(word: readonly ReadingPosition[], index: number): boolean {
  const p = word[index], before = word[index - 1], after = word[index + 1];
  if (!p || p.base !== LAM || p.shadda || p.vowel || p.tanwin || !after) return false;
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
  // Form VIII verbs beginning iltaqā/iltaqaṭa/iltaqama, iltamasa, or
  // iltaffa have a root lām; it is not the definite article. The root and
  // lexical vowels, not the presence of a printed sukūn, identify them.
  if (after.base === TEH && after.vowel === "fatha") {
    const root = word[index + 2];
    if (root?.base === QAF && root.vowel === "fatha" ||
        root?.base === MEEM && root.vowel === "kasra" && word[index + 3]?.base === SEEN ||
        root?.base === FEH && root.vowel === "fatha" && root.shadda) return false;
  }
  // Wa-lghaw (41:26), the plural imperative of l-gh-w.
  if (after.base === GHAIN && after.vowel === "fatha" && word[index + 2]?.base === WAW && !word[index + 2]!.vowel && (word.length === index + 3 || word.length === index + 4 && word[index + 3]!.base === ALEF)) return false;
  // Wa-lʿanhum (33:68), the imperative of l-ʿ-n with its pronoun. Al-ʿanat has
  // a vowel on the nūn, and al-ʿankabūt another letter after it.
  if (after.base === AIN && after.vowel === "fatha" && word[index + 2]?.base === NOON && !word[index + 2]!.vowel && word[index + 3]?.base === HEH) return false;
  const articlePrefix = before?.base === HAMZAT_WASL || before?.base === LAM && (before.vowel === "kasra" || before.vowel === "fatha") ||
    before?.base === ALEF && !before.vowel && !before.tanwin && !before.shadda && !before.sukun;
  return !!articlePrefix && (QAMARI_LETTERS.has(after.base) || SHAMSI_LETTERS.has(after.base) || HAMZA_FAMILY.has(after.base));
}

export function isSunArticleLam(word: readonly ReadingPosition[], index: number): boolean {
  return isArticleLam(word, index) && SHAMSI_LETTERS.has(word[index + 1]?.base ?? -1);
}
