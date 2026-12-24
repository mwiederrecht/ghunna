import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const base = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("").replace(/ى/gu, "ي");
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}

it("accounts for plural mim followed by a distinct word beginning with mim", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  const source = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-extra-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const nouns = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-noun-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, other: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], unresolved: number[][] = [];
    const sourceRows = [...source.otherDifferences[name]!, ...nouns.otherDifferences[name]!];
    for (const pair of sourceRows) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
      const current = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      const next = word(corpora[index]!, s, a, w + 1), hNext = word(corpora[2]!, s, ha, hw + 1);
      // Initial written mim identifies the consonant. Printed shadda is only
      // checked after the transmitted readings have been selected.
      if (!base(next).startsWith("م") || base(next) !== base(hNext)) { unresolved.push(pair); continue; }
      if (current.replace(/مُۥ/gu, "م") !== h || !/^مّ/u.test(hNext)) { unresolved.push(pair); continue; }
      complete.push(pair);
    }
    expect(complete.length + unresolved.length).toBe(sourceRows.length);
    expect(complete.length).toBeGreaterThan(0);
    pairs[name] = complete; other[name] = unresolved;
    console.log(`${name}: ${complete.length} additional mim meetings accounted; ${unresolved.length} other pairs remain`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_MEETING_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-meeting-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers"], lines: [111, 112, 274, 275, 276], pairs, otherDifferences: other }) + "\n");
  }
}, 180000);
