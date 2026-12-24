/**
 * Second reading of Abu Amr through al-Duri and al-Susi: the books first, then the library.
 * Each class that was open stood here as a failing test until the library said what the source says.
 * Lines: poem = al-Shatibiyyah; Nashr, Ghayth = page of the printed edition or the verse.
 */
import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Annotation, AnnotateVerseOptions, RiwayahParams } from "../src/index.js";

const HERE = existsSync(new URL("../vendor/riwayat/kfgqpc/soosi/SoosiData09.json", import.meta.url)) &&
  existsSync(new URL("../vendor/riwayat/kfgqpc/doori/DooriData_v09.json", import.meta.url));
const tool = HERE ? await import("../tools/riwayat/abu-amr-second-reading.js") : undefined;
type Who = "d" | "s";
const BOTH: readonly Who[] = ["d", "s"];

/** The entries on one word (0-based), in joined reading unless told otherwise. */
function on(who: Who, s: number, a: number, word: number, opts: AnnotateVerseOptions = {}, params: Partial<RiwayahParams> = {}): Annotation[] {
  const r = tool!.ask(who, s, a, opts, params), w = r.words[word]!;
  return r.annotations.filter((x) => x.range[0] < w.end && x.range[0] >= w.start);
}
const rules = (xs: readonly Annotation[]) => xs.map((x) => x.rule);
const pick = (xs: readonly Annotation[], rule: string) => xs.find((x) => x.rule === rule);

describe.skipIf(!HERE)("the great merger (116-157)", () => {
  // Merged fully, the two ras are one doubled letter with the vowel of the second (118; Nashr I 279).
  it("a ra merged into a heavy ra has no light weight of its own", () => {
    for (const [s, a, w] of [[3, 191, 20], [3, 193, 19], [4, 91, 12], [5, 91, 23]] as const) {
      expect(rules(on("s", s, a, w))).toContain("idgham-mithlayn");
      // Al-abrar has a ra before this one, light because it is inclined: ask of the last.
      const entries = on("s", s, a, w), merged = pick(entries, "idgham-mithlayn")!;
      expect(entries.some((x) => x.rule === "ra-tarqiq" && x.range[0] >= merged.range[0]), `${s}:${a}`).toBe(false);
    }
  });
  it("with rawm the kasrah is still heard, and the ra stays light", () => {
    expect(rules(on("s", 3, 191, 20, {}, { greatMergerVowel: "rawm" }))).toContain("ra-tarqiq");
  });
  // A merger is not a stop: the reader joins (Nashr I 298, the letter made sakin for the merger).
  it("the length before a merged letter is explained by the merger, not by a stop", () => {
    const madd = pick(on("s", 2, 199, 2), "madd-arid-lissukun")!;
    expect(madd.derivation).not.toMatch(/stopped-on|pause/);
  });
});

describe.skipIf(!HERE)("the small mergers (255-290)", () => {
  // Nashr II 20 and Ghayth (al-Mursalat): the pure merger is sounder, keeping the height of the qaf is also
  // transmitted; but whoever has the great merger has the pure one only.
  it("nakhluqkum has two ways for al-Duri, the complete merger first", () => {
    const merger = pick(on("d", 77, 20, 1), "idgham-riwayah")!;
    expect(merger.wajh?.selected).toBe("complete");
    expect(merger.wajh?.options).toEqual(["complete", "partial"]);
  });
  it("nakhluqkum has the complete merger alone for al-Susi", () => {
    expect(pick(on("s", 77, 20, 1), "idgham-riwayah")!.wajh?.options ?? ["complete"]).toEqual(["complete"]);
  });
});

describe.skipIf(!HERE)("the lengths (168-182)", () => {
  // 176: "at the sukun of a stop two ways are established", which al-Wafi reads as six and four; two counts is a third
  // way that is not so established. 180-181 say the same of a lin letter, and Nashr I 298 puts the long before the short
  // where the great merger stills the letter.
  it("before a letter stilled by the stop or by the merger the long comes first and the short last", () => {
    const order = (xs: Annotation[], rule: string) => pick(xs, rule)?.wajh?.options.map((x) => parseInt(x, 10));
    for (const who of BOTH) {
      expect(order(on(who, 1, 3, 2, { stopAt: 2 }), "madd-arid-lissukun"), who).toEqual([6, 4, 2]);
      expect(order(on(who, 2, 2, 2, { stopAt: 2 }), "madd-lin"), who).toEqual([6, 4, 2]);
      expect(pick(on(who, 1, 3, 2, { stopAt: 2 }), "madd-arid-lissukun")!.counts, who).toBe(6);
    }
    expect(order(on("s", 2, 199, 2), "madd-arid-lissukun")).toEqual([6, 4, 2]);
  });
  it("the explanation of a munfasil of two counts does not say four or five", () => {
    for (const who of BOTH) {
      const madd = pick(on(who, 2, 3, 2), "madd-munfasil")!;
      expect(madd.counts).toBe(2);
      expect(madd.derivation).not.toContain("4–5");
    }
  });
});

describe.skipIf(!HERE)("stopping on the ends of words (365-386)", () => {
  // Only the ha of the pronoun and of the feminine are held back (373-375). The ha of wajh and fakiha belongs to
  // the word, so its vowel has the ways of any other letter (370; Nashr II 122-124).
  it("a ha of the root keeps rawm, and ishmam on a dammah", () => {
    for (const who of BOTH) for (const [s, a, w, ways] of [[37, 42, 0, 3], [23, 19, 9, 3], [67, 27, 4, 3], [20, 108, 1, 3], [22, 70, 7, 2]] as const) {
      const stop = pick(on(who, s, a, w, { stopAt: w }), "waqf-vowel");
      expect(stop?.wajh?.options, `${who} ${s}:${a}`).toEqual(["sukun", "rawm", "ishmam"].slice(0, ways));
    }
  });
  // Al-Taysir on Yusuf: "with an alif in connection; when he stops he drops it, following the codex"; Nashr II 295.
  it("hasha li-llah loses its last alif at a stop, and the first may be lengthened", () => {
    for (const who of BOTH) for (const [s, a, w] of [[12, 31, 22], [12, 51, 9]] as const) {
      const stop = on(who, s, a, w, { stopAt: w });
      expect(stop.filter((x) => x.rule === "madd-tabii"), `${who} ${s}:${a}`).toEqual([]);
      expect(pick(stop, "madd-arid-lissukun")?.wajh?.options).toHaveLength(3);
      expect(on(who, s, a, w).filter((x) => x.rule === "madd-tabii")).toHaveLength(2);
    }
  });
  // 373 with Nashr II 122: a vowel lent by the join, and the mim of the plural, stop with sukun alone.
  it("a vowel lent by the join has sukun alone", () => {
    for (const who of BOTH) for (const [s, a, w] of [[2, 218, 13], [98, 1, 1], [2, 174, 2], [2, 166, 13], [2, 54, 10], [14, 51, 2]] as const)
      expect(rules(on(who, s, a, w, { stopAt: w })), `${who} ${s}:${a}`).not.toContain("waqf-vowel");
  });
});

describe.skipIf(!HERE)("inclination (291-338)", () => {
  // Al-Nashr II 80 takes the count of al-Basrah for Abu Amr, where this is a verse head, and so inclines it a little
  // (316); al-Dani takes the first count of al-Madinah, where it is none (Ghayth on al-Naziat gives both, and says the Maghribi teachers leave it open).
  it("fa-amma man tagha names both ways, by the two counts", () => {
    for (const who of BOTH) {
      const inclined = pick(on(who, 79, 37, 2), "taqlil");
      expect([...(inclined?.wajh?.options ?? [])].sort(), who).toEqual(["fath", "taqlil"]);
    }
  });
});

const ASRI = [[11, 80, 8], [15, 65, 0], [20, 76, 5], [26, 52, 4], [44, 22, 0]] as const;
describe.skipIf(!HERE)("the weight of ra (343-358)", () => {
  // Nashr II 110-111, after "an asri": so too "fa-asri" for who cuts the hamzah. Who does not count the passing sukun makes
  // the ra light; who counts it may make it heavy, or light to show the ya that was dropped. The same is said of yasri,
  // where the library already names both.
  it("asri and fa-asri have both weights at a stop, like yasri", () => {
    for (const who of BOTH) for (const [s, a, w] of ASRI) {
      const ra = on(who, s, a, w, { stopAt: w }).find((x) => x.rule === "ra-tarqiq" || x.rule === "ra-tafkhim");
      expect([...(ra?.wajh?.options ?? [])].sort(), `${who} ${s}:${a}`).toEqual(["tafkhim", "tarqiq"]);
    }
  });
});

describe.skipIf(!HERE)("what goes with what", () => {
  // Nashr I 350: the three lengths of a lin letter belong to who gives six to a long vowel at a stop; with four there it
  // has four or two, with two there it has two only.
  const pair = (maddArid: 2 | 4 | 6, maddLinStop: "qasr" | 4 | 6) => () => on("d", 2, 2, 2, { stopAt: 2 }, { maddArid, maddLinStop });
  it("a lin letter is not longer at a stop than a long vowel", () => {
    for (const [arid, lin] of [[2, 4], [2, 6], [4, 6]] as const) expect(pair(arid, lin), `${arid} with ${lin}`).toThrow(RangeError);
  });
  it("the pairs the authors allow are accepted", () => {
    for (const [arid, lin] of [[2, "qasr"], [4, "qasr"], [4, 4], [6, "qasr"], [6, 4], [6, 6]] as const) expect(pair(arid, lin)).not.toThrow();
  });
  // 208 with al-Wafi, and al-Ghayth on 3:66.
  it("beside a munfasil of four the alif before a dropped hamzah has four, and ha antum two or four", () => {
    const d = (p: Partial<RiwayahParams>) => () => on("d", 11, 40, 2, {}, p);
    expect(d({ maddMunfasil: 4, maddBeforeChangedHamza: 2 })).toThrow(RangeError);
    for (const p of [{ maddMunfasil: 4, maddBeforeChangedHamza: 4 }, { maddBeforeChangedHamza: 2 }, { maddBeforeChangedHamza: 4 }] as const) expect(d(p)).not.toThrow();
    expect(() => on("d", 3, 65, 0, {}, { maddMunfasil: 2, haAntum: 4 })).toThrow(RangeError);
    expect(() => on("s", 2, 3, 2, {}, { maddMunfasil: 4 })).toThrow(RangeError);
  });
});

describe.skipIf(!HERE)("fresh starts", () => {
  const started = (who: Who, s: number, a: number, w: number) => on(who, s, a, w, { stopAt: w - 1 });
  // Nashr II 336: Abu Amr is among those who read a joining alif, a still lam and an open hamzah at 26:176 and 38:12,
  // though all codices leave out the alif. A still lam cannot be started on, so the start sounds the alif with fathah.
  it("ashabu l-aykah, written without its alif, has its article", () => {
    for (const who of BOTH) for (const [s, a, w] of [[26, 176, 2], [38, 12, 4]] as const) {
      expect(rules(on(who, s, a, w)), `${who} ${s}:${a}`).toContain("lam-qamariyyah");
      expect(pick(started(who, s, a, w), "hamzat-wasl")?.derivation, `${who} ${s}:${a}`).toMatch(/start/);
    }
  });
  // Nashr I 415: a start on al-ismu at 49:11 sounds the first alif, and leaving it out is allowed too.
  it("the first alif of bi-sa l-ismu is a joining alif, sounded at a start", () => {
    for (const who of BOTH) {
      expect(rules(on(who, 49, 11, 29)), who).not.toContain("silent");
      expect(started(who, 49, 11, 29).some((x) => x.rule === "hamzat-wasl" && /start/.test(x.derivation)), who).toBe(true);
    }
  });
});
