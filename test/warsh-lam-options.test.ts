import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("optional Warsh lām weights", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("marks a directly preceded open lām heavy in ordinary forms", () => {
    for (const text of ["ظَلَمَ", "اَصْلَحَ", "طَلَعَ"]) {
      for (const mode of ["continue", "stop"] as const) {
        expect(annotate(text, { ...opts, mode }).some((a) => a.rule === "lam-taghliz" && a.confidence === "certain" && a.citation.lines.includes(359))).toBe(true);
      }
    }
    expect(annotate("ظُلْمٖ", opts).some((a) => a.rule === "lam-taghliz")).toBe(false); // The lām is sākin and the preceding ẓāʾ is ḍamm.
  });
  it("recognizes the cases with an intervening alif", () => {
    for (const text of ["اَفَطَالَ", "فِصَالاً", "يَّصَّٰلَحَا"]) {
      const a = annotate(text, opts).find((x) => x.citation.lines.includes(361))!;
      expect(a.rule).toBe("lam-taghliz");
      expect(a.wajh).toEqual({ selected: "taghliz", options: ["taghliz", "tarqiq"] });
      expect(annotate(text, { riwayah: { ...WARSH_AZRAQ, lamAlifSeparated: "tarqiq" } }).some((x) => x.rule === "lam-tarqiq")).toBe(true);
    }
    expect(annotate("فِصَٰلُهُۥ", opts).some((x) => x.citation.lines.includes(361))).toBe(false); // lām is ḍamm, not open
  });
  it("makes the stop choice explicit while retaining the connected reading", () => {
    for (const text of ["يُوصَلَ", "بَطَلَ", "ظَلَّ"]) {
      const stopped = annotate(text, { mode: "stop", riwayah: { ...WARSH_AZRAQ, lamStop: "tarqiq" } });
      expect(stopped.some((x) => x.rule === "lam-tarqiq" && x.wajh?.options.length === 2)).toBe(true);
      const connected = annotate(text, opts);
      expect(connected.some((x) => x.rule === "lam-taghliz")).toBe(true);
    }
    const both = annotate("بَطَلَ", { mode: "both", riwayah: { ...WARSH_AZRAQ, lamStop: "tarqiq" } });
    expect(both.find((x) => x.rule === "lam-tarqiq")?.appliesIn).toBe("waqf");
    expect(both.find((x) => x.rule === "lam-taghliz")?.appliesIn).toBe("wasl");
  });
  it("names both transmitted weights when the current badal filters one choice", () => {
    const annotations = annotate("يَصْلَيٰهَا كَلِمَةٞ", { ...opts, verseRef: { surah: 17, ayah: 18 } });
    const lam = annotations.find(a => a.rule === "lam-tarqiq" && a.citation.lines.includes(362));
    expect(lam?.wajh?.options).toEqual(["tarqiq"]);
    expect(lam?.derivation).toContain("heavy lām");
    expect(lam?.derivation).toContain("light lām");
    expect(lam?.derivation).toContain("Both readings are transmitted");
  });
  it("pairs lām weight with the selected yāʾ-derived alif and forces light lām at a head verse", () => {
    const fatḥ = { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 as const, dhawatAlYa: "fath" as const }, verseRef: { surah: 17, ayah: 18 } };
    const taqlīl = { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 as const, dhawatAlYa: "taqlil" as const }, verseRef: { surah: 17, ayah: 18 } };
    for (const text of ["يَصْلَيٰهَا كَلِمَةٞ", "تَصْلَىٰ نَاراً", "وَيُصَلَّىٰ سَعِيراً"]) {
      expect(annotate(text, fatḥ).some((a) => a.rule === "lam-taghliz" && a.citation.lines.includes(362))).toBe(true);
      expect(annotate(text, taqlīl).some((a) => a.rule === "lam-tarqiq" && a.citation.lines.includes(362))).toBe(true);
    }
    const head = annotate("فَصَلّ۪ىٰ", { ...fatḥ, verseRef: { surah: 87, ayah: 15 } });
    expect(head.some((a) => a.rule === "lam-tarqiq" && a.wajh?.options.length === 1)).toBe(true);
    expect(head.some((a) => a.rule === "lam-taghliz")).toBe(false);
    expect(annotate("مُصَلّىٗ", { ...fatḥ, mode: "continue" }).some((a) => a.citation.lines.includes(362))).toBe(false); // tanwīn alif surfaces only at stop
    expect(annotate("مُصَلّىٗ", { ...fatḥ, mode: "stop" }).some((a) => a.rule === "lam-taghliz")).toBe(true);
  });
});
