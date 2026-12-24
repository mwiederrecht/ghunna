/** The lām of the Name: heavy after fatḥah and ḍammah, light after kasrah (jazariyyah:43). */
import { describe, expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

const LINES = CORPUS_LINES.split("\n");
const NAME = /^ٱلل[\u064e\u0651]{2}ه[َُِ]$/;
const lam = (s: number, a: number, w: number, o = {}) => onWord(s, a, w, o).rules.filter((r) => r.startsWith("lam-jalalah"));

describe("the Name", () => {
  const afterLongI = wordsWhere(LINES, (w, _n, before) => NAME.test(w) && before !== undefined && /[\u0650][\u0651]?[يى]$|\u0651\u0650[يى]$/.test(before));
  it("is light in all 20 places after a long yāʾ, which joining drops", () => {
    expect(afterLongI.map(([s, a]) => `${s}:${a}`)).toEqual(["2:139", "3:86", "3:144", "5:54", "6:80", "9:2", "9:3", "13:13", "14:10", "16:31", "16:41", "22:3", "22:8", "22:78", "24:35", "29:10", "31:20", "39:61", "42:16", "66:8"]);
    for (const [s, a, w] of afterLongI) expect(lam(s, a, w), `${s}:${a}`).toEqual(["lam-jalalah-tarqiq"]);
  });
  it("is light after tanwīn, which takes a kasrah there (7:164, 11:31)", () => {
    const at = wordsWhere(LINES, (x, _n, before) => NAME.test(x) && before !== undefined && /[ًٌٍ]ا?$/.test(before));
    expect(at.map(([s, a]) => `${s}:${a}`)).toEqual(["7:164", "11:31"]);
    for (const [s, a, w] of at) expect(lam(s, a, w), `${s}:${a}`).toEqual(["lam-jalalah-tarqiq"]);
  });
  it("is heavy after an open yāʾ (27:36)", () => {
    const [[s, a, w]] = wordsWhere(LINES, (x, _n, before) => NAME.test(x) && before !== undefined && /نِۦَ$/.test(before)) as [[number, number, number]];
    expect(lam(s, a, w)).toEqual(["lam-jalalah-tafkhim"]);
  });
  it("is heavy when one begins with it, whatever stands before the stop", () => {
    for (const [s, a, w] of afterLongI) expect(lam(s, a, w, { stopAt: w - 1 }), `${s}:${a}`).toEqual(["lam-jalalah-tafkhim"]);
  });
});
