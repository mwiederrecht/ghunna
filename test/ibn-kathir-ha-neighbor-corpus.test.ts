import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}
const neighbors = [
  { entry: "ilayhi-turjaun-tabghun", lines: [564, 565], target: "تُرۡجَعُونَ", hafs: "يُرۡجَعُونَ" },
  { entry: "tashtahi-yurjaun-qilahu", lines: [1027, 1028], target: "يُرۡجَعُونَ", hafs: "تُرۡجَعُونَ" },
] as const;
it("checks ha links whose next words have sourced farsh differences", () => {
  expect(SELECTED_USUL.find(x => x.id === "ha-kinaya-before-moving")?.lines).toEqual([158, 159]);
  const data = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-extra-sites.json", "utf8")) as { unresolvedNeighbors: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const sites = data.unresolvedNeighbors[name]!;
    expect(sites).toHaveLength(neighbors.length);
    for (const [i, pair] of sites.entries()) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number], n = neighbors[i]!;
      expect(SELECTED_FARSH.find(x => x.id === n.entry)?.lines).toEqual(n.lines);
      const current = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      expect(current.replace(/[ۦۥ]/gu, "")).toBe(h);
      expect(word(corpora[index]!, s, a, w + 1)).toBe(n.target);
      expect(word(corpora[2]!, s, ha, hw + 1)).toBe(n.hafs);
    }
    pairs[name] = sites;
  }
  if (process.env.IBN_KATHIR_WRITE_HA_NEIGHBOR_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/ha-neighbor-sites.json", JSON.stringify({ entry: "ha-kinaya-before-moving", lines: [158, 159], neighborEntries: neighbors.map(x => ({ entry: x.entry, lines: x.lines })), pairs }) + "\n");
  }
}, 180000);
