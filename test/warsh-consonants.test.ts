import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

describe("Warsh particle consonants", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("shows clear dhāl of idh and the stated lām forms", () => {
    for (const text of ["وَإِذْ تَمْشِے", "وَإِذْ زَيَّنَ", "إِذْ جَآءَ", "بَلْ سَوَّلَتْ", "هَلْ نُنَبِّئُكُم", "بَلْ تَأْتِيهِم"]) {
      expect(annotate(text, opts).some((a) => a.rule === "izhar-riwayah")).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "izhar-riwayah")).toBe(false);
    }
  });
  it("merges qad before ḍād/ẓāʾ and merges the lām of bal before rāʾ", () => {
    for (const text of ["قَد ضَّلُّواْ", "لَقَد ظَّلَمَكَ", "قَد تَّبَيَّنَ", "بَل رَّانَ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "idgham-riwayah")).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "idgham-riwayah")).toBe(false);
    }
    expect(annotate("قَدْ سَمِعَ", opts).some((a) => a.rule === "idgham-riwayah")).toBe(false); // sīn is clear for Warsh
  });
  it("pronounces feminine tāʾ clearly before its five clear letters", () => {
    for (const text of ["اَنۢبَتَتْ سَبْعَ", "كَذَّبَتْ ثَمُودُ", "حَصِرَتْ صُدُورُهُمْ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(267))).toBe(true);
    }
    expect(annotate("كَانَت ظَّالِمَةٗ", opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(267))).toBe(false);
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("recognizes the three feminine-tāʾ before ẓāʾ sites", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a] of [[6, 139], [6, 147], [21, 11]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.rule === "idgham-riwayah" && x.citation.lines.includes(267))).toBe(true);
    }
  });
});

describe("the specified internal dhāl/tāʾ and thāʾ/tāʾ families", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("merges dhāl into tāʾ in akhadhtum and ittakhadhtum", () => {
    for (const text of ["اَ۪تَّخَذتُّمُ", "وَأَخَذتُّمْ", "أَخَذتُّهَا"]) {
      for (const mode of ["continue", "stop"] as const) {
        expect(annotate(text, { ...opts, mode }).some((a) => a.rule === "idgham-riwayah" && a.citation.lines.includes(283) && a.confidence === "certain")).toBe(true);
      }
    }
    expect(annotate("فَأَخَذَتْهُمُ", opts).some((a) => a.rule === "idgham-riwayah" && a.citation.lines.includes(283))).toBe(false); // Dhāl is moving; the following tāʾ is feminine.
  });
  it("pronounces thāʾ clearly in the labithtu family", () => {
    for (const text of ["لَبِثْتَ", "لَبِثْتُمْ", "فَلَبِثْتَ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(282))).toBe(true);
    }
    expect(annotate("لَبِثَتْ", opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(282))).toBe(false); // A moving thāʾ is followed by feminine tāʾ.
  });
  it("pronounces dāl clearly in yurid thawāb and stops at the boundary", () => {
    const text = "يُرِدْ ثَوَابَ";
    expect(annotate(text, opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(282))).toBe(true);
    expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(282))).toBe(false);
    expect(annotate("يُرِدْ تَوْبَةٗ", opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(282))).toBe(false); // Not the specified next word.
  });
  it("pronounces yalhath dhālika and yuʿadhdhib man clearly", () => {
    for (const [text, line] of [["يَلْهَثْ ذَٰلِكَ", 284], ["وَيُعَذِّبْ مَن", 285]] as const) {
      expect(annotate(text, opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(line))).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(line))).toBe(false);
    }
    expect(annotate("وَيُعَذِّبُ مَن", opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(285))).toBe(false); // A moving bāʾ is not this junction.
  });
  it("pronounces the specified dhāl and thāʾ before tāʾ clearly", () => {
    for (const text of ["عُذْتُ", "فَنَبَذْتُهَا", "أُورِثْتُمُوهَا"]) {
      for (const mode of ["continue", "stop"] as const) {
        expect(annotate(text, { ...opts, mode }).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(279))).toBe(true);
      }
    }
    expect(annotate("أَخَذتُّمْ", opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(279))).toBe(false); // This family has dhāl–tāʾ idghām.
  });
  it("pronounces jussive bāʾ, lām and fāʾ clearly at the named junctions", () => {
    for (const [text, line] of [["يَغْلِبْ فَسَوْفَ", 277], ["تَعْجَبْ فَعَجَبٞ", 277], ["اِ۪ذْهَبْ فَمَن", 277], ["يَفْعَلْ ذَٰلِكَ", 278], ["نَخْسِفْ بِهِمُ", 278]] as const) {
      expect(annotate(text, opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(line))).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(line))).toBe(false);
    }
    expect(annotate("يَفْعَلُ ذَٰلِكَ", opts).some((a) => a.rule === "izhar-riwayah" && a.citation.lines.includes(278))).toBe(false); // Its lām is moving.
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds the cited families in the supplied corpus", () => {
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    for (const [s, a, line] of [[2, 50, 283], [3, 80, 283], [8, 69, 283], [2, 258, 282], [18, 19, 282], [20, 40, 282]] as const) {
      expect(annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus }).annotations.some((x) => x.citation.lines.includes(line))).toBe(true);
    }
    expect(annotateVerse(3, 145, { riwayah: WARSH_AZRAQ, corpus }).annotations.filter((x) => x.rule === "izhar-riwayah" && x.citation.lines.includes(282))).toHaveLength(2);
  });
});
