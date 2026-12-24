import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}
it("accounts separately for the next word at sourced plural-mim meetings", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  const meetings = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-meeting-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/unreviewed-exact-hafs.json", "utf8")) as { pairs: Record<string, Record<string, number[][]>> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, other: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], unresolved: number[][] = [];
    for (const [s, a, w, ha, hw] of meetings.pairs[name]!) {
      const t = word(corpora[index]!, s!, a!, w! + 1), h = word(corpora[2]!, s!, ha!, hw! + 1);
      const pair = [s!, a!, w! + 1, ha!, hw! + 1];
      const rows = inventory.pairs[name]![String(s)] ?? [];
      const exact = rows.filter(r => r[0] === a && r[1] === w! + 1 && r[2] === ha && r[3] === hw! + 1);
      if (exact.length === 1 && /^مّ/u.test(h) && t === h.replace(/^مّ/u, "م")) complete.push(pair);
      else unresolved.push(pair);
    }
    expect(complete.length + unresolved.length).toBe(meetings.pairs[name]!.length);
    pairs[name] = complete; other[name] = unresolved;
    console.log(`${name}: ${complete.length} following-word differences accounted; ${unresolved.length} need independent review`);
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_FOLLOWING_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-following-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers"], lines: [111, 112, 274, 275, 276], pairs, otherDifferences: other }) + "\n");
  }
}, 180000);
