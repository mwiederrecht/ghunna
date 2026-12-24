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

it("accounts for linked plural mim where Hafs has sakin mim before ba", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_FARSH.find(x => x.id === "buyut")?.lines).toEqual([503]);
  const meetings = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-meeting-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const buyut = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-mim-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, other: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], unresolved: number[][] = [];
    for (const [kind, sites] of [["pronoun", meetings.otherDifferences[name]!], ["buyut", buyut.otherDifferences[name]!]] as const) {
      for (const pair of sites) {
        const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
        const current = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
        const next = word(corpora[index]!, s, a, w + 1), hNext = word(corpora[2]!, s, ha, hw + 1);
        // Select the following ba from letters, then compare the printed
        // witness. Ghayth reports both ikhfa and izhar for an intrinsic sakin
        // mim before ba; the print marks one performance, not a new choice.
        if (!base(next).startsWith("ب") || base(next) !== base(hNext)) { unresolved.push(pair); continue; }
        const noun = kind === "buyut" ? current.replace("بِيُوت", "بُيُوت") : current;
        if (noun.replace(/مُۥ/gu, "م") !== h) { unresolved.push(pair); continue; }
        complete.push(pair);
      }
    }
    expect(complete.length + unresolved.length).toBe(meetings.otherDifferences[name]!.length + buyut.otherDifferences[name]!.length);
    expect(complete.length).toBeGreaterThan(0);
    pairs[name] = complete; other[name] = unresolved;
    console.log(`${name}: ${complete.length} before-ba pairs accounted; ${unresolved.length} remain`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_BA_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-ba-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "buyut"], lines: [111, 112, 503], comparisonSources: ["al-Wafi on 112", "Ghayth al-Naf 1:54 at hum bi-muminin (ikhfa and izhar)", "al-Budur, al-Baqara at min yatasim bi-llah (ikhfa)"], pairs, otherDifferences: other }) + "\n");
  }
}, 180000);
