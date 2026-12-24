import { describe, expect, it } from "vitest";
import { greatIdghamSites, type MergerSite } from "../src/riwayat/abu-amr/great-idgham-sites.js";
import { derive } from "./abu-amr-derivation.js";
import { corpusPresent } from "./abu-amr-text.js";

/** Ghayth al-Naf, at the end of each surah: the great mergers of al-Susi as
 * its author counts them, without the merger into a following basmala. In
 * surah 4 he counts bayyata taifatun, in 17 he gives 34 with ati dha,
 * and in 97 he gives 2 with the merger into al-Bayyina. */
const GHAYTH: Record<number, number> = {
  1: 1, 2: 84, 3: 51, 4: 46, 5: 52, 6: 50, 7: 55, 8: 11, 9: 27, 10: 26, 11: 27, 12: 39, 13: 13, 14: 16, 15: 10, 16: 54, 17: 34, 18: 31, 19: 33,
  20: 28, 21: 7, 22: 32, 23: 12, 24: 31, 25: 18, 26: 31, 27: 26, 28: 30, 30: 13, 31: 8, 32: 7, 33: 8, 34: 11, 35: 10, 36: 10, 37: 10, 38: 12,
  39: 28, 40: 30, 42: 11, 43: 12, 44: 4, 45: 7, 46: 8, 47: 10, 49: 5, 50: 8, 51: 10, 52: 2, 53: 10, 54: 3, 55: 2, 56: 5, 57: 4, 58: 6, 59: 5,
  60: 6, 61: 3, 62: 4, 63: 2, 64: 4, 65: 2, 66: 3, 67: 6, 68: 5, 69: 4, 70: 3, 71: 6, 72: 6, 73: 1, 74: 7, 75: 3, 76: 3, 77: 4, 78: 3, 79: 3,
  81: 5, 82: 1, 83: 5, 84: 4, 85: 3, 89: 5, 90: 1, 91: 1, 92: 1, 96: 1, 97: 1, 98: 1, 100: 3, 101: 1, 104: 1, 105: 2, 106: 1, 107: 1,
};
/** Three totals disagree with the list of mergers that the same book prints
 * for the surah. The lists have as many as the rule finds: in 41 and 48 the
 * word for ten is missing from the number, in 29 he writes 27 and lists 25. */
const LISTED = { 29: 25, 41: 16, 48: 13 };

/** Al-Nashr I 280 to 295 by letter. */
const NASHR_SAME = { ب: 57, ت: 14, ث: 3, ح: 2, ر: 35, س: 3, ع: 18, غ: 1, ف: 23, ق: 5, ك: 36, ل: 220, م: 139, ن: 70, ه: 95, و: 18, ي: 8 };

describe.skipIf(!corpusPresent)("the great merger in the whole Quran", () => {
  const sites = corpusPresent ? derive("susi").sites : [];
  const inside = sites.filter(s => s.input.boundary === "within-word"), toBasmala = sites.filter(s => s.right[1] === 0);
  const between = sites.filter(s => s.input.boundary === "between-words" && s.right[1] !== 0);
  const count = (list: readonly MergerSite[], key: (s: MergerSite) => string) => {
    const out: Record<string, number> = {};
    for (const s of list) out[key(s)] = (out[key(s)] ?? 0) + 1;
    return out;
  };

  it("has as many in every surah as al-Safaqsi counts", () => {
    expect(count([...inside, ...between], s => String(s.left[0]))).toEqual({ ...GHAYTH, ...LISTED });
  });

  it("merges in one word only where 117 and 132 to 135 say", () => {
    expect(count(inside, s => s.input.lexicalCase)).toEqual({ manasikakum: 1, salakakum: 1, "qaf-kaf-plural-mim": 37, tallaqakunna: 1 });
  });

  it("agrees with al-Nashr by letter, apart from four letters", () => {
    const same = count(between.filter(s => s.input.first === s.input.second), s => s.input.first);
    const differs = Object.entries(NASHR_SAME).filter(([l, n]) => same[l] !== n).map(([l, n]) => [l, n, same[l]]);
    // Kaf: he counts yaku kadhiban apart as disputed. For ta, mim and nun he
    // gives no list. Al-Safaqsi goes through every one and has these numbers.
    expect(differs).toEqual([["ت", 14, 13], ["ك", 36, 37], ["م", 139, 140], ["ن", 70, 71]]);
    expect(count(between.filter(s => s.input.first !== s.input.second), s => s.input.first + s.input.second)).toEqual({
      تث: 17, تج: 17, تذ: 11, تز: 3, تس: 14, تش: 4, تص: 3, تض: 1, تط: 5, تظ: 2, ثت: 2, ثس: 4, ثش: 5, ثذ: 1, ثض: 1,
      دت: 5, دث: 2, دج: 2, دذ: 16, دز: 2, دس: 4, دش: 2, دص: 4, دض: 3, دظ: 3, ذس: 2, ذص: 1, جت: 1, جش: 1, شس: 1, ضش: 1, سز: 1, سش: 1,
      حع: 1, بم: 5, قك: 11, كق: 32, رل: 84, لر: 84, نر: 5, نل: 73, مب: 78,
    });
  });

  it("gives two ways only in the words the poem names", () => {
    expect(count(sites.filter(s => s.decision.options.some(o => o.outcome === "izhar")), s => s.input.lexicalCase)).toEqual({
      "deleted-root-letter": 3, tallaqakunna: 1, "ras-shayban": 1, "zakat-thumma": 1, "after-tawrat-thumma": 1, "ati-dha": 2, "tati-taifatun": 1, "jiti-shayan": 1 });
  });

  it("joins two surahs in the three places of al-Nashr I 295", () => {
    expect(toBasmala.map(s => s.left[0])).toEqual([13, 14]);
    // al-Qadr into al-Bayyina, without a basmala between them
    expect([...greatIdghamSites([{ ref: [97, 5, 4], sounds: "lfajri", joinNext: true }, { ref: [98, 1, 0], sounds: "lam", joinNext: true }], "susi")]).toHaveLength(1);
  });

  it("leaves al-Duri with the one merger of 602", () => {
    expect(derive("duri").sites.map(s => s.input.lexicalCase)).toEqual(["bayyata-taifatun"]);
  });
});
