import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

describe.skipIf(!corpus)("the coupled lengths in interrogative āl-āna", () => {
  it("keeps substitution of two counts with two on the following vowel", () => {
    for (const ayah of [51, 91]) {
      for (const maddBadal of [4, 6] as const) {
        expect(() => annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
          ...WARSH_AZRAQ, maddBadal, alanIbdalLength: 2, alanBadal: "three-lengths",
        } })).toThrow(/āl-āna/);
      }
      const v = annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
        ...WARSH_AZRAQ, alanIbdalLength: 2, alanBadal: "qasr-only",
      } });
      const pair = v.annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193))!;
      const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => w.start <= pair.range[0] && pair.range[1] <= w.end)!;
      const badal = v.annotations.filter(a => a.rule === "madd-badal" && a.range[0] >= word.start && a.range[1] <= word.end);
      expect(pair.counts).toBe(2);
      expect(pair.derivation).toContain("ibdāl-4 with 2 or 4");
      expect(badal).toHaveLength(1);
      expect(badal[0]?.counts).toBe(2);
      expect(badal[0]?.range[0]).toBeGreaterThanOrEqual(pair.range[1]);
      expect(badal[0]?.wajh?.options).not.toContain("three-lengths: 4 ḥarakāt");
      expect(badal[0]?.wajh?.options).not.toContain("three-lengths: 6 ḥarakāt");
    }
  });
  it("allows the three later lengths with six-count substitution or softening", () => {
    for (const ayah of [51, 91]) for (const method of ["ibdal", "tashil"] as const)
      for (const maddBadal of [2, 4, 6] as const) {
        const v = annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
          ...WARSH_AZRAQ, maddBadal, dhawatAlYa: maddBadal === 2 ? "fath" : "taqlil",
          interrogativeWasl: method, alanIbdalLength: 6, alanBadal: "three-lengths",
        } });
        const pair = v.annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193))!;
        const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => w.start <= pair.range[0] && pair.range[1] <= w.end)!;
        const badal = v.annotations.filter(a => a.rule === "madd-badal" && a.range[0] >= word.start && a.range[1] <= word.end);
        expect(badal, `${ayah} ${method} ${maddBadal}`).toHaveLength(1);
        expect(badal[0]?.counts).toBe(maddBadal);
        expect(badal[0]?.range[0]).toBeGreaterThanOrEqual(pair.range[1]);
        if (maddBadal !== 2) expect(pair.wajh?.options).not.toContain("ibdal-2");
      }
  });
  it("offers all nine pairs at a stop, where the second vowel is stop-induced", () => {
    for (const ayah of [51, 91]) for (const method of ["ibdal-2", "ibdal-6", "tashil"] as const)
      for (const maddArid of [2, 4, 6] as const) {
        const text = corpus!.get(10, ayah)!;
        const word = tokenize(text, { profile: "kfgqpc" }).words.find(w => w.letters.map(l => String.fromCodePoint(l.base)).join("") === "ءالٰن")!;
        const v = annotateVerse(10, ayah, { corpus: corpus!, stopAt: word.index, riwayah: {
          ...WARSH_AZRAQ, interrogativeWasl: method === "tashil" ? "tashil" : "ibdal",
          alanIbdalLength: method === "ibdal-6" ? 6 : 2, maddArid,
        } });
        const pair = v.annotations.find(a => a.rule === "hamzatayn-kalima" && a.range[0] >= word.start && a.range[1] <= word.end)!;
        expect(pair.wajh?.selected).toBe(method);
        expect(v.annotations.find(a => a.rule === "madd-arid-lissukun" && a.range[0] >= word.start && a.range[1] <= word.end)?.counts).toBe(maddArid);
        expect(v.annotations.some(a => a.rule === "madd-badal" && a.range[0] >= word.start && a.range[1] <= word.end)).toBe(false);
      }
  });
});
