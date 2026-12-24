import type { Transmitter } from "./lexical.js";

/** Two hamzahs of separation meeting between two words, Shāṭibiyyah 202–213
 * with al-Wāfī. The rule holds in connection only. After a stop on the first
 * word both hamzahs are realised. */
export type Vowel = "fath" | "kasr" | "damm";
export interface CrossHamzaWay {
  readonly first: "realised" | "dropped" | "softened" | "waw-merged";
  readonly second: "realised" | "softened" | "alif" | "ya" | "waw";
  /** Counts of a long vowel before the first hamzah, where there is one. */
  readonly precedingCounts: readonly number[];
  /** Counts of the long vowel that replaces the second hamzah. */
  readonly replacementCounts?: number;
}
/** What follows the second hamzah, before any change. */
export type Following = "moving" | "sakin" | "incidental" | "long-alif";
export interface CrossHamzas { readonly first: Vowel; readonly second: Vowel; readonly following: Following; readonly afterLongWaw: boolean }

const VOWELS: Readonly<Record<string, Vowel>> = { "\u064e": "fath", "\u064f": "damm", "\u0650": "kasr" };
const HAMZA = "\u0621\u0623-\u0626";
// The alif written after a final ḍammah is silent (al-malaʾu). After a fatḥah
// it is long, and raʾā ends in no hamzah.
const END = new RegExp(`(.*)[${HAMZA}](?:([\u064e-\u0650])|(\u064f)\u0627)$`, "u");
const START = new RegExp(`^[${HAMZA}]([\u064e-\u0650])(.*)$`, "u");

/** Both arguments are lexical forms after the word readings are applied, so
 * Zakariyyāʾ takes part. The kasrah of ini-ttaqaytunna only joins two sākins
 * and is incidental (al-Wāfī on 206–207). */
export function crossHamzas(word: string, next: string): CrossHamzas | undefined {
  const end = END.exec(word), start = START.exec(next);
  if (!end?.[1] || !start) return;
  const rest = start[2]!;
  const following: Following = rest.startsWith("\u0627") ? "long-alif"
    : next === "إِنِ" ? "incidental" : /^.[\u064e-\u0650]/u.test(rest) ? "moving" : "sakin";
  return { first: VOWELS[end[2] ?? end[3]!]!, second: VOWELS[start[1]!]!, following, afterLongWaw: /\u064f\u0651?\u0648$/u.test(end[1]) };
}

/** Bi-s-sūʾi illā, where al-Bazzī's hamzah can merge into the wāw (204). */
export const SUI_SITES = new Set(["12:53:6"]);
/** The merger has no madd left before it. The softened hamzah keeps four
 * counts or two (208). */
export const SUI_WAYS = ["ibdal-idgham", "tashil-4", "tashil-2"] as const;

const REPLACEMENT = { fath: "alif", kasr: "ya", damm: "waw" } as const;

/** The ways of one junction, preferred first. Each way is complete: take its
 * lengths together. */
export function crossHamzaWays(reader: Transmitter, pair: CrossHamzas): { readonly poemLines: readonly number[]; readonly ways: readonly CrossHamzaWay[] } {
  const { first, second, following } = pair;
  if (first !== second) {
    // 209–212. Al-Taysīr 1:34 on ḍammah then kasrah: the change to wāw is the
    // way of the reciters and the preferred one, softening the analogy of the
    // grammarians. The poem gives the wāw to most reciters.
    const changes: CrossHamzaWay["second"][] = second === "fath" ? [first === "damm" ? "waw" : "ya"]
      : first === "damm" ? ["waw", "softened"] : ["softened"];
    return { poemLines: [209, 210, 211, 212], ways: changes.map(change => ({ first: "realised", second: change, precedingCounts: [4] })) };
  }
  if (reader === "bazzi") {
    // 202–205 and 208. Al-Wāfī prefers the short length after an omission and
    // the long one while a trace of the hamzah remains. Al-Taysīr 1:33–34
    // prefers the long one in both.
    if (first === "fath") return { poemLines: [202, 208], ways: [{ first: "dropped", second: "realised", precedingCounts: [2, 4] }] };
    const softened: CrossHamzaWay = { first: "softened", second: "realised", precedingCounts: [4, 2] };
    // Bi-s-sūʾi illā: the hamzah becomes wāw and takes in the wāw before it.
    if (first === "kasr" && pair.afterLongWaw) return { poemLines: [203, 204, 205, 208], ways: [{ first: "waw-merged", second: "realised", precedingCounts: [] }, softened] };
    return { poemLines: [203, 204, 208], ways: [softened] };
  }
  const lengths = { moving: [2], sakin: [6], incidental: [6, 2], "long-alif": [2, 6] }[following];
  return { poemLines: [206, 207], ways: [
    { first: "realised", second: "softened", precedingCounts: [4] },
    ...lengths.map((replacementCounts): CrossHamzaWay =>
      ({ first: "realised", second: REPLACEMENT[first], precedingCounts: [4], replacementCounts })),
  ] };
}
