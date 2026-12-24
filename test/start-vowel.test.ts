/** The vowel of hamzat al-waṣl when one begins on a verb (jazariyyah:100–101). */
import { describe, expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

const LINES = CORPUS_LINES.split("\n");
const start = (s: number, a: number, w: number) =>
  onWord(s, a, w, w ? { stopAt: w - 1 } : { startFresh: true }).labels.find((x) => x.rule === "hamzat-wasl")!.derivation;
const every = (head: string) => wordsWhere(LINES, (w) => w.normalize("NFC").startsWith(head.normalize("NFC")));

describe("beginning on a verb", () => {
  it.each([["ٱتَّقُوا۟", 13], ["ٱمْشُوا۟", 1], ["ٱقْضُوٓا۟", 1], ["ٱئْتُ", 7], ["ٱئْتِ", 7], ["ٱئْذَن", 1]] as const)("%s starts with kasrah", (head, least) => {
    const at = every(head);
    expect(at.length).toBeGreaterThanOrEqual(least);
    for (const [s, a, w] of at) expect(start(s, a, w), `${s}:${a}`).toContain("pronounced with kasrah");
  });
  it.each(["ٱتُّبِعُوا۟", "ٱؤْتُمِنَ", "ٱجْتُثَّتْ", "ٱسْتُهْزِئَ"])("%s starts with ḍammah", (head) => {
    const at = every(head);
    expect(at.length).toBeGreaterThan(0);
    for (const [s, a, w] of at) expect(start(s, a, w), `${s}:${a}`).toContain("pronounced with ḍammah");
  });
  it("names the long vowel a sākin hamzah turns into", () => {
    for (const [s, a, w] of every("ٱئْت")) expect(start(s, a, w)).toContain("long yāʾ");
    for (const [s, a, w] of every("ٱؤْتُمِنَ")) expect(start(s, a, w)).toContain("long wāw");
  });
});
