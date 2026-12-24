export type Transmitter = "bazzi" | "qunbul";
export const TRANSMITTERS = ["bazzi", "qunbul"] as const;

/** The key and value format of every table here. A lexical form keeps the
 * letters, vowels, tanwīn, shaddah and dagger alif. It drops the sukūn (a
 * letter without a vowel is sākin, long or silent), the madd sign, waqf and
 * other outcome signs, the small wāw and yāʾ of the link, a shaddah on the
 * first letter (it belongs to the junction) and the final ḍammah of a plural
 * mīm. A hamzah written without a seat becomes the letter ء. A printed sign can therefore never select a reading. */
export function lexicalForm(word: string): string {
  return word.replace(/\u0640([\u064b-\u065f\u0670]*)\u0654|(?<=\u0670)\u0654/gu, "\u0621$1").normalize("NFC").replace(/\u0622/gu, "\u0627")
    .replace(/[\u0640\u0653\u06d6-\u06e6\u06e9-\u06ed\u0652]/gu, "")
    .replace(/[\u06e7\u066e]/gu, "\u064a")
    .replace(/^([\u0621-\u064a\u0671][\u064b-\u0650]?)\u0651/u, "$1")
    .replace(/([\u0643\u062a]\u064f\u0651?|\u0647[\u064f\u0650])\u0645\u064f$/u, "$1\u0645");
}

export function consonants(word: string): string {
  return lexicalForm(word).replace(/[^\u0621-\u063a\u0641-\u064a\u0671]/gu, "");
}
