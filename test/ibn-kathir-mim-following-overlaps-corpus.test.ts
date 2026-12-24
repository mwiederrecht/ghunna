import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const base = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
function word(rows: Verse[], s: number, a: number, w: number) {
  const v = rows.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}
it("checks additional readings on the following word of a mim meeting", () => {
  expect(SELECTED_USUL.find(x => x.id === "ha-kinaya-before-moving")?.lines).toEqual([158, 159]);
  expect(SELECTED_USUL.find(x => x.id === "munfasil")?.lines).toEqual([168, 169, 170]);
  expect(SELECTED_FARSH.find(x => x.id === "yusayyirukum-mataun")?.lines).toEqual([746]);
  const pending = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-following-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const existing = JSON.parse(readFileSync("src/riwayat/ibn-kathir/pronoun-merge-sites.json", "utf8")) as { pairs: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {}, already: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], reused: number[][] = [];
    const linked = new Set(existing.pairs[name]!.map(x => x.slice(0, 5).join(":")));
    for (const pair of pending.otherDifferences[name]!) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
      if (linked.has(pair.slice(0, 5).join(":"))) { reused.push(pair); continue; }
      const t = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      expect(h).toMatch(/^مّ/u);
      const hWithoutInitialMerger = h.replace(/^مّ/u, "م");
      if (base(t) === "منه") {
        expect(t.replace(/[ۦۥ]/gu, "")).toBe(hWithoutInitialMerger);
      } else if (/^(?:معيشت|مرجع)(?:هم|كم)$/u.test(base(t))) {
        expect(t.replace(/مُۥ/gu, "مۡ")).toBe(hWithoutInitialMerger);
      } else if (s === 10 && a === 23 && w === 15) {
        expect(t.replace("عُ", "عَ")).toBe(hWithoutInitialMerger);
      } else if (s === 14 && a === 24 && w === 27) {
        expect(base(t)).toBe("ما");
        expect(t.normalize("NFD")).toBe(hWithoutInitialMerger.normalize("NFD").replace(/ٓ/gu, ""));
      } else throw new Error(`Unclassified following-word overlap ${s}:${a}:${w}`);
      complete.push(pair);
    }
    expect(complete).toHaveLength(12); expect(reused).toHaveLength(2);
    pairs[name] = complete; already[name] = reused;
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_FOLLOWING_OVERLAPS === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-following-overlap-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers", "ha-kinaya-before-moving", "munfasil", "yusayyirukum-mataun"], lines: [111, 112, 158, 159, 168, 169, 170, 274, 275, 276, 746], pairs, alreadyAccounted: already }) + "\n");
  }
}, 180000);
