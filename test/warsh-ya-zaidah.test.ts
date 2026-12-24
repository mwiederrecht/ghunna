import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

const annotations = (text: string, options = {}) => annotate(text, { riwayah: WARSH_AZRAQ, ...options }).filter((a) => a.rule === "ya-zaidah");
describe("the transmitted additional yāʾs", () => {
  it("retains sourced forms in continuation and omits them at a stop", () => {
    for (const [text, line] of [["إِذَا يَسْرِۦ", 423], ["كَانَ نَكِيرِۦ", 438], ["كَذَٰلِكَ كُنَّا نَبْغِۦ", 424], ["دَعْوَةَ اَ۬لدَّاعِۦٓ إِذَا", 436]] as const) {
      const continued = annotations(text);
      expect(continued).toHaveLength(1);
      expect(continued[0]!.citation.lines).toContain(line);
      expect(continued[0]!.wajh?.selected).toBe("ithbat");
      const index = text === "دَعْوَةَ اَ۬لدَّاعِۦٓ إِذَا" ? 1 : text === "كَذَٰلِكَ كُنَّا نَبْغِۦ" ? 2 : 1;
      expect(annotations(text, { stopAt: index })[0]!.wajh?.selected).toBe("hadhf");
    }
    expect(annotations("بِهِۦ اَ۬لْحَقُّ")).toHaveLength(0); // Pronominal hāʾ ṣilah, not an additional yāʾ.
    expect(annotations("اِ۬لذِے يَسْرِے")).toHaveLength(0); // An ordinary written root yāʾ, outside the transmitted sites.
  });
  it("separates continuation and stop in both mode", () => {
    const a = annotations("إِذَا يَسْرِۦ", { mode: "both" });
    expect(a).toHaveLength(1);
    expect([a[0]?.contexts?.wasl.wajh?.selected, a[0]?.contexts?.waqf.wajh?.selected]).toEqual(["ithbat", "hadhf"]);
  });
  it("lengthens the retained yāʾ according to the following letter", () => {
    const regular = "أَن تُعَلِّمَنِۦ مِمَّا";
    expect(annotate(regular, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "madd-tabii" && a.counts === 2)).toBe(true);
    expect(annotate(regular, { riwayah: WARSH_AZRAQ, stopAt: 1 }).some((a) => a.rule === "madd-tabii")).toBe(false);
    const beforeHamza = "لَئِنَ اَخَّرْتَنِۦٓ إِلَىٰ";
    expect(annotate(beforeHamza, { riwayah: WARSH_AZRAQ }).some((a) => a.rule === "madd-munfasil" && a.counts === 6)).toBe(true);
  });
});
