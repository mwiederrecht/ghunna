import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const base = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("").replace(/ى/gu, "ي");
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}

it("checks verb-object plural mim before following mim or ba", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  expect(SELECTED_USUL.find(x => x.id === "munfasil")?.lines).toEqual([168, 169, 170]);
  expect(SELECTED_FARSH.find(x => x.id === "wala-yamurukum")?.lines).toEqual([564, 565]);
  const verbs = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-verb-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, followingPairs: Record<string, number[][]> = {}, other: Record<string, number[][]> = {}, resolvedOther: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], following: number[][] = [], unresolved: number[][] = [];
    for (const pair of verbs.otherDifferences[name]!) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
      const current = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      const next = word(corpora[index]!, s, a, w + 1), hNext = word(corpora[2]!, s, ha, hw + 1), initial = base(next)[0];
      // The following consonant and source identify the meeting. Printed
      // outcomes corroborate it and any unmatched marks remain in the ledger.
      if ((initial !== "م" && initial !== "ب") || base(next) !== base(hNext) || current.replace(/مُۥ/gu, "م") !== h || (initial === "م" && !/^مّ/u.test(hNext))) { unresolved.push(pair); continue; }
      complete.push(pair);
      if (initial === "م" && next === hNext.replace(/^مّ/u, "م")) {
        const rows = inventory.pairs[name]![String(s)] ?? [];
        if (rows.filter(r => r[0] === a && r[1] === w + 1 && r[2] === ha && r[3] === hw + 1).length === 1) following.push([s, a, w + 1, ha, hw + 1]);
      }
    }
    expect(complete.length + unresolved.length).toBe(verbs.otherDifferences[name]!.length);
    expect(unresolved).toEqual([[3, 79, 1, 80, 1, 2]]);
    const t = word(corpora[index]!, 3, 79, 1), h = word(corpora[2]!, 3, 80, 1);
    expect(t).toBe("يَأۡمُرُكُمُۥ"); expect(h).toBe("يَأۡمُرَكُمۡ");
    expect(t.replace("رُ", "رَ").replace(/مُۥ/gu, "مۡ")).toBe(h);
    expect(word(corpora[index]!, 3, 79, 2)).toBe("أَن"); expect(word(corpora[2]!, 3, 80, 2)).toBe("أَن");
    pairs[name] = complete; followingPairs[name] = following; other[name] = unresolved;
    resolvedOther[name] = unresolved;
    console.log(`${name}: ${complete.length} verb meetings, ${following.length} following words and ${unresolved.length} farsh overlap accounted`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_VERB_MEETINGS === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-verb-meeting-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers", "munfasil", "wala-yamurukum"], lines: [111, 112, 168, 169, 170, 274, 275, 276, 564, 565], comparisonSources: ["Ghayth al-Naf 1:54 at hum bi-muminin", "al-Budur, al-Baqara at min yatasim bi-llah"], pairs, followingPairs, otherDifferences: other, resolvedOther }) + "\n");
  }
}, 180000);
