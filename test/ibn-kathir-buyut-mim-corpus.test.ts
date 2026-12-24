import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function base(s: string) { return [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("").replace(/ى/gu, "ي"); }
function word(corpus: Verse[], surah: number, ayah: number, index: number) {
  const v = corpus.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[index]!;
}
function initialMoving(s: string) { return /^[بتثجحخدذرزسشصضطظعغفقكلمنهويأإءؤئ]/u.test(s.normalize("NFC")); }

it("checks overlapping buyut and plural-mim readings without removing other differences", () => {
  expect(SELECTED_FARSH.find(x => x.id === "buyut")?.lines).toEqual([503]);
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  const inventory = JSON.parse(readFileSync("src/riwayat/ibn-kathir/buyut-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]);
  const output: Record<string, number[][]> = {}, further: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const complete: number[][] = [], other: number[][] = [];
    for (const pair of inventory.otherDifferences[name]!) {
      const [s, ta, tw, ha, hw] = pair as [number, number, number, number, number];
      const t = word(corpora[index]!, s, ta, tw), h = word(corpora[2]!, s, ha, hw);
      const next = word(corpora[index]!, s, ta, tw + 1), hNext = word(corpora[2]!, s, ha, hw + 1);
      // The noun and suffix identify plural mim; initial letters identify a
      // following moving consonant. The small waw is only test evidence.
      expect(base(t)).toMatch(/بيوت(?:كم|هم)$/u);
      expect(initialMoving(next)).toBe(true);
      expect(initialMoving(hNext)).toBe(true);
      expect(base(next).replace(/ـ/gu, "")).toBe(base(hNext).replace(/ـ/gu, ""));
      expect(t).toContain("بِيُوت"); expect(t).toContain("مُۥ"); expect(h).toContain("بُيُوت");
      const derived = t.replace("بِيُوت", "بُيُوت").replace(/مُۥٓ?/gu, "مۡ");
      (derived === h ? complete : other).push(pair);
    }
    expect(complete.length + other.length).toBe(inventory.otherDifferences[name]!.length);
    output[name] = complete; further[name] = other;
    console.log(`${name}: ${complete.length} jointly accounted; ${other.length} retain additional differences`);
  }
  if (process.env.IBN_KATHIR_WRITE_BUYUT_MIM_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/buyut-mim-sites.json", JSON.stringify({ entries: ["buyut", "mim-jam-moving"], lines: [503, 111], pairs: output, otherDifferences: further }) + "\n");
  }
}, 180000);
