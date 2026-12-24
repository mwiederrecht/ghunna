import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { existsSync, readFileSync } from "node:fs";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("Warsh alif before kasrah-rāʾ", () => {
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes al-Tawrāh in three verses", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[3, 2], [5, 45], [7, 157]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "taqlil" && x.citation.lines.includes(546))).toBe(true);
    }
    expect(annotate("تَوْبَةٗ", { riwayah: WARSH_AZRAQ }).some((x) => x.citation.lines.includes(546))).toBe(false);
  });
  it("derives the fixed inclination of a final alif after rāʾ", () => {
    expect(annotate("تَتْر۪ا", { riwayah: WARSH_AZRAQ }).find((a) => a.rule === "taqlil" && a.citation.lines.includes(338))?.confidence).toBe("certain");
    expect(annotate("تَتْرَا", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "taqlil" && a.citation.lines.includes(338))).toBe(true); // The outcome hint is not read.
    for (const text of ["ذِكْر۪ىٰ", "نَصَٰر۪ىٰ", "أُخْر۪ىٰ", "ذِكْر۪يٰهَا", "اَ۪فْتَر۪يٰهُ", "مُجْر۪يٰهَا"]) {
      for (const value of [text, text.replace("۪", "")]) {
        const a = annotate(value, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "taqlil" && x.citation.lines.includes(314))!;
        expect(a.wajh).toEqual({ selected: "taqlil", options: ["taqlil"] });
      }
    }
    expect(annotate("قَرَأَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "taqlil" && x.citation.lines.includes(314))).toBe(false); // no final alif
    expect(annotate("تَجْرِيَٰنِ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "taqlil" && x.citation.lines.includes(314))).toBe(false); // dual suffix, not the stem-final alif
    for (const text of ["أَدْر۪يٰكَ", "نَر۪يٰكُمْ", "تَر۪يٰنِے"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "taqlil" && x.citation.lines.includes(314))).toBe(true);
    }
  });
  it("shows both sourced readings of arākahum without an unverified badal restriction", () => {
    const text = "اَر۪يٰكَهُمْ";
    const riwayah = { ...WARSH_AZRAQ, maddBadal: 6 as const, arakahum: "fath" as const };
    expect(annotate(text, { riwayah }).find((x) => x.rule === "fath-ra")?.wajh).toEqual({ selected: "fath", options: ["fath", "taqlil"] });
    expect(annotate(text, { riwayah }).find((x) => x.rule === "fath-ra")?.confidence).toBe("certain");
    expect(annotate(text, { riwayah: { ...WARSH_AZRAQ, arakahum: "fath" } }).find((x) => x.rule === "fath-ra")?.wajh?.options).toEqual(["fath", "taqlil"]);
    expect(annotate(text, { riwayah: { ...WARSH_AZRAQ, arakahum: "fath", stricterTahrirat: true } }).find((x) => x.rule === "fath-ra")?.wajh?.options).toEqual(["fath", "taqlil"]);
  });
  it("derives taqlīl in final, suffixed, and kāfirīn forms", () => {
    for (const text of ["اُ۬لنّ۪ارِ", "أَبْصٰ۪رِهِمْ", "اِ۬لْكٰ۪فِرِينَ", "دِيٰ۪رِنَا", "أَسْف۪ارِنَا"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "taqlil")!;
      expect(a.confidence).toBe("certain");
      expect(annotate(text, { riwayah: WARSH_AZRAQ, mode: "stop" }).some((x) => x.rule === "taqlil")).toBe(true);
      expect(annotate(text.replace(/۪/gu, ""), { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "taqlil")).toBe(true);
    }
  });
  it("does not mistake root consonants for possessive suffixes", () => {
    for (const text of ["كَٰرِهُونَ", "كَٰرِهِينَ", "تَارِكُۢ", "بِتَارِكِے", "وَشَارِكْهُمْ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "taqlil" && a.citation.lines.includes(321))).toBe(false);
    }
  });
  it("exposes both readings in al-jār and jabbārīn", () => {
    for (const text of ["وَالْج۪ارِ", "جَبّ۪ارِينَ"]) {
      const base = annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "taqlil")!;
      expect(base.wajh).toEqual({ selected: "taqlil", options: ["taqlil", "fath"] });
      const open = annotate(text, { riwayah: { ...WARSH_AZRAQ, jarJabbar: "fath" } }).find((x) => x.rule === "fath-ra")!;
      expect(open.wajh!.selected).toBe("fath");
      expect(open.confidence).toBe("certain");
      expect(open.citation.lines).toContain(325);
    }
  });
  it("excludes hamzah separation and an originally nonfinal rāʾ", () => {
    expect(annotate("طَآئِرٍ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "taqlil")).toBe(false);
    expect(annotate("تُمَارِ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "taqlil")).toBe(false);
  });
});
