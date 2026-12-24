import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("Warsh ghunnah in doubled consonants", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("recognizes doubled nūn and mīm", () => {
    for (const text of ["إِنَّ", "ثُمَّ", "جَنَّٰتٞ"]) {
      expect(annotate(text, opts).some((a) => a.rule === "ghunnah-mushaddadah" && a.confidence === "certain")).toBe(true);
    }
  });
  it("does not treat an undoubled consonant as mushaddad", () => {
    expect(annotate("مِنَ", opts).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
  });
  it("suppresses the standalone rule when assimilation already describes it", () => {
    const result = annotate("مِن نِّعْمَةٖ", opts);
    expect(result.some((a) => a.rule === "idgham-bighunnah")).toBe(true);
    expect(result.some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
    expect(annotate("مِن نِّعْمَةٖ", { ...opts, stopAt: 0 }).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
  });
});
