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
      // Ghayth pp. 293–294 also excludes a long second alif with a
      // short first, independently of the general al-Qāḍī pairing switch.
      for (const maddBadal of [4, 6] as const) for (const stricterTahrirat of [true, false]) {
        expect(() => annotateVerse(10, ayah, { corpus: corpus!, riwayah: {
          ...WARSH_AZRAQ, maddBadal, alanIbdalLength: 2, alanBadal: "three-lengths", stricterTahrirat,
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
  it("selects exactly the nine sourced connected pairs when the general pairing is lifted", () => {
    // Al-Budūr gives seven pairs; Ghayth pp. 293–294 adds 4/2 and 4/4.
    for (const ayah of [51, 91]) for (const first of [2, 4, 6, "tashil"] as const)
      for (const second of [2, 4, 6] as const) {
        const permitted = first === "tashil" || first === 6 || first === 4 && second <= 4 || first === 2 && second === 2;
        const options = { corpus: corpus!, riwayah: { ...WARSH_AZRAQ, stricterTahrirat: false,
          interrogativeWasl: first === "tashil" ? "tashil" as const : "ibdal" as const,
          alanIbdalLength: first === "tashil" ? 6 as const : first,
          alanBadal: "three-lengths" as const, maddBadal: second } };
        if (!permitted) { expect(() => annotateVerse(10, ayah, options)).toThrow(); continue; }
        const annotations = annotateVerse(10, ayah, options).annotations;
        const initial = annotations.find(a => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193))!;
        const latter = annotations.find(a => a.rule === "madd-badal" && a.citation.lines.includes(193))!;
        expect(initial.wajh?.selected, `${ayah} ${first}/${second}`).toBe(first === "tashil" ? "tashil" : `ibdal-${first}`);
        expect(initial.counts).toBe(first === "tashil" ? undefined : first);
        expect(latter.counts).toBe(second);
        if (second > 2) expect(initial.wajh?.options).not.toContain("ibdal-2");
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
  it("labels each of the two vowels once, including the four-count treatment", () => {
    for (const ayah of [51, 91]) for (const first of [2, 4, 6, "tashil"] as const)
      for (const stopped of [false, true]) for (const maddArid of [2, 4, 6] as const) {
        const text = corpus!.get(10, ayah)!;
        const word = tokenize(text, { profile: "kfgqpc" }).words.find(w => w.letters.map(l => String.fromCodePoint(l.base)).join("") === "ءالٰن")!;
        const firstAlif = word.letters[1]!, secondAlif = word.letters[3]!;
        const v = annotateVerse(10, ayah, { corpus: corpus!, ...(stopped ? { stopAt: word.index } : {}), riwayah: {
          ...WARSH_AZRAQ, interrogativeWasl: first === "tashil" ? "tashil" : "ibdal",
          alanIbdalLength: first === "tashil" ? 2 : first, alanBadal: "qasr-only", maddArid,
        } });
        const countedAt = (start: number, end: number) => v.annotations.filter(a =>
          a.counts !== undefined && a.range[0] < end && start < a.range[1]);
        const label = `${ayah} ${first} ${stopped ? "stop" : "connection"} ${maddArid}`;
        expect(countedAt(firstAlif.start, firstAlif.end).map(a => a.counts), label)
          .toEqual(first === "tashil" ? [] : [first]);
        expect(countedAt(secondAlif.start, secondAlif.end).map(a => [a.rule, a.counts]), label)
          .toEqual([[stopped ? "madd-arid-lissukun" : "madd-badal", stopped ? maddArid : 2]]);
        for (const vowel of [firstAlif, secondAlif])
          expect(v.annotations.some(a => a.rule === "silent" && a.range[0] === vowel.start), label).toBe(false);
      }
  });
});
