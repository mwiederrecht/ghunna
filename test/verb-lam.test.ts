/** The article stands at the head of its word; a lām inside a verb is the root's (tuhfah:24–28). */
import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

it("no lām of a verb with two lāms is called the article's", () => {
  const at = wordsWhere(CORPUS_LINES.split("\n"), (w) => /^(يُضْلِلْ|ضَلَلْ|زَلَلْ|حَلَلْ|ظَلَلْ)/.test(w));
  expect(at.map(([s, a]) => `${s}:${a}`)).toContain("6:39");
  for (const [s, a, w] of at) expect(onWord(s, a, w).rules.filter((r) => r === "lam-qamariyyah" || r === "lam-shamsiyyah"), `${s}:${a}`).toEqual([]);
});
it("li-, wa-li- and la- before the article keep its label", () => {
  const at = wordsWhere(CORPUS_LINES.split("\n"), (w) => /^(وَ|فَ)?ل[َِ]لْ/.test(w));
  expect(at.length).toBeGreaterThan(100);
  for (const [s, a, w] of at) expect(onWord(s, a, w).rules, `${s}:${a}`).toContain("lam-qamariyyah");
});
