import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("al-Azraq rāʾ after kasrah or sākin yāʾ", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("lightens the rāʾ after a connected kasrah, sākin yāʾ, or non-blocking sākin", () => {
    for (const text of ["قِرَدَةً", "ذِرَاعَيْهِ", "خَيْرٞ", "إِخْرَاجٞ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ra-tarqiq")).toBe(true);
      expect(annotate(text, { ...opts, mode: "stop" }).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    }
    expect(annotate("قَرَدَةً", opts).some((a) => a.rule === "ra-tarqiq")).toBe(false); // fatḥ before rāʾ
    expect(annotate("بِرَشِيدٍ", opts).some((a) => a.rule === "ra-tarqiq")).toBe(false); // preposition is a separate word in pronunciation
  });
  it("retains heavy rāʾ in foreign names and the blocking-letter cases", () => {
    for (const text of ["إِبْرَٰهِيمَ", "عِمْرَٰنَ", "مِصْرَ", "صِرَٰطَ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ra-tafkhim")).toBe(true);
      expect(annotate(text, opts).some((a) => a.rule === "ra-tarqiq")).toBe(false);
    }
  });
  it("exposes the six-word and ḥayrān alternatives", () => {
    for (const text of ["ذِكْراٗ", "سِتْراٗ", "حِجْراٗ", "حَيْرَانَ"]) {
      const a = annotate(text, opts).find((x) => x.rule === "ra-tafkhim")!;
      expect(a.wajh?.options).toEqual(["tafkhim", "tarqiq"]);
    }
    const selected = { ...WARSH_AZRAQ, raTanwinFath: "tarqiq" as const, raHayran: "tarqiq" as const };
    for (const text of ["ذِكْراٗ", "سِتْراٗ", "حِجْراٗ", "حَيْرَانَ"]) {
      expect(annotate(text, { riwayah: selected }).some((a) => a.rule === "ra-tarqiq" && a.wajh?.selected === "tarqiq")).toBe(true);
    }
  });
  it("shows the two stop weights of Miṣr", () => {
    const a = annotate("مِصْرَ", { mode: "both", riwayah: { ...WARSH_AZRAQ, raMisrStop: "tarqiq" } });
    expect(a.find((x) => x.rule === "ra-tafkhim")?.appliesIn).toBe("wasl");
    expect(a.find((x) => x.rule === "ra-tarqiq")?.appliesIn).toBe("waqf");
    expect(a.find((x) => x.rule === "ra-tarqiq")?.wajh?.options).toEqual(["tafkhim", "tarqiq"]);
  });
  it("also recognizes ordinary kasrah rāʾ and the first rāʾ of bi-shararin", () => {
    for (const text of ["رِجَالٞ", "رِسَٰلَةٞ", "رِضْوَٰنٞ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ra-tarqiq" && a.citation.lines.includes(355))).toBe(true);
    }
    expect(annotate("بِشَرَرٖ", opts).some((a) => a.rule === "ra-tarqiq" && a.citation.lines.includes(347))).toBe(true);
    expect(annotate("نَهَرِ", { ...opts, mode: "stop" }).some((a) => a.rule === "ra-tarqiq" && a.citation.lines.includes(355))).toBe(false); // its stop weight needs a separate decision
  });
  it("keeps both rāʾs of bi-shararin light at a stop", () => {
    // Al-Wāfī c192 on 347 explicitly gives both rāʾs tarqīq in waṣl and waqf.
    for (const mode of ["continue", "stop"] as const) {
      const readings = annotate("بِشَرَرٖ", { ...opts, mode }).filter(a => a.rule === "ra-tarqiq");
      expect(readings).toHaveLength(2);
      expect(annotate("بِشَرَرٖ", { ...opts, mode }).some(a => a.rule === "ra-tafkhim")).toBe(false);
      if (mode === "stop") expect(readings.some(a => a.citation.lines.includes(347) && a.waqfDependent)).toBe(true);
    }
  });
  it("derives the shared heavy and sākin rāʾ cases", () => {
    for (const text of ["رَسُولٞ", "رُزِقُواْ", "قَرَدَةٗ", "قِرْطَاسٖ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ra-tafkhim")).toBe(true);
    }
    for (const text of ["فِرْعَوْنَ", "شِرْعَةٗ", "مِرْيَةٖ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ra-tarqiq")).toBe(true);
    }
    expect(annotate("اِرْجِعُواْ", opts).some((a) => a.rule === "ra-tarqiq")).toBe(false); // The connecting hamzah's kasrah is not original.
    expect(annotate("فِرْقٖ", opts).find((a) => a.rule === "ra-tarqiq")?.wajh?.options).toEqual(["tarqiq", "tafkhim"]);
    for (const text of ["ذِكْر۪ىٰ", "أُخْر۪ىٰ", "اِ۪فْتَر۪ىٰ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ra-tarqiq" && a.citation.lines.includes(314))).toBe(true);
    }
  });
  it("recomputes a final rāʾ at the stop", () => {
    const a = annotate("نَهَرِ", { ...opts, mode: "both" });
    expect(a.find((x) => x.rule === "ra-tarqiq")?.appliesIn).toBe("wasl");
    expect(a.find((x) => x.rule === "ra-tafkhim")?.appliesIn).toBe("waqf");
    for (const text of ["قَدِيرٞ", "خَيْرٞ", "اُ۬لنّ۪ارِ"]) {
      expect(annotate(text, { ...opts, mode: "stop" }).some((x) => x.rule === "ra-tarqiq")).toBe(true);
    }
    expect(annotate("قَصْرٖ", { ...opts, mode: "stop" }).some((x) => x.rule === "ra-tafkhim")).toBe(true);
    const qitr = annotate("قِطْرِ", { ...opts, mode: "stop" }).find((x) => x.rule === "ra-tarqiq")!;
    expect(qitr.wajh?.options).toEqual(["tarqiq", "tafkhim"]);
    expect(annotate("قِطْرِ", { riwayah: { ...WARSH_AZRAQ, raQitrStop: "tafkhim" }, mode: "stop" }).some((x) => x.rule === "ra-tafkhim")).toBe(true);
  });
});
