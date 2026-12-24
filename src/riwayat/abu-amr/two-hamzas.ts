import type { Transmitter } from "./great-idgham.js";

type MovingVowel = "a" | "i" | "u";

/** The source-named interrogative followed by the article's hamzat al-waṣl.
 * The two options are alternatives, not independent choices of vowel length
 * and hamza treatment. Al-Wāfī on 192–194 gives ibdāl first and prefers it. */
export function interrogativeBeforeArticleWasl(input: {
  lexicalCase: "adh-dhakarayn" | "alan" | "allah" | "as-sihr-yunus";
}): { readings: readonly [{ treatment: "ibdal"; alifLength: 6 }, { treatment: "tashil"; separatorLength: 0 }]; lines: readonly number[] } {
  // Both transmitters share the rule; the explicit identity prevents a
  // caller from treating an arbitrary waṣl spelling as an interrogative.
  void input.lexicalCase;
  return { readings: [{ treatment: "ibdal", alifLength: 6 }, { treatment: "tashil", separatorLength: 0 }], lines: [192, 193, 194] };
}

export type TwoHamzasBetweenWords =
  | { kind: "separated"; first: "pronounced"; second: "pronounced"; lines: readonly number[] }
  | { kind: "same-vowel"; first: "dropped"; second: "pronounced"; precedingMadd: readonly (2 | 4)[] | null; omissionAnalyses: readonly { omitted: "first" | "second"; lengths: readonly (2 | 4)[] | null }[]; lines: readonly number[] }
  | { kind: "different-vowels"; first: "pronounced"; second: readonly ("between-hamza-and-ya" | "between-hamza-and-waw" | "ya" | "waw")[]; precedingMadd: readonly [4] | null; lines: readonly number[] }
  | { kind: "not-attested"; lines: readonly number[] };

/** Connected adjacent qaṭʿ hamzas from different words. The optional
 * munfaṣil value is the selected length of another munfaṣil in the reading;
 * it is not the length to assign to this junction. See al-Wāfī on 208.
 * In the same-vowel case `first` gives the majority analysis; the alternative
 * omission analysis and the lengths associated with it are also retained. */
export function twoHamzasBetweenWords(input: {
  transmitter: Transmitter;
  connected: boolean;
  firstVowel: MovingVowel;
  secondVowel: MovingVowel;
  /** An adjacent, already-resolved long vowel before the first hamza. */
  firstHasPrecedingMadd: boolean;
  otherMunfasil: 2 | 4 | null;
}): TwoHamzasBetweenWords {
  if (input.transmitter === "susi" && input.otherMunfasil === 4) throw new RangeError("Susi's munfasil is two vowel counts");
  if (!input.connected) return { kind: "separated", first: "pronounced", second: "pronounced", lines: [202, 212] };
  const { firstVowel: a, secondVowel: b } = input;
  if (a === b) {
    const lengths: (2 | 4)[] | null = !input.firstHasPrecedingMadd ? null : input.otherMunfasil === 4 ? [4] : [2, 4];
    return { kind: "same-vowel", first: "dropped", second: "pronounced", precedingMadd: lengths,
      omissionAnalyses: [{ omitted: "first", lengths }, { omitted: "second", lengths: lengths ? [4] : null }], lines: [202, 203, 204, 205, 208] };
  }
  let second: ("between-hamza-and-ya" | "between-hamza-and-waw" | "ya" | "waw")[];
  if (a === "a" && b === "i") second = ["between-hamza-and-ya"];
  else if (a === "a" && b === "u") second = ["between-hamza-and-waw"];
  else if (a === "u" && b === "a") second = ["waw"];
  else if (a === "i" && b === "a") second = ["ya"];
  else if (a === "u" && b === "i") second = ["between-hamza-and-ya", "waw"];
  else return { kind: "not-attested", lines: [209, 210, 211, 212] };
  return { kind: "different-vowels", first: "pronounced", second, precedingMadd: input.firstHasPrecedingMadd ? [4] : null, lines: [209, 210, 211, 212] };
}

/** A second, moving qaṭʿ hamza in one word after an initial fatḥa hamza.
 * This does not cover a second hamzat al-waṣl. The `aimma` exception
 * is a lexical identity supplied by the caller, not inferred from a sign. */
export function twoHamzasInWord(input: {
  secondVowel: MovingVowel;
  lexicalCase: "ordinary" | "aimma" | "aalihatuna" | "a-amantum";
}): { second: "tashil"; separatorLengths: readonly (0 | 2)[]; lines: readonly number[]; thirdHamza?: "replace-with-alif" } {
  if (input.lexicalCase === "aimma") {
    if (input.secondVowel !== "i") throw new RangeError("aimma has kasra on its second hamza");
    return { second: "tashil", separatorLengths: [0], lines: [199] };
  }
  if (input.lexicalCase === "a-amantum") {
    if (input.secondVowel !== "a") throw new RangeError("a-amantum has fatha on the second hamza");
    return { second: "tashil", separatorLengths: [0], thirdHamza: "replace-with-alif", lines: [189, 190, 191, 194, 225] };
  }
  if (input.lexicalCase === "aalihatuna") {
    if (input.secondVowel !== "a") throw new RangeError("aalihatuna has fatha on its second hamza");
    return { second: "tashil", separatorLengths: [0], thirdHamza: "replace-with-alif", lines: [194, 225, 1026] };
  }
  // Two ways (200). Al-Taysir gives only the one without the alif, and al-Nashr
  // I 374 to 375 has it from most of those who teach it, so it stands first.
  if (input.secondVowel === "u") return { second: "tashil", separatorLengths: [0, 2], lines: [200, 201] };
  return { second: "tashil", separatorLengths: [2], lines: [196, 197, 198] };
}
