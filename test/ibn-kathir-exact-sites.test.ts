import { readFileSync, writeFileSync } from "node:fs";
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
  type Partitioned = { pairs: Record<string, number[][]>; fullyExplained: Record<string, number[][]>; otherDifferences: Record<string, number[][]> };
  const buyut = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-sites.json", "utf8")) as Partitioned & { entry: string; lines: number[] };
  const mim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-hamza-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const mimMoving = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-moving-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const mimExtra = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-extra-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const buyutMim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-mim-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const munfasil = JSON.parse(readFileSync("src/riwayat/ibn-kathir/munfasil-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const ha = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-hamza-sites.json", "utf8")) as { entries: string[]; pairs: Record<string, number[][]> };
  const haMoving = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-moving-sites.json", "utf8")) as Partitioned & { entries: string[] };
  const sirat = JSON.parse(readFileSync("src/riwayat/ibn-kathir/sirat-sites.json", "utf8")) as { entry: string; lines: number[]; pairs: number[][] };
  expect(buyut.entry).toBe("buyut");
  expect(buyut.lines).toEqual([503]);
  expect(mim.entries).toEqual(["mim-jam-moving", "munfasil"]);
  expect(mimMoving.entries).toEqual(["mim-jam-moving"]);
  expect(mimExtra.entries).toEqual(["mim-jam-moving"]);
  expect(munfasil.entries).toEqual(["munfasil"]);
  expect(ha.entries).toEqual(["ha-kinaya-before-moving", "munfasil"]);
  expect(haMoving.entries).toEqual(["ha-kinaya-before-moving"]);
  expect(sirat.entry).toBe("sirat");
  expect(sirat.lines).toEqual([108, 109]);
  expect(sirat.pairs).toHaveLength(45);
  const expected = [
    ["يُخَٰدِعُونَ", "يَخۡدَعُونَ"], ["يُكَذِّبُونَ", "يَكۡذِبُونَ"],
    ["تَظَّٰهَرُونَ", "تَظَٰهَرُونَ"], ["لِّـجَبۡرِيلَ", "لِّـجِبۡرِيلَ"],
    ["وَجَبۡرِيلَ", "وَجِبۡرِيلَ"], ["نَنسَـٔۡهَا", "نُنسِهَا"],
    ["يَغۡشَىٰكُمُ", "يُغَشِّيكُمُ"], ["ٱلنُّعَاسُ", "ٱلنُّعَاسَ"],
    ["ٱمۡرَأَتُكَۖ", "ٱمۡرَأَتَكَۖ"],
    ["تَظَّٰهَرَا", "تَظَٰهَرَا"], ["وَجَبۡرِيلُ", "وَجِبۡرِيلُ"],
  ] as const;
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Verse[]);
  for (const [i, site] of REVIEWED_EXACT_LEXICAL_SITES.entries()) {
    expect(SELECTED_FARSH.find(x => x.id === site.entry)?.lines).toEqual(site.lines);
    for (const rows of corpora.slice(0, 2)) expect(getWord(rows, site.surah, site.qunbul.ayah, site.qunbul.word)).toBe(expected[i]![0]);
    expect(getWord(corpora[2]!, site.surah, site.hafs.ayah, site.hafs.word)).toBe(expected[i]![1]);
  }
  const residual: Record<string, Record<string, number[][]>> = {};
  for (const name of ["bazzi-hafs", "qunbul-hafs"]) {
    const rows = inventory.pairs[name]!;
    const before = Object.values(rows).flat().length;
    expect(buyut.pairs[name]).toHaveLength(37);
    expect(mim.pairs[name]).toHaveLength(97);
    expect(mimMoving.pairs[name]).toHaveLength(183);
    expect(mimExtra.fullyExplained[name]).toHaveLength(669);
    expect(buyutMim.pairs[name]).toHaveLength(9);
    expect(munfasil.pairs[name]).toHaveLength(462);
    expect(ha.pairs[name]).toHaveLength(52);
    expect(haMoving.pairs[name]).toHaveLength(114);
    const siratPairs = name === "qunbul-hafs" ? sirat.pairs : [];
    for (const partition of [buyut, mim, mimMoving, mimExtra, munfasil, haMoving]) {
      expect(partition.fullyExplained[name]!.length + partition.otherDifferences[name]!.length).toBe(partition.pairs[name]!.length);
    }
    const complete = [...buyut.fullyExplained[name]!, ...buyutMim.pairs[name]!, ...mim.fullyExplained[name]!, ...mimMoving.fullyExplained[name]!, ...mimExtra.fullyExplained[name]!, ...munfasil.fullyExplained[name]!, ...ha.pairs[name]!, ...haMoving.fullyExplained[name]!, ...siratPairs];
    residual[name] = remainingExactHafs(rows, complete);
    expect(Object.values(residual[name]!).flat())
      .toHaveLength(before - REVIEWED_EXACT_LEXICAL_SITES.length - complete.length);
    expect(() => remainingExactHafs({})).toThrow();
  }
  if (process.env.IBN_KATHIR_WRITE_EXACT_REMAINDER === "1") {
    writeFileSync("src/riwayat/ibn-kathir/remaining-exact-hafs.json", JSON.stringify({
      status: "Conservative word references: all exact-skeleton print inequalities except the source-linked pairs checked as fully explained by the exact-sites and corpus tests. Printed outcomes alone never select readings.",
      fields: ["targetAyah", "targetWord", "hafsAyah", "hafsWord", "equalAfterSelectedSignRemoval"], pairs: residual,
    }) + "\n");
  }
});
