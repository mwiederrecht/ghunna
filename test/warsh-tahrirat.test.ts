import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { availableBadal, availableDhawat, availableLin, warshChoices } from "../src/riwayat/warsh/tahrirat.js";

describe("al-Azraq taḥrīrāt", () => {
  it("accepts exactly the six combinations of the supplied pairwise rules", () => {
    const valid = new Set(["2:fath:4", "4:taqlil:4", "6:fath:4", "6:fath:6", "6:taqlil:4", "6:taqlil:6"]);
    for (const badal of [2, 4, 6] as const) for (const dhawat of ["fath", "taqlil"] as const) for (const lin of [4, 6] as const) {
      const params = { ...WARSH_AZRAQ, maddBadal: badal, dhawatAlYa: dhawat, maddLinMahmuz: lin };
      if (valid.has(`${badal}:${dhawat}:${lin}`)) expect(() => warshChoices(params)).not.toThrow();
      else expect(() => warshChoices(params)).toThrow(/taḥrīrāt/);
    }
  });
  it("filters alternatives while holding the other choices fixed", () => {
    const c = warshChoices(WARSH_AZRAQ);
    expect(c).toEqual({ badal: 4, lin: 4, dhawat: "taqlil", sawat: "qasr" });
    expect(availableBadal(c)).toEqual([4, 6]);
    expect(availableLin(c)).toEqual([4]);
    expect(availableDhawat(c)).toEqual(["taqlil"]);
    const badal = annotate("ءَامَنَ", { riwayah: WARSH_AZRAQ }).find((a) => a.rule === "madd-badal")!;
    const lin = annotate("شَےْءٖ", { riwayah: WARSH_AZRAQ }).find((a) => a.rule === "madd-lin-mahmuz")!;
    expect(badal.wajh).toEqual({ selected: "4 ḥarakāt", options: ["4 ḥarakāt", "6 ḥarakāt"] });
    expect(lin.wajh).toEqual({ selected: "4 ḥarakāt", options: ["4 ḥarakāt"] });
    expect(badal.tahrirat).toContain("al-Rawḍ al-Naḍīr");
  });
  it("enforces the sawʾāt restriction even when the current text has no sawʾāt", () => {
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 2, dhawatAlYa: "fath", sawatLin: "tawassut" } })).toThrow(/sawʾāt/);
    const c = warshChoices({ ...WARSH_AZRAQ, maddBadal: 4, dhawatAlYa: "taqlil", sawatLin: "tawassut" });
    expect(availableBadal(c)).toEqual([4]);
  });
  it("rejects lengths that are not transmitted for al-Azraq's fixed-length madd", () => {
    for (const key of ["maddMuttasil", "maddMunfasil", "maddLazim"] as const) {
      expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, [key]: 4 } })).toThrow(/six counts/);
    }
  });
  it("applies the same three-way constraints in either order", () => {
    const triples = [
      [2, "fath", 4], [4, "taqlil", 4], [6, "fath", 4],
      [6, "fath", 6], [6, "taqlil", 4], [6, "taqlil", 6],
    ] as const;
    for (const [badal, dhawat, lin] of triples) {
      const riwayah = { ...WARSH_AZRAQ, maddBadal: badal, dhawatAlYa: dhawat, maddLinMahmuz: lin };
      for (const text of ["ءَامَنَ مُوس۪ىٰ شَےْءٖ", "شَےْءٖ مُوس۪ىٰ ءَامَنَ"]) {
        const annotations = annotate(text, { riwayah });
        expect(annotations.find((a) => a.rule === "madd-badal")!.counts).toBe(badal);
        expect(annotations.find((a) => a.rule === "madd-lin-mahmuz")!.counts).toBe(lin);
        expect(annotations.find((a) => a.rule === "dhawat-al-ya")!.wajh!.selected).toBe(dhawat);
      }
    }
  });
});
