import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { articleRules } from "../src/riwayat/common/article.js";

describe("an article lām written together with lexical lām", () => {
  it("names the sun-lām of al-layl, and none in the relatives, whose lām is their own", () => {
    for (const [word, article] of [["ٱلَّيْلِ", true], ["وَٱلَّيْلِ", true], ["ٱلَّذِي", false], ["ٱلَّتِي", false]] as const) {
      const verse = tokenize(`${word} كِتَابٌ`);
      for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const reading = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
        expect(articleRules(reading).some((item) => item.rule === "lam-shamsiyyah" && item.range[0] === verse.words[0]!.letters.find((letter) => letter.shadda)!.start), word).toBe(article);
      }
    }
    const moon = tokenize("ٱلْبَيْتِ"), moonReading = resolveReading(moon.text, readingInput(moon, boundariesFor(moon, {}, "continue")));
    expect(articleRules(moonReading).some((item) => item.rule === "lam-qamariyyah")).toBe(true);
    const name = tokenize("ٱللَّهِ"), nameReading = resolveReading(name.text, readingInput(name, boundariesFor(name, {}, "continue")));
    expect(articleRules(nameReading).some((item) => item.rule === "lam-shamsiyyah")).toBe(false);
  });
});
