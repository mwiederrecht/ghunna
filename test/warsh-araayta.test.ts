import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("interrogative araʾayta", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("derives the two transmitted treatments from the lexical form", () => {
    for (const text of ["أَرَٰٓيْتَ", "أَفَرَٰٓيْتُم", "اَرَٰٓيْتَكُم"]) {
      const a = annotate(text, opts).find((x) => x.rule === "hamzatayn-kalima" && x.citation.lines.includes(638))!;
      expect(a.wajh).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
      expect(a.counts).toBe(6);
    }
    expect(annotate("رَأَيْتَ", opts).some((a) => a.citation.lines.includes(638))).toBe(false); // no interrogative hamzah
  });
  it("reports the stop alternatives and al-Dānī's required līn length", () => {
    const text = "أَرَٰٓيْتَ";
    const usual = annotate(text, { ...opts, mode: "stop" }).find((x) => x.citation.lines.includes(638))!;
    expect(usual.wajh).toEqual({ selected: "tashil", options: ["tashil", "ibdal-dani"] });
    const dani = annotate(text, { mode: "stop", riwayah: { ...WARSH_AZRAQ, araaytaStop: "ibdal-dani" } });
    expect(dani.some((a) => a.rule === "hamzatayn-kalima" && a.wajh?.selected === "ibdal-dani")).toBe(true);
    expect(dani.some((a) => a.rule === "madd-lin" && a.counts === 4)).toBe(true);
    const both = annotate(text, { ...opts, mode: "both" }).filter((a) => a.citation.lines.includes(638));
    expect(both).toHaveLength(1);
    expect([both[0]?.contexts?.wasl.wajh?.selected,both[0]?.contexts?.waqf.wajh?.selected]).toEqual(["ibdal","tashil"]);
  });
});
