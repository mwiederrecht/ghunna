import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("maḥyāya possessive yāʾ", () => {
  it("exposes the two readings and the six-count fixed-sukūn madd", () => {
    const a = annotate("وَمَحْي۪آےْ", { riwayah: WARSH_AZRAQ });
    expect(a.find((x) => x.rule === "ya-idafah")?.wajh).toEqual({ selected: "sukun", options: ["sukun", "fath"] });
    expect(a.find((x) => x.rule === "madd-lazim-kalimi-mukhaffaf")?.counts).toBe(6);
    expect(annotate("حَيَاتِے", { riwayah: WARSH_AZRAQ }).some((x) => x.rule === "ya-idafah")).toBe(false); // different word
  });
  it("uses ordinary length when open, and ʿāriḍ at a stop", () => {
    const riwayah = { ...WARSH_AZRAQ, mahyaya: "fath" as const, maddArid: 4 as const };
    const a = annotate("وَمَحْي۪آےْ", { riwayah, mode: "both" });
    expect(a.find((x) => x.rule === "madd-tabii")?.counts).toBe(2);
    expect(a.find((x) => x.rule === "madd-arid-lissukun")?.counts).toBe(4);
  });
});
