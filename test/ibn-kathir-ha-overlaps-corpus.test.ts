import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { BAZZI_DOUBLED_TA, BEFORE_DOUBLED_TA } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const base = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}

it("checks ha links overlapping a preceding mim merger or Bazzi doubled ta", () => {
  expect(SELECTED_USUL.find(x => x.id === "ha-kinaya-before-moving")?.lines).toEqual([158, 159]);
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  expect(BAZZI_DOUBLED_TA.find(x => x.surah === 80)?.lines).toEqual([533]);
  expect(BEFORE_DOUBLED_TA.longVowel.selected).toBe("retain-and-lengthen-to-6");
  const source = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-extra-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const prior = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-following-overlap-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, following: Record<string, number[][]> = {}, already: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], followingWords: number[][] = [], reused: number[][] = [];
    const linked = new Set(prior.pairs[name]!.map(x => x.slice(0, 5).join(":")));
    for (const pair of source.otherDifferences[name]!) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
      const t = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      if (s === 80 && a === 10 && w === 1 && name === "bazzi-hafs") {
        const tNext = word(corpora[index]!, s, a, w + 1), hNext = word(corpora[2]!, s, ha, hw + 1);
        expect(t).toBe("عَنۡهُۥٓ"); expect(t.replace(/[ۦۥ]ٓ/u, "")).toBe(h);
        expect(tNext).toMatch(/^تّ/u); expect(tNext.replace(/^تّ/u, "ت")).toBe(hNext);
        const matches = (inventory.pairs[name]![String(s)] ?? []).filter(r => r[0] === a && r[1] === w + 1 && r[2] === ha && r[3] === hw + 1);
        expect(matches).toHaveLength(1);
        complete.push(pair); followingWords.push([s, a, w + 1, ha, hw + 1]);
        continue;
      }
      const previous = word(corpora[index]!, s, a, w - 1), hPrevious = word(corpora[2]!, s, ha, hw - 1);
      // The preceding plural ending and the following minhu identify the
      // junction independently of the small waw and merger mark.
      expect(base(previous)).toMatch(/(?:كم|هم|تم)$/u); expect(base(previous)).toBe(base(hPrevious));
      expect(base(t)).toBe("منه"); expect(previous).toContain("مُۥ"); expect(h).toMatch(/^مّ/u);
      expect(t.replace(/[ۦۥ]/gu, "")).toBe(h.replace(/^مّ/u, "م"));
      (linked.has(pair.slice(0, 5).join(":")) ? reused : complete).push(pair);
    }
    expect(complete).toHaveLength(name === "bazzi-hafs" ? 4 : 3);
    expect(followingWords).toHaveLength(name === "bazzi-hafs" ? 1 : 0);
    expect(reused).toHaveLength(6);
    pairs[name] = complete; following[name] = followingWords; already[name] = reused;
  }
  if (process.env.IBN_KATHIR_WRITE_HA_OVERLAPS === "1") {
    writeFileSync("src/riwayat/ibn-kathir/ha-overlap-sites.json", JSON.stringify({ entries: ["ha-kinaya-before-moving", "mim-jam-moving", "agreed-small-mergers", "bazzi-doubled-ta"], lines: [111, 112, 158, 159, 274, 275, 276, 533], pairs, followingPairs: following, alreadyAccounted: already }) + "\n");
  }
}, 180000);
