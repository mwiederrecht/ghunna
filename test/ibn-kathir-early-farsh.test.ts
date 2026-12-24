import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SAME_FATH_OMISSION_ATTRIBUTION } from "../src/riwayat/ibn-kathir/cross-hamzas.js";

type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };

it("witnesses the sourced full vowels and all three waadna forms in both prints", () => {
  const waadna = SELECTED_FARSH.find(x => x.id === "waadna-three")!;
  const fullVowels = SELECTED_FARSH.find(x => x.id === "bariikum-yamurukum")!;
  expect(waadna.lines).toEqual([453]);
  expect(fullVowels.lines).toEqual([454, 455]);
  expect(waadna.bazzi).toEqual(["alif-after-waw"]);
  expect(waadna.qunbul).toEqual(waadna.bazzi);
  expect(fullVowels.bazzi).toEqual(["hamza-full-kasra-ra-full-damma"]);
  expect(fullVowels.qunbul).toEqual(fullVowels.bazzi);
  expect(SELECTED_FARSH.find(x => x.id === "illa-an-yakhafa")?.lines).toEqual([511]);
  expect(SELECTED_FARSH.find(x => x.id === "wasiyyatun-li-azwajihim")?.lines).toEqual([514]);
  expect(SELECTED_FARSH.find(x => x.id === "an-tadilla")?.lines).toEqual([541]);
  expect(SELECTED_FARSH.find(x => x.id === "in-kanat-wahidatan")?.lines).toEqual([588]);
  expect(SELECTED_FARSH.find(x => x.id === "dual-demonstrative-nun")?.scope).toContain("fa-dhannika");
  expect(SELECTED_FARSH.find(x => x.id === "sahirin-araf-yunus")?.lines).toEqual([693]);
  expect(SELECTED_FARSH.find(x => x.id === "hal-min-khaliqin-ghayru")?.lines).toEqual([983]);
  const sites = [
    [35, 3, 9, "غَيۡرُ"],
    [2, 50, 1, "وَٰعَدۡنَا"], [7, 142, 0, "وَوَٰعَدۡنَا"], [20, 78, 6, "وَوَٰعَدۡنَٰكُمُۥ"],
    [2, 53, 12, "بَارِئِكُمُۥ"], [2, 53, 19, "بَارِئِكُمُۥ"], [2, 66, 6, "يَأۡمُرُكُمُۥ"],
    [2, 227, 17, "يَخَافَا"], [2, 238, 5, "وَصِيَّةٞ"], [2, 281, 65, "اَ۬ن"], [2, 281, 66, "تَضِلَّ"], [4, 11, 19, "وَٰحِدَةٗ"], [28, 32, 14, "فَذَٰٓنِّكَ"], [7, 111, 2, "سَٰحِرٍ"], [10, 79, 4, "سَٰحِرٍ"],
  ] as const;
  for (const path of ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const [surah, ayah, word, printed] of sites) {
      const verse = rows.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah)!;
      const words = verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")));
      expect(words[word]).toBe(printed);
    }
  }
  expect(SAME_FATH_OMISSION_ATTRIBUTION).toMatchObject({
    lines: [202, 203, 204, 205], preferred: "first-hamza-omitted", alternativeAnalysis: "second-hamza-omitted",
  });
});
