import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

const opts = { riwayah: WARSH_AZRAQ };
describe("independent comparison regressions", () => {
  it("transfers the initial qaṭʿ vowel after tanwīn or an originally sākin final consonant", () => {
    for (const text of ["عَذَابٌ اَلِيمُۢ", "وَمَتَٰعٌ اِلَىٰ", "اُ۟سْكُنَ اَنتَ", "وَإِذَ اَخَذْنَا"]) {
      expect(annotate(text, opts).some((a) => a.rule === "naql" && a.confidence === "certain")).toBe(true);
      expect(annotate(text, { ...opts, stopAt: 0 }).some((a) => a.rule === "naql")).toBe(false);
    }
    expect(annotate("قَالَ اَخَذْنَا", opts).some((a) => a.rule === "naql")).toBe(false); // The final lām is originally moving.
  });
  it("identifies sourced original sākin hamzah written alif after fatḥah", () => {
    for (const text of ["فَاتُواْ", "يَاتِيَنَّكُم", "أَتَامُرُونَ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ibdal-hamzah" && a.citation.lines.includes(214))).toBe(true);
      expect(annotate(text, { ...opts, mode: "stop" }).some((a) => a.rule === "ibdal-hamzah" && a.citation.lines.includes(214))).toBe(true);
    }
    expect(annotate("قَالَ", opts).some((a) => a.rule === "ibdal-hamzah")).toBe(false); // The alif comes from wāw, not a hamzah.
  });
  it("marks fixed-sukūn madd only on the ibdāl wajh", () => {
    for (const text of ["ءَآنذَرْتَهُمُۥٓ", "ءَآسْلَمْتُمْ", "ءَآقْرَرْتُمْ", "هَآنتُمْ", "أَرَٰٓيْتَ", "آَٰلذَّكَرَيْنِ"]) {
      // The doubled dhāl of al-dhakarayn makes its madd muthaqqal; the others precede a plain sukūn.
      const kind = text.includes("ذَّ") || text.includes("\u0630\u0651") ? "madd-lazim-kalimi-muthaqqal" : "madd-lazim-kalimi-mukhaffaf";
      expect(annotate(text, opts).some((a) => a.rule === kind && a.counts === 6)).toBe(true);
      const riwayah = { ...WARSH_AZRAQ, doubleHamzaFath: "tashil" as const, haantum: "tashil" as const, araayta: "tashil" as const, interrogativeWasl: "tashil" as const };
      expect(annotate(text, { riwayah }).some((a) => a.rule === kind)).toBe(false);
    }
  });
  it("leaves the divine-name lām to the jalālah rule", () => {
    for (const text of ["قَالَ اَ۬للَّهُ", "بِاللَّهِ", "وَاللَّهُ"]) {
      expect(annotate(text, { ...opts, startFresh: true }).some((a) => a.rule === "idgham-mithlayn")).toBe(false);
      expect(annotate(text, { ...opts, startFresh: true }).some((a) => a.rule.startsWith("lam-jalalah-"))).toBe(true);
    }
    expect(annotate("اِ۪ضْرِب بِّعَصَاكَ", opts).some((a) => a.rule === "idgham-mithlayn")).toBe(true);
  });
  it("does not treat the moving mīm in yatāmā as sākin", () => {
    for (const text of ["وَالْيَتَٰم۪ىٰ", "اِ۬لَاعْم۪ىٰ", "يُحْم۪ىٰ", "بِسِيمٰ۪هُمْ"]) {
      for (const form of [text, text.replace(/۪/gu, "")])
        expect(annotate(form, opts).some((a) => a.rule === "izhar-shafawi")).toBe(false);
    }
    expect(annotate("أَمْسَىٰ", opts).some((a) => a.rule === "izhar-shafawi")).toBe(true); // This mīm is actually sākin.
  });
  it("distinguishes hamzah-conditioned līn from the stop-only rule", () => {
    expect(annotate("شَےْءٖ", opts).some((a) => a.rule === "madd-lin-mahmuz")).toBe(true);
    expect(annotate("شَےْءٖ", opts).some((a) => a.rule === "madd-lin")).toBe(false);
    expect(annotate("خَوْفٍ", { ...opts, mode: "stop" }).some((a) => a.rule === "madd-lin")).toBe(true);
  });
  it("explains the pronounced starting vowel at a fresh start", () => {
    for (const [text, vowel] of [["اِ۬لْحَمْدُ", "fatḥah"], ["اُ۟نظُرْ", "ḍammah"], ["اِ۪ضْرِبْ", "kasrah"]]) {
      expect(annotate(text!, { ...opts, startFresh: true }).some((a) => a.rule === "hamzat-wasl" && a.derivation.includes(vowel!))).toBe(true);
    }
  });
});
