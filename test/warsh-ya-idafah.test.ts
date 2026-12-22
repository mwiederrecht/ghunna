import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("first-person yāʾ before the definite article", () => {
  it("shows the selected continuation and stop forms", () => {
    const text = "عَهْدِيَ اَ۬لظَّٰلِمِينَ";
    expect(annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "ya-idafah")?.wajh?.selected).toBe("fath");
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).find((x) => x.rule === "ya-idafah")?.wajh?.selected).toBe("sukun");
    const both = annotate("عَهْدِيَ", { riwayah: WARSH_AZRAQ, mode: "both", followingText: "اَ۬لظَّٰلِمِينَ" });
    const pair = both.filter((x) => x.rule === "ya-idafah");
    expect(pair).toHaveLength(1);
    expect([pair[0]?.contexts?.wasl.wajh?.selected, pair[0]?.contexts?.waqf.wajh?.selected]).toEqual(["fath", "sukun"]);
    expect(annotate("يَهْدِے اَ۬لْقَوْمَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah")).toBe(false); // Root yāʾ is not a first-person suffix.
  });
  it("derives clear first-person yāʾ forms before the three qaṭʿ vowels", () => {
    for (const [text, line] of [["إِنِّيَ أَعْلَمُ", 390], ["إِنِّيَ إِلَيْهِ", 400], ["إِنِّيَ أُرِيدُ", 405], ["لَعَلِّيَ أَرْجِعُ", 398]] as const) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "ya-idafah")!;
      expect(a.wajh?.selected).toBe("fath");
      expect(a.citation.lines).toContain(line);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).find((x) => x.rule === "ya-idafah")?.wajh?.selected).toBe("sukun");
    }
    expect(annotate("اَ۬لنَّبِيُّ أَمِينٞ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah")).toBe(false); // Root yāʾ is not possessive.
  });
  it("opens the four transmitted suffixes before non-article hamzat al-waṣl", () => {
    for (const text of ["لِنَفْسِيَ اَ۪ذْهَبَ", "ذِكْرِيَ اَ۪ذْهَبَا", "قَوْمِيَ اَ۪تَّخَذُواْ", "بَعْدِيَ اَ۪سْمُهُۥ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "ya-idafah");
      expect(a?.wajh?.selected).toBe("fath");
      expect(a?.citation.lines).toEqual([411, 412]);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).find((x) => x.rule === "ya-idafah")?.wajh?.selected).toBe("sukun");
    }
    expect(annotate("أَخِيَ اَ۪شْدُدْ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah")).toBe(false); // This is not one of Nāfiʿ's opened forms.
  });
  it("recognizes the named forms before other consonants", () => {
    for (const [text, line] of [["وَجْهِيَ لِلَّهِ", 414], ["بَيْتِيَ لِلطَّائِفِينَ", 414], ["وَلِيَ دِينِ", 415], ["وَلِيَ فِيهَا", 419]] as const) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "ya-idafah");
      expect(a?.wajh?.selected).toBe("fath");
      expect(a?.citation.lines).toContain(line);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).find((x) => x.rule === "ya-idafah")?.wajh?.selected).toBe("sukun");
    }
    expect(annotate("بَيْتِيَ نُورٞ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah")).toBe(false); // Not a transmitted site in this chapter.
  });
  it("recognizes sourced first-person lexical forms before qaṭʿ", () => {
    for (const text of ["رَبِّيَ أَعْلَمُ", "عَصَايَ أَتَوَكَّؤُاْ", "شِقَاقِيَ أَن", "عَذَابِيَ أُصِيبُ"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah" && x.wajh?.selected === "fath")).toBe(true);
      expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).find((x) => x.rule === "ya-idafah")?.wajh?.selected).toBe("sukun");
    }
    expect(annotate("وَأَوْحَىٰٓ إِلَيْكَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah")).toBe(false); // Root alif, not a first-person suffix.
    expect(annotate("بِمُصْرِخِيَّ إِنِّي", { riwayah: WARSH_AZRAQ }).find((x) => x.rule === "ya-idafah")?.citation.lines).toContain(798);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes sourced examples from three sūrahs", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[2, 123], [7, 146], [39, 50]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "ya-idafah" && x.citation.lines.includes(407))).toBe(true);
    }
  });
});
