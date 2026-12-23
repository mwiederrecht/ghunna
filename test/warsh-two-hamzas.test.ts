import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { existsSync, readFileSync } from "node:fs";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("two open hamzahs in a word", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("recognizes interrogative forms with a following sākin", () => {
    for (const text of ["ءَآنتُمْ", "ءَآسْلَمْتُمْ", "ءَآرْبَابٞ", "ءَانتُمْ"]) {
      const a = annotate(text, opts).find((x) => x.rule === "hamzatayn-kalima")!;
      expect(a.wajh).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
      expect(a.counts).toBe(6);
    }
    expect(annotate("ءَات۪يٰهُمُ", opts).some((a) => a.rule === "hamzatayn-kalima")).toBe(false); // ātī is not interrogative
  });
  it("recognizes a written interrogative after naql", () => {
    for (const text of ["قُلَ آٰنتُمُۥٓ", "آٰشْفَقْتُمُۥٓ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "hamzatayn-kalima" && a.counts === 6)).toBe(true);
    }
  });
  it("uses tashīl when stopping on aʾanta", () => {
    const stop = annotate("ءَآنتَ", { ...opts, mode: "stop" }).find((a) => a.rule === "hamzatayn-kalima")!;
    expect(stop.wajh).toEqual({ selected: "tashil", options: ["tashil"] });
    const connected = annotate("ءَآنتَ", { ...opts, mode: "continue" }).find((a) => a.rule === "hamzatayn-kalima")!;
    expect(connected.wajh?.selected).toBe("ibdal");
    const both = annotate("ءَآنتَ", { ...opts, mode: "both" }).filter((a) => a.rule === "hamzatayn-kalima");
    expect(both).toHaveLength(1); // one span, with each reading in its own context
    expect(both[0]!.contexts?.wasl.wajh).toEqual(connected.wajh);
    expect(both[0]!.contexts?.waqf.wajh).toEqual(stop.wajh);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes the ha-antum transmission in three verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[3, 65], [3, 119], [47, 39]] as const) {
      const ann = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.find((x) => x.citation.lines.includes(559))!;
      expect(ann.counts).toBe(6);
      expect(ann.wajh?.options).toEqual(["ibdal", "tashil"]);
    }
    expect(annotate("هَٰٓؤُلَآءِ", opts).some((a) => a.citation.lines.includes(559))).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes interrogative plus article hamzah", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[6, 144], [6, 145], [10, 59], [27, 61]] as const) {
      const ann = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.find((x) => x.citation.lines.includes(192))!;
      expect(ann.counts).toBe(6);
      expect(ann.wajh?.options).toEqual(["ibdal", "tashil"]);
    }
    expect(annotate("اَ۬للَّهُ", opts).some((a) => a.citation.lines.includes(192))).toBe(false); // ordinary article, no interrogation
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("distinguishes both alifs in the two interrogative āl-āna sites", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const ayah of [51, 91]) {
      const anns = annotateVerse(10, ayah, { riwayah: WARSH_AZRAQ, corpus }).annotations;
      const first = anns.find((a) => a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193))!;
      const second = anns.find((a) => a.rule === "madd-badal" && a.citation.lines.includes(193))!;
      expect(first.wajh).toEqual({ selected: "ibdal-2", options: ["ibdal-2", "ibdal-4", "ibdal-6", "tashil"] });
      expect(second.counts).toBe(2);
      expect(second.wajh?.options).toEqual(["qasr-only: 2 ḥarakāt"]);
    }
    expect(annotate("اَ۬لَانْهَٰرُ", opts).some((a) => a.citation.lines.includes(193))).toBe(false); // not interrogative āl-āna
    const riwayah = { ...WARSH_AZRAQ, alanBadal: "three-lengths" as const, maddBadal: 6 as const, alanIbdalLength: 6 as const };
    expect(annotate("ءَالَٰنَ", { riwayah }).find((a) => a.rule === "madd-badal")?.counts).toBe(6);
  });
});

describe("interrogative hamzah followed by kasrah", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("recognizes the written a-idhā and a-ilāhun contexts without hints", () => {
    for (const text of ["أَ۟ذَا كُنَّا", "أَ۟لَٰهٞ مَّعَ", "اَ۟لَٰهٞ مَّعَ"]) {
      const a = annotate(text, opts).find((x) => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(195))!;
      expect(a.wajh).toEqual({ selected: "tashil", options: ["tashil"] });
      expect(annotate(text.replace(/۟/gu, ""), opts).some((x) => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(195))).toBe(true);
    }
    expect(annotate("إِلَٰهٞ مَّعَ", opts).some((x) => x.rule === "hamzatayn-kalima")).toBe(false); // One initial hamzah rather than the interrogative pair.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds three distinct a-ilāhun sites", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const a of [62, 63, 64]) {
      expect(annotateVerse(27, a, { ...opts, corpus }).annotations.some((x) => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(195))).toBe(true);
    }
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes the sourced interrogative a-inna contexts", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[12, 90], [37, 52], [79, 10]] as const) {
      expect(annotateVerse(s, a, { ...opts, corpus }).annotations.some((x) => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(195))).toBe(true);
    }
    expect(annotate("إِنَّكَ قَائِمٞ", opts).some((x) => x.rule === "hamzatayn-kalima")).toBe(false); // Declarative inna has only one hamzah.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("identifies the ḍammah and cross-verse interrogative forms", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[3, 15], [38, 7], [37, 16], [50, 3]] as const) {
      expect(annotateVerse(s, a, { ...opts, corpus }).annotations.some((x) => x.rule === "hamzatayn-kalima" && x.wajh?.selected === "tashil")).toBe(true);
    }
    expect(annotate("إِذَا كَانَ", opts).some((x) => x.rule === "hamzatayn-kalima")).toBe(false); // Ordinary idhā is not interrogative.
  });
});
