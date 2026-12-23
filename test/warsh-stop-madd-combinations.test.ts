import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("Warsh stop madd and the underlying cause", () => {
  it("retains the 4/6 hamzah-līn reading at a stop, regardless of the non-hamzah līn setting", () => {
    // Al-Wāfī c117: in shayʾ Warsh's connected hamzah cause persists at a stop.
    for (const maddLinMahmuz of [4, 6] as const) for (const maddLinStop of ["qasr", 4, 6] as const) {
      const a = annotate("شَےْءٖ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 6, maddLinMahmuz, maddLinStop }, mode: "stop" });
      expect(a.find(x => x.rule === "madd-lin-mahmuz")?.counts).toBe(maddLinMahmuz);
      expect(a.some(x => x.rule === "madd-lin")).toBe(false);
    }
  });
  it("offers 2/4/6 ʿāriḍ at a stop on the badal example maʾāb", () => {
    // Al-Wāfī c113 gives maʾāb as ʿāriḍ; c115 gives its three lengths.
    // A single vowel at the stop is governed by ʿāriḍ rather than adding
    // a second, independently chosen badal duration to the same vowel.
    for (const maddBadal of [2, 4, 6] as const) for (const maddArid of [2, 4, 6] as const) {
      const dhawatAlYa = maddBadal === 2 ? "fath" as const : "taqlil" as const;
      const a = annotate("مَـَٔابٍ", { riwayah: { ...WARSH_AZRAQ, maddBadal, dhawatAlYa, maddArid }, mode: "stop" });
      const arid = a.find(x => x.rule === "madd-arid-lissukun");
      expect(arid?.counts).toBe(maddArid);
      expect(arid?.wajh?.options).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
      expect(a.some(x => x.rule === "madd-badal")).toBe(false);
    }
  });
});
