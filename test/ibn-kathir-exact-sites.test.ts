import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { REVIEWED_EXACT_LEXICAL_SITES, remainingExactHafs } from "../src/riwayat/ibn-kathir/reviewed-exact-sites.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function getWord(rows: readonly Verse[], surah: number, ayah: number, index: number) {
  const verse = rows.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah)!;
  return verse.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[index];
}

it("anchors readings that a letter-skeleton match alone would hide", () => {
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const buyut = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-sites.json", "utf8")) as { entry: string; lines: number[]; pairs: Record<string, number[][]> };
  const mim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-hamza-sites.json", "utf8")) as { entries: string[]; pairs: Record<string, number[][]> };
  expect(buyut.entry).toBe("buyut");
  expect(buyut.lines).toEqual([503]);
  expect(mim.entries).toEqual(["mim-jam-moving", "munfasil"]);
  const expected = [
    ["يُخَٰدِعُونَ", "يَخۡدَعُونَ"], ["يُكَذِّبُونَ", "يَكۡذِبُونَ"],
    ["تَظَّٰهَرُونَ", "تَظَٰهَرُونَ"], ["لِّـجَبۡرِيلَ", "لِّـجِبۡرِيلَ"],
    ["وَجَبۡرِيلَ", "وَجِبۡرِيلَ"], ["نَنسَـٔۡهَا", "نُنسِهَا"],
    ["يَغۡشَىٰكُمُ", "يُغَشِّيكُمُ"], ["ٱلنُّعَاسُ", "ٱلنُّعَاسَ"],
    ["تَظَّٰهَرَا", "تَظَٰهَرَا"], ["وَجَبۡرِيلُ", "وَجِبۡرِيلُ"],
  ] as const;
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Verse[]);
  for (const [i, site] of REVIEWED_EXACT_LEXICAL_SITES.entries()) {
    expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
    for (const rows of corpora.slice(0, 2)) expect(getWord(rows, site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(expected[i]![0]);
    expect(getWord(corpora[2]!, site.surah, site.hafs.ayah, site.hafs.word)).toBe(expected[i]![1]);
  }
  for (const name of ["bazzi-hafs", "qunbul-hafs"]) {
    const rows = inventory.pairs[name]!;
    const before = Object.values(rows).flat().length;
    expect(buyut.pairs[name]).toHaveLength(37);
    expect(mim.pairs[name]).toHaveLength(97);
    expect(Object.values(remainingExactHafs(rows, [...buyut.pairs[name]!, ...mim.pairs[name]!])).flat())
      .toHaveLength(before - REVIEWED_EXACT_LEXICAL_SITES.length - 37 - 97);
    expect(() => remainingExactHafs({})).toThrow();
  }
});
