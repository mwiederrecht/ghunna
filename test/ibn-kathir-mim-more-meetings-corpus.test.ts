import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const base = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("").replace(/ى/gu, "ي");
function tokens(row: Verse) { return row.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD"))); }
function find(rows: Verse[], s: number, a: number, w: number) {
  const i = rows.findIndex(x => (x.sura_no ?? x.sora) === s && x.aya_no === a), v = rows[i]!;
  return { print: tokens(v)[w]!, index: i };
}
function following(rows: Verse[], s: number, a: number, w: number) {
  const current = find(rows, s, a, w), v = rows[current.index]!, t = tokens(v);
  if (w + 1 < t.length) return { print: t[w + 1]!, ayah: a, word: w + 1 };
  const next = rows[current.index + 1]!;
  if ((next.sura_no ?? next.sora) !== s) throw new Error("Following word crosses surah");
  return { print: tokens(next)[0]!, ayah: next.aya_no, word: 0 };
}

it("checks further plural suffixes before following mim or ba", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  const source = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-more-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, followingPairs: Record<string, number[][]> = {}, other: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], subsequent: number[][] = [], unresolved: number[][] = [];
    for (const pair of source.otherDifferences[name]!) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
      const t = find(corpora[index]!, s, a, w).print, h = find(corpora[2]!, s, ha, hw).print;
      const next = following(corpora[index]!, s, a, w), hNext = following(corpora[2]!, s, ha, hw), initial = base(next.print)[0];
      if ((initial !== "م" && initial !== "ب") || base(next.print) !== base(hNext.print) || t.replace(/مُۥ/gu, "م") !== h || (initial === "م" && !/^مّ/u.test(hNext.print))) { unresolved.push(pair); continue; }
      complete.push(pair);
      if (initial === "م" && next.print === hNext.print.replace(/^مّ/u, "م")) {
        const rows = inventory.pairs[name]![String(s)] ?? [];
        if (rows.filter(r => r[0] === next.ayah && r[1] === next.word && r[2] === hNext.ayah && r[3] === hNext.word).length === 1) subsequent.push([s, next.ayah, next.word, hNext.ayah, hNext.word]);
      }
    }
    expect(complete.length + unresolved.length).toBe(source.otherDifferences[name]!.length);
    pairs[name] = complete; followingPairs[name] = subsequent; other[name] = unresolved;
    console.log(`${name}: ${complete.length} meetings and ${subsequent.length} following words accounted; ${unresolved.length} overlaps remain`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_MORE_MEETINGS === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-more-meeting-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers"], lines: [111, 112, 274, 275, 276], comparisonSources: ["Ghayth al-Naf 1:54 at hum bi-muminin", "al-Budur, al-Baqara at min yatasim bi-llah"], pairs, followingPairs, otherDifferences: other }) + "\n");
  }
}, 180000);
