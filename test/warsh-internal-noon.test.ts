import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

describe("nūn sākinah within a word", () => {
  const opts = { riwayah: WARSH_AZRAQ };
  it("derives iqlāb, ikhfāʾ, and throat iẓhār without the small mīm hint", () => {
    for (const [text, rule] of [["أَنۢبِئْهُمْ", "iqlab"], ["أَنزَلَ", "ikhfa-haqiqi"], ["أَنْعَمْتَ", "izhar-halqi"]]) {
      const a = annotate(text!, opts).find((x) => x.rule === rule)!;
      expect(a.confidence).toBe("certain");
      expect(annotate(text!.replace(/ۢ/gu, ""), opts).some((x) => x.rule === rule)).toBe(true);
    }
  });
  it("keeps the same-word yāʾ exception clear", () => {
    expect(annotate("بُنْيَانٌ", opts).some((a) => a.rule === "izhar-mutlaq")).toBe(true);
    expect(annotate("بَنَىٰ", opts).some((a) => a.rule === "izhar-mutlaq")).toBe(false); // nūn is vowelled
  });
});
