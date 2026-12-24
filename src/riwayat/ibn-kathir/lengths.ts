import type { Transmitter } from "./lexical.js";

/** Lengths in vowel counts, the same for both transmitters unless a way of
 * reading a hamzah changes them. Shāṭibiyyah 168–182 with al-Wāfī.
 * Preferred length first. */
export const LENGTHS = {
  munfasil: { poemLines: [168, 169, 170], counts: [2], note: "Also the link of a hāʾ or plural mīm before a hamzah." },
  muttasil: { poemLines: [168, 169, 170], counts: [4], note: "In connection. At a stop see stoppedLengths." },
  badal: { poemLines: [171, 172, 173, 174, 175], counts: [2], note: "Without another cause of length." },
  lazim: { poemLines: [176], counts: [6], note: "Also before al-Bazzī's doubled tāʾ, and before a doubled dual nūn after alif (593)." },
  arid: { poemLines: [176], counts: [6, 4, 2], note: "Al-Wāfī calls 6 and 4 the more established." },
  linAtStop: { poemLines: [179, 180, 181, 182], counts: [6, 4, 2], note: "None in connection, not even before a hamzah." },
  ayn: { poemLines: [177, 178], counts: [6, 4], note: "The letter ʿayn in Maryam and al-Shūrā. The poem prefers 6." },
  mimBeforeAllah: { poemLines: [177, 178], counts: [6, 2], note: "Mīm at the opening of Āl ʿImrān joined to the divine name." },
  openings: { poemLines: [177, 178], counts: [], note: "None in alif, 2 in ḥāʾ yāʾ ṭāʾ hāʾ rāʾ, 6 in nūn qāf ṣād sīn lām kāf mīm." },
  // Hātaynni (28:27) and alladhaynni (41:29). Al-Wāfī on 177 gives the two
  // ways of ʿayn. Ghayth al-Nafʿ 1:453 adds 2 in connection and calls it the
  // way of the majority. Al-Nashr 1:349 has all three.
  doubledNunAfterLin: { poemLines: [177, 593], counts: [6, 4, 2], note: "The two doubled duals with a sākin yāʾ." },
} as const;

/** The stop on a final letter with a vowel of its own (370–373, 176). An
 * established final hamzah keeps its cause: six counts with the added
 * sukūn, or four without counting it (al-Nashr 1:360). Rawm keeps the connected length. */
export function stoppedLengths(cause: "muttasil" | "arid", final: "fath" | "kasr" | "damm") {
  const counts: readonly number[] = cause === "muttasil" ? [6, 4] : LENGTHS.arid.counts;
  return {
    poemLines: [168, 176, 370, 371, 372, 373],
    sukun: counts,
    rawm: final === "fath" ? [] : [cause === "muttasil" ? 4 : 2],
    ishmam: final === "damm" ? counts : [],
  };
}

export interface Pairing {
  readonly id: string;
  readonly reader: Transmitter | "both";
  readonly poemLines: readonly number[];
  readonly source: string;
  /** Each row is one complete permitted combination, preferred first. */
  readonly rows: readonly Readonly<Record<string, string | number>>[];
}

/** Choices that may not be multiplied freely. A choice that appears in no row
 * is independent of the others. */
export const PAIRINGS: readonly Pairing[] = [
  { id: "changed-first-hamza", reader: "bazzi", poemLines: [168, 202, 208], source: "Al-Wāfī on 208",
    rows: [{ munfasil: 2, dropped: 2 }, { munfasil: 2, dropped: 4 }, { munfasil: 2, softened: 4 }, { munfasil: 2, softened: 2 }] },
  { id: "haulai-in", reader: "bazzi", poemLines: [203, 208], source: "Ghayth al-Nafʿ 1:67, on 2:31: two ways, each with three at the end of the verse",
    rows: [{ ha: 2, ulai: 4, first: "softened", second: "realised" }, { ha: 2, ulai: 2, first: "softened", second: "realised" }] },
  { id: "haulai-in", reader: "qunbul", poemLines: [206], source: "Ghayth al-Nafʿ 1:67, on 2:31: two ways, each with three at the end of the verse",
    rows: [{ ha: 2, ulai: 4, first: "realised", second: "softened" }, { ha: 2, ulai: 4, first: "realised", second: "ya-6" }] },
  { id: "allai", reader: "bazzi", poemLines: [965, 966], source: "Al-Wāfī on 965–966",
    rows: [{ hamzah: "sakin-ya", alif: 6 }, { hamzah: "softened", alif: 4 }, { hamzah: "softened", alif: 2 }] },
  { id: "article-after-question", reader: "both", poemLines: [192, 193, 194], source: "Al-Wāfī on 192–194",
    rows: [{ wasl: "alif", counts: 6 }, { wasl: "softened", counts: 0 }] },
  { id: "between-surahs", reader: "both", poemLines: [100, 107], source: "Al-Wāfī on 100–107",
    rows: [{ surahEnd: "stop", basmalah: "stop" }, { surahEnd: "stop", basmalah: "join" }, { surahEnd: "join", basmalah: "join" }] },
];
