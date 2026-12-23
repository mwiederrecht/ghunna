import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { availableBadal, availableDhawat, availableLin, warshChoices } from "../src/riwayat/warsh/tahrirat.js";

describe("al-Azraq taḥrīrāt", () => {
  it("accepts the independent readings by default and applies the supplied six-way table only on request", () => {
    const valid = new Set(["2:fath:4", "4:taqlil:4", "6:fath:4", "6:fath:6", "6:taqlil:4", "6:taqlil:6"]);
    for (const badal of [2, 4, 6] as const) for (const dhawat of ["fath", "taqlil"] as const) for (const lin of [4, 6] as const) {
      const params = { ...WARSH_AZRAQ, maddBadal: badal, dhawatAlYa: dhawat, maddLinMahmuz: lin };
      expect(() => warshChoices(params)).not.toThrow();
      if (valid.has(`${badal}:${dhawat}:${lin}`)) expect(() => warshChoices({ ...params, stricterTahrirat: true })).not.toThrow();
      else expect(() => warshChoices({ ...params, stricterTahrirat: true })).toThrow(/stricter practice/);
    }
  });
  it("filters alternatives while holding the other choices fixed", () => {
    const c = warshChoices(WARSH_AZRAQ);
    expect(c).toEqual({ badal: 4, lin: 4, dhawat: "taqlil", sawat: "qasr", stricter: false });
    expect(availableBadal(c)).toEqual([2, 4, 6]);
    expect(availableLin(c)).toEqual([4, 6]);
    expect(availableDhawat(c)).toEqual(["fath", "taqlil"]);
    const strict = warshChoices({ ...WARSH_AZRAQ, stricterTahrirat: true });
    expect(availableBadal(strict)).toEqual([4, 6]);
    expect(availableLin(strict)).toEqual([4]);
    expect(availableDhawat(strict)).toEqual(["taqlil"]);
    const badal = annotate("ءَامَنَ", { riwayah: WARSH_AZRAQ }).find((a) => a.rule === "madd-badal")!;
    const lin = annotate("شَےْءٖ", { riwayah: WARSH_AZRAQ }).find((a) => a.rule === "madd-lin-mahmuz")!;
    expect(badal.wajh).toEqual({ selected: "4 ḥarakāt", options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] });
    expect(lin.wajh).toEqual({ selected: "4 ḥarakāt", options: ["4 ḥarakāt", "6 ḥarakāt"] });
    expect(badal.tahrirat).toContain("al-Wāfī");
  });
  it("rejects an invalid stricter-practice setting", () => {
    expect(() => warshChoices({ ...WARSH_AZRAQ, stricterTahrirat: "yes" as never })).toThrow(/stricterTahrirat/);
  });
  it("enforces the sawʾāt restriction even when the current text has no sawʾāt", () => {
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, maddBadal: 2, dhawatAlYa: "fath", sawatLin: "tawassut" } })).toThrow(/sawʾāt/);
    const c = warshChoices({ ...WARSH_AZRAQ, maddBadal: 4, dhawatAlYa: "taqlil", sawatLin: "tawassut" });
    expect(availableBadal(c)).toEqual([4]);
  });
  it("applies the selected reading to each of two ordinary badals in one verse", () => {
    // Al-Wāfī c114 names āmana and ātā as examples and gives 2/4/6.
    // This checks the single global selection, not a claimed source prohibition
    // on choosing different lengths in one verse.
    for (const maddBadal of [2, 4, 6] as const) {
      const readings = annotate("ءَامَنَ ءَاتَى رَجُلٞ", { riwayah: { ...WARSH_AZRAQ, maddBadal } })
        .filter(a => a.rule === "madd-badal" && a.citation.lines.includes(171));
      expect(readings).toHaveLength(2);
      expect(readings.map(a => a.counts)).toEqual([maddBadal, maddBadal]);
      for (const reading of readings) expect(reading.wajh?.options).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
    }
  });
  it("rejects lengths that are not transmitted for al-Azraq's fixed-length madd", () => {
    for (const key of ["maddMuttasil", "maddMunfasil", "maddLazim"] as const) {
      expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, [key]: 4 } })).toThrow(/six counts/);
    }
  });
  it("applies the supplied stricter table in either order, without inventing an order refinement", () => {
    const triples = [
      [2, "fath", 4], [4, "taqlil", 4], [6, "fath", 4],
      [6, "fath", 6], [6, "taqlil", 4], [6, "taqlil", 6],
    ] as const;
    for (const [badal, dhawat, lin] of triples) {
      const riwayah = { ...WARSH_AZRAQ, maddBadal: badal, dhawatAlYa: dhawat, maddLinMahmuz: lin, stricterTahrirat: true };
      for (const text of ["ءَامَنَ مُوس۪ىٰ شَےْءٖ", "شَےْءٖ مُوس۪ىٰ ءَامَنَ"]) {
        const annotations = annotate(text, { riwayah });
        expect(annotations.find((a) => a.rule === "madd-badal")!.counts).toBe(badal);
        expect(annotations.find((a) => a.rule === "madd-lin-mahmuz")!.counts).toBe(lin);
        expect(annotations.find((a) => a.rule === "dhawat-al-ya")!.wajh!.selected).toBe(dhawat);
      }
    }
  });
});
