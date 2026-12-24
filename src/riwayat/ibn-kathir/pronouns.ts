import { consonants, lexicalForm } from "./lexical.js";

/** The plural mīm (Shāṭibiyyah 111–115) and the hāʾ of the pronoun
 * (158–167) with al-Wāfī. The input is the lexical reading of one word,
 * before any merger. No printed link sign is consulted. */
export type Suffix = "ha" | "demonstrative" | "mim";
export type Junction = "stop" | "sakin" | "moving" | "hamza" | "bazzi-ta";

export function linkingSuffix(word: string): Suffix | undefined {
  const key = lexicalForm(word), stem = consonants(key);
  if (/[\u0643\u062a]\u064f\u0651?\u0645\u064f?$|\u0647[\u064f\u0650]\u0645\u064f?$/u.test(key)) {
    // The mīm of yaḥkumu and yaktumu is a root letter.
    return /\u062d\u0643\u064f\u0645$|^(?:[\u0648\u0641]\u064e)?[\u0646\u064a]\u064e\u0643\u062a\u064f\u0645$/u.test(key) ? undefined : "mim";
  }
  if (!/\u0647[\u064f\u0650]\u0651?$/u.test(key)) return;
  // Words that end in a root hāʾ. A pronoun after one (wajhahu) still links.
  if (/^(?:[أء]?[وفبتل]?[بت]?(?:[اٱ]?لله|إله)|[وف]?(?:وجه|ٱلوجوه|فوكه|فواكه|نفقه))$/u.test(stem)) return;
  if (/^(?:[\u0648\u0641]\u064e)?[\u062a\u064a]\u064e\u0646\u062a\u064e\u0647\u0650$/u.test(key)) return; // yantahi
  // Abū Shāmah on 158 extends the link to hādhihi.
  return stem.endsWith("هذه") ? "demonstrative" : "ha";
}

/** -hi after a kasrah or a sākin yāʾ, -hu otherwise, so also in 844. In 166
 * the restored hamzah of arjiʾhu stands before the hāʾ. */
export function haVowel(word: string): "damma" | "kasra" {
  const before = lexicalForm(word).replace(/\u0647[\u064f\u0650]?\u0651?$/u, "");
  return /(?:\u0650\u0651?|\u064a)$/u.test(before) ? "kasra" : "damma";
}

/** The end of the word at a junction. An explicit stop differs from an
 * unknown neighbour. Joined to the basmalah, the next sound is its bāʾ. */
export function linkAtBoundary(word: string, junction: Junction) {
  const suffix = linkingSuffix(word);
  if (!suffix) return;
  const vowel = suffix === "mim" ? "damma" : suffix === "demonstrative" ? "kasra" : haVowel(word);
  const poemLines = junction === "bazzi-ta" ? [158, 159, 533] : suffix === "mim" ? [111, 112, 113, 114, 115] : [158, 159];
  if (junction === "stop") return { suffix, poemLines, vowel: "sukun", counts: 0 } as const;
  if (junction === "sakin") return { suffix, poemLines, vowel, counts: 0 } as const;
  return {
    suffix, poemLines, vowel, carrier: vowel === "damma" ? "waw" : "ya",
    // 533 and al-Taysīr 1:29–30: in ʿanhū ttalahhā the link meets the doubled tāʾ.
    counts: junction === "bazzi-ta" ? 6 : 2,
    cause: junction === "bazzi-ta" ? "lazim" : junction === "hamza" ? "munfasil" : "sila",
  } as const;
}
