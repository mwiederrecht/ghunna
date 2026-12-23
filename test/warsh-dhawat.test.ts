import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("Warsh dhawāt al-yāʾ subset", () => {
  it("recognizes common yāʾ-derived endings in both seat spellings", () => {
    const opts = { riwayah: WARSH_AZRAQ };
    for (const text of ["اُ۬لدُّنْي۪ا كَلِمَةٞ", "اَ۬لسَّلْو۪ىٰ قَالَ", "قَض۪ىٰ قَالَ", "بَل۪ىٰ قَالَ", "اَ۬لْمَوْت۪ىٰ قَالَ", "يَٰمُوس۪ىٰ قَالَ", "هَد۪يٰكُمْ", "مَأْو۪يٰهُمْ"]) {
      expect(annotate(text, opts).some((x) => x.rule === "dhawat-al-ya")).toBe(true);
    }
    expect(annotate("إِلَىٰ قَالَ", opts).some((x) => x.rule === "dhawat-al-ya")).toBe(false);
    expect(annotate("فَاتِيَٰهُ", opts).some((x) => x.rule === "dhawat-al-ya")).toBe(false); // dual suffix, not a stem-final alif
  });
  it("reports the selected wajh and only compatible alternatives", () => {
    const text = "مُوس۪ىٰ قَالَ";
    const base = annotate(text, { riwayah: WARSH_AZRAQ }).find((a) => a.rule === "dhawat-al-ya")!;
    expect(base.wajh).toEqual({ selected: "taqlil", options: ["fath", "taqlil"] });
    const strict = annotate(text, { riwayah: { ...WARSH_AZRAQ, stricterTahrirat: true } }).find((a) => a.rule === "dhawat-al-ya")!;
    expect(strict.wajh).toEqual({ selected: "taqlil", options: ["taqlil"] });
    const params = { ...WARSH_AZRAQ, maddBadal: 6 as const, dhawatAlYa: "taqlil" as const };
    const inclined = annotate(text, { riwayah: params }).find((a) => a.rule === "dhawat-al-ya")!;
    expect(inclined.wajh).toEqual({ selected: "taqlil", options: ["fath", "taqlil"] });
    expect(inclined.tahrirat).toContain("al-Wāfī");
  });
  it("uses fixed taqlīl for the covered verse-ending cases", () => {
    const a = annotate("مُوس۪ىٰ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 20, ayah: 8 } }).find((x) => x.rule === "taqlil" && x.citation.lines.includes(315))!;
    expect(a.wajh).toEqual({ selected: "taqlil", options: ["taqlil"] });
    expect(a.citation.lines).toContain(315);
    expect(annotate("مُوس۪ىٰ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "dhawat-al-ya")).toBe(false); // no verse context
  });
  it("does not generalize the small word list to a similar nonmember", () => {
    expect(annotate("إِلَىٰ قَالَ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "dhawat-al-ya")).toBe(false); // ilā is outside this class
  });
  it("recognizes further feminine patterns and suffixed yāʾ-derived stems", () => {
    for (const text of ["وَالْيَتَٰم۪ىٰ قَالَ", "ا۟نث۪ىٰ قَالَ", "هَو۪يٰهُ", "يَتَوَفّ۪يٰكُمْ", "إِحْد۪يٰهُمَا", "أَهْد۪ىٰ قَالَ", "لِلتَّقْو۪ىٰ قَالَ", "وَصّ۪يٰكُم", "خَطَٰيٰ۪كُمْ", "هُد۪ايَ", "فَأَحْي۪اكُمْ", "مَثْو۪ايَ", "عَص۪انِے"]) {
      expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "dhawat-al-ya")).toBe(true);
      expect(annotate(text.replace(/۪/gu, ""), { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "dhawat-al-ya")).toBe(true);
    }
    expect(annotate("نَجَوْا قَالَ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "dhawat-al-ya")).toBe(false); // waw-origin verb, without an inclined alif.
    expect(annotate("عَصَاهُ", { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "dhawat-al-ya")).toBe(false); // The staff is waw-origin, not the verb ʿaṣānī.
  });
  it("exposes both the inclination and the badal of naʾā", () => {
    for (const text of ["وَنَـ۪ٔا بِجَانِبِهِۦ", "نَـ۪ٔا قَالَ", "فَنَـ۪ٔا قَالَ"]) {
      const a = annotate(text, { riwayah: WARSH_AZRAQ });
      expect(a.some((x) => x.rule === "dhawat-al-ya" && x.citation.lines.includes(171))).toBe(true);
      expect(a.find((x) => x.rule === "madd-badal" && x.citation.lines.includes(171))?.counts).toBe(4);
      expect(annotate(text.replace(/۪/gu, ""), { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "dhawat-al-ya" && x.citation.lines.includes(171))).toBe(true);
    }
    expect(annotate("نَأْ قَالَ", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "madd-badal")).toBe(false); // No alif follows the hamzah.
  });
  it("restores inclination at a stop before a connecting article", () => {
    const text = "اَ۬لرُّءْيَا اَ۬لتِے";
    expect(annotate(text, { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "dhawat-al-ya")).toBe(false);
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some((x) => x.rule === "dhawat-al-ya")).toBe(true);
    const both = annotate("اَ۬لرُّءْيَا", { riwayah: WARSH_AZRAQ, verseRef: { surah: 17, ayah: 60 }, mode: "both", followingText: "اَ۬لتِے" });
    expect(both.find((x) => x.rule === "dhawat-al-ya")?.appliesIn).toBe("waqf");
    expect(annotate("وَرِءْياٗ", { riwayah: WARSH_AZRAQ, verseRef: { surah: 19, ayah: 74 } }).some((x) => x.rule === "dhawat-al-ya")).toBe(false); // The final alif is a tanwīn seat, not the alif of ruʾyā.
  });
});
