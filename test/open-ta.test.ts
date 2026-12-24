import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

const LINES = CORPUS_LINES.split("\n");
const open = (s: number, a: number, w: number) => onWord(s, a, w, { stopAt: w }).rules.includes("waqf-ta-maftuha");

it("the open tāʾ of the noun is named, the tāʾ of a verb is not (jazariyyah:93–99)", () => {
  const nouns = wordsWhere(LINES, (w) => /(رَحْمَت|نِعْمَت|ٱمْرَأَت|سُنَّت|مَعْصِيَت|فِطْرَت|شَجَرَت|قُرَّت|ٱبْنَت)[َُِ]$/.test(w));
  expect(nouns.length).toBeGreaterThanOrEqual(30);
  for (const [s, a, w] of nouns) expect(open(s, a, w), `${s}:${a}`).toBe(true);
  const verbs = wordsWhere(LINES, (w) => /(أَنْعَمْت|حَسُنَت|لَّعَنَت|ٱلْعَنَت)/.test(w));
  expect(verbs.length).toBeGreaterThanOrEqual(9);
  for (const [s, a, w] of verbs) expect(open(s, a, w), `${s}:${a}`).toBe(false);
});
