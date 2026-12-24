/**
 * Hamzat al-waṣl followed by a lām that belongs to the verb, not to the
 * article. The article takes fatḥah at a start; a verb whose third letter has
 * fatḥah or kasrah takes kasrah (jazariyyah:100–101).
 */
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse, getVerseText } from "../src/verse.js";

const START: [number, number, string][] = [
  [3, 13, "ٱلْتَقَتَا"], [3, 155, "ٱلْتَقَى"], [3, 166, "ٱلْتَقَى"], [8, 41, "ٱلْتَقَى"], [8, 44, "ٱلْتَقَيْتُمْ"],
];
const ATTACHED: [number, number, string][] = [
  [28, 8, "فَٱلْتَقَطَهُۥٓ"], [33, 68, "وَٱلْعَنْهُمْ"], [37, 142, "فَٱلْتَقَمَهُ"], [41, 26, "وَٱلْغَوْا۟"],
  [54, 12, "فَٱلْتَقَى"], [57, 13, "فَٱلْتَمِسُوا۟"], [75, 29, "وَٱلْتَفَّتِ"],
];

describe("a root lām after hamzat al-waṣl is not the article", () => {
  it.each(START)("%i:%i %s starts with kasrah (jazariyyah:101)", (surah, ayah, word) => {
    const words = getVerseText(surah, ayah).split(" ");
    const at = words.findIndex((w) => w.startsWith(word));
    expect(at).toBeGreaterThan(0);
    const start = words.slice(0, at).join(" ").length + 1;
    for (const anns of [
      annotateVerse(surah, ayah, { stopAt: at - 1 }).annotations,
      annotate(word, { startFresh: true }).map((a) => ({ ...a, range: [a.range[0] + start, a.range[1] + start] })),
    ]) {
      const hit = anns.find((a) => a.rule === "hamzat-wasl" && a.range[0] === start)!;
      expect(hit.derivation).toContain("pronounced with kasrah");
      expect(hit.derivation).not.toContain("article");
    }
  });

  it.each(["ٱلْعَنْهُمْ", "ٱلْغَوْا۟", "ٱلْتَمِسُوا۟"])("%s alone starts with kasrah", (word) => {
    expect(annotate(word, { startFresh: true })[0]!.derivation).toContain("pronounced with kasrah");
  });

  it.each([...START, ...ATTACHED])("%i:%i %s has no label of the article's lām", (_s, _a, word) => {
    expect(annotate(word).filter((a) => a.rule.startsWith("lam-"))).toEqual([]);
  });

  it.each(["ٱلْعَنْكَبُوتِ", "ٱلْعَنَتَ", "ٱلْغَوْرِ", "ٱلْحَمْدُ", "ٱلَّذِينَ", "ٱلَّتِى", "ٱلتَّقْوَىٰ"])("%s keeps the article's fatḥah", (word) => {
    expect(annotate(word, { startFresh: true })[0]!.derivation).toContain("pronounced with fatḥah");
  });
});
