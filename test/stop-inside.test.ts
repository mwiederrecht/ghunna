/** What a stop drops, brings back or lengthens on the word itself. Whole text. */
import { describe, expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

const LINES = CORPUS_LINES.split("\n");
const madd = (s: number, a: number, w: number) => onWord(s, a, w, { stopAt: w }).labels.filter((x) => x.rule.startsWith("madd"));
const check = (test: Parameters<typeof wordsWhere>[1], least: number, rules: string[]) => {
  const at = wordsWhere(LINES, test);
  expect(at.length).toBeGreaterThanOrEqual(least);
  for (const [s, a, w] of at) expect(madd(s, a, w).slice(-1).map((x) => x.rule), `${s}:${a} ${w}`).toEqual(rules);
};

describe("a stop on the word", () => {
  it("drops the long vowel of the pronoun hāʾ", () => {
    const at = wordsWhere(LINES, (w) => /ه[ُِ][ۥۦ]ٓ?$/.test(w));
    expect(at.length).toBeGreaterThan(2000);
    for (const [s, a, w] of at) {
      const { word, labels } = onWord(s, a, w, { stopAt: w });
      const end = word.length;
      const from = labels.length ? Math.min(...labels.map((x) => x.range[0])) : 0;
      expect(labels.some((x) => x.rule.startsWith("madd") && /[ۥۦ]/.test(x.trigger.letters)), `${s}:${a} ${word} ${from} ${end}`).toBe(false);
    }
  }, 60000);
  it("keeps the verb's own small yāʾ (yuḥyī)", () => check((w) => /^(يُحْىِۦ|نُحْىِۦ|أُحْىِۦ)$/.test(w), 3, ["madd-tabii"]));
  it("brings back the alif of ilā and ʿalā before hamzat al-waṣl", () => check((w, n) => /^(وَ|فَ)?(إِلَى|عَلَى)$/.test(w) && n !== undefined && n.startsWith("ٱ"), 380, ["madd-tabii"]));
  it("lengthens huwa and hiya", () => check((w) => /^(وَ|فَ|لَ)?ه[ُِ][وى]َ$/.test(w), 500, ["madd-tabii"]));
  it("gives shayʾ and sawʾ the līn length", () => check((w) => /^(ٱلسَّوْ|سَوْ|ٱمْرَأَ سَوْ|شَىْ|لِشَا۟ىْ|بِشَىْ|لِّشَىْ)ء[ٍِ]$/.test(w), 100, ["madd-lin"]));
  it("replaces the tanwīn after a final hamzah by an alif", () => check((w) => /ءًۢ?$/.test(w), 69, ["madd-iwad"]));
});

describe("the opening letters at a stop", () => {
  it("rāʾ stays heavy, and no nūn joins what follows the stop", () => {
    for (const s of [10, 11, 12, 13, 14, 15]) expect(onWord(s, 1, 4, { stopAt: 4 }).rules).toContain("ra-tafkhim");
    for (const s of [27, 68]) {
      const { rules } = onWord(s, 1, 4, { stopAt: 4 });
      expect(rules).not.toContain("ikhfa-haqiqi");
      expect(rules).not.toContain("izhar-mutlaq");
    }
    expect(onWord(27, 1, 4).rules).toContain("ikhfa-haqiqi");
  });
});
