import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { COMMON_HAFS_SPANS } from "../src/riwayat/ibn-kathir/span-alignment.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}
const neighbors = [
  { entry: "wa-nukaffiru-ankum", lines: [537], target: "وَنُكَفِّرُ", hafs: "وَيُكَفِّرُ" },
  { entry: "in-yufa-tuadhdhab-taifatun", lines: [730, 731], target: "تُعَذَّبۡ", hafs: "نُعَذِّبۡ" },
  { entry: "judhadhan-yuhsinakum", lines: [890], target: "لِيُحۡصِنَكُمُۥ", hafs: "لِتُحۡصِنَكُم" },
  { entry: "nimatan-bahru-khalaqahu", lines: [962, 963], target: "نِعۡمَةٗ", hafs: "نِعَمَهُۥ" },
  { entry: "naqulu-turjaun-lanubawwianna", lines: [955, 956], target: "وَنَقُولُ", hafs: "وَيَقُولُ" },
  { entry: "wa-an-yazhar-ghafir", lines: [1010, 1011], target: "وَأَن", hafs: "أَوۡ", hafsFollowing: "أَن" },
] as const;

it("accounts for pronoun links whose next words have sourced farsh differences", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  const source = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-extra-sites.json", "utf8")) as { unresolvedNeighbors: Record<string, number[][]> };
  const nouns = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-noun-sites.json", "utf8")) as { unresolvedNeighbors: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const sites = [...source.unresolvedNeighbors[name]!, ...nouns.unresolvedNeighbors[name]!];
    expect(sites).toHaveLength(neighbors.length);
    for (const [i, pair] of sites.entries()) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number], n = neighbors[i]!;
      expect(SELECTED_FARSH.find(x => x.id === n.entry)?.lines).toEqual(n.lines);
      const current = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      expect(current.replace(/مُۥ/gu, "مۡ")).toBe(h);
      expect(word(corpora[index]!, s, a, w + 1)).toBe(n.target);
      expect(word(corpora[2]!, s, ha, hw + 1)).toBe(n.hafs);
      if ("hafsFollowing" in n) {
        expect(word(corpora[2]!, s, ha, hw + 2)).toBe(n.hafsFollowing);
        expect(COMMON_HAFS_SPANS.find(x => x.entry === n.entry)?.source).toHaveLength(2);
      }
    }
    pairs[name] = sites;
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_NEIGHBOR_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-neighbor-sites.json", JSON.stringify({ entry: "mim-jam-moving", lines: [111], neighborEntries: neighbors.map(x => ({ entry: x.entry, lines: x.lines })), pairs }) + "\n");
  }
}, 180000);
