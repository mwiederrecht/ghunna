/**
 * Second reading of Abu Amr through al-Duri and al-Susi: the books first, then the library.
 * `it.fails` marks a class where the library does not yet say what the source says. Drop the mark once fixed.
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
  it.fails("a ra merged into a heavy ra has no light weight of its own", () => {
    for (const [s, a, w] of [[3, 191, 20], [3, 193, 19], [4, 91, 12], [5, 91, 21]] as const) {
      expect(rules(on("s", s, a, w))).toContain("idgham-mithlayn");
      expect(rules(on("s", s, a, w)), `${s}:${a}`).not.toContain("ra-tarqiq");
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
  it.fails("nakhluqkum has two ways for al-Duri, the complete merger first", () => {
    const merger = pick(on("d", 77, 20, 1), "idgham-riwayah")!;
    expect(merger.wajh?.selected).toBe("complete");
    expect(merger.wajh?.options).toEqual(["complete", "partial"]);
  });
  it("nakhluqkum has the complete merger alone for al-Susi", () => {
    expect(pick(on("s", 77, 20, 1), "idgham-riwayah")!.wajh?.options ?? ["complete"]).toEqual(["complete"]);
  });
});

describe.skipIf(!HERE)("the lengths (168-182)", () => {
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
  it.fails("a ha of the root keeps rawm, and ishmam on a dammah", () => {
    for (const who of BOTH) for (const [s, a, w, ways] of [[37, 42, 0, 3], [23, 19, 9, 3], [67, 27, 4, 3], [20, 108, 1, 3], [22, 70, 7, 2]] as const) {
      const stop = pick(on(who, s, a, w, { stopAt: w }), "waqf-vowel");
      expect(stop?.wajh?.options, `${who} ${s}:${a}`).toEqual(["sukun", "rawm", "ishmam"].slice(0, ways));
    }
  });
  // 373 with Nashr II 122: a vowel lent by the join, and the mim of the plural, stop with sukun alone.
  it("a vowel lent by the join has sukun alone", () => {
    for (const who of BOTH) for (const [s, a, w] of [[2, 218, 13], [98, 1, 1], [2, 174, 2], [2, 166, 13], [2, 54, 10], [14, 51, 2]] as const)
      expect(rules(on(who, s, a, w, { stopAt: w })), `${who} ${s}:${a}`).not.toContain("waqf-vowel");
  });
});
