import type { Transmitter } from "./lexical.js";

/** Two hamzahs in one word, Shāṭibiyyah 183–201, 225, 1026 and 1076 with
 * al-Wāfī. The word readings of the farsh table come first: they settle
 * where Ibn Kathīr asks and where he states. Neither transmitter puts an
 * alif between the two. */
export interface InWordHamzas {
  readonly poemLines: readonly number[];
  readonly first: "realised" | "waw";
  readonly second: readonly ("softened" | "alif-6")[];
  /** An original third, sākin hamzah is an alif of two counts for all. */
  readonly thirdAlif: boolean;
}

/** Qunbul turns the first hamzah into wāw when Firʿawnu or al-nushūru is
 * joined to it (190–191, 1076). */
const JOINED_WAW: ReadonlyMap<string, readonly number[]> = new Map([["7:123:2", [189, 190, 191]], ["67:16:0", [191, 1076]]]);

/** `word` is the lexical reading. The site is Kūfan surah:verse:word. */
export function inWordHamzas(reader: Transmitter, site: string, word: string, fresh: boolean): InWordHamzas | undefined {
  // The article after the question: its waṣl hamzah changes. Al-Wāfī on
  // 192–194 prefers the alif of six counts.
  if (/^\u0621\u064e\u0627\u0644(?:\u0630|\u0644|\u0621\u064e\u0670)/u.test(word))
    return { poemLines: [192, 193, 194], first: "realised", second: ["alif-6", "softened"], thirdAlif: false };
  if (!/^[\u0621\u0623]\u064e[\u0621\u0623-\u0626][\u064e-\u0650]/u.test(word)) return;
  const thirdAlif = /^[\u0621\u0623]\u064e[\u0621\u0623]\u064e[\u0627\u0670]/u.test(word);
  const waw = reader === "qunbul" && !fresh ? JOINED_WAW.get(site) : undefined;
  const poemLines = waw ?? (thirdAlif ? [189, 1026] : /^\u0623\u064e\u0626\u0650\u0645\u0651?\u064e/u.test(word) ? [199] : [183, 184, 195, 196]);
  return { poemLines, first: waw ? "waw" : "realised", second: ["softened"], thirdAlif };
}
