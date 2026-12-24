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
const readings = [
  { s: 6, a: 95, w: 23, entry: "taqattaa-baynukum", lines: [655, 656], from: "نُ", to: "نَ" },
  { s: 5, a: 7, w: 14, entry: "qasiyatan-arjulikum", lines: [615], from: "لِ", to: "لَ" },
  { s: 37, a: 126, w: 1, entry: "allahu-rabbukum-il-yasin", lines: [999, 1000], from: "بُّ", to: "بَّ" },
] as const;

it("checks the remaining plural-mim overlaps against the cited adjacent or lexical reading", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  expect(SELECTED_USUL.find(x => x.id === "nun-tanwin")?.lines).toEqual([286, 287, 288, 289, 290]);
  const source = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-ba-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]), pairs: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const sites = source.otherDifferences[name]!, reviewed: number[][] = [];
    for (const pair of sites) {
      const [s, a, w, ha, hw] = pair as [number, number, number, number, number];
      const t = word(corpora[index]!, s, a, w), h = word(corpora[2]!, s, ha, hw);
      const previous = word(corpora[index]!, s, a, w - 1), hPrevious = word(corpora[2]!, s, ha, hw - 1);
      const reading = readings.find(x => x.s === s && x.a === a && x.w === w);
      if (reading) {
        expect(SELECTED_FARSH.find(x => x.id === reading.entry)?.lines).toEqual(reading.lines);
        expect(t).toContain(reading.from);
        expect(t.replace(reading.from, reading.to).replace(/مُۥ/gu, "مۡ")).toBe(h);
      } else if (s === 21 && a === 66 && w === 12) {
        expect(SELECTED_FARSH.find(x => x.id === "uffa")?.lines).toEqual([816, 817, 818]);
        expect(previous).toBe("أُفَّ"); expect(hPrevious).toBe("أُفّٖ");
        expect(t.replace(/مُۥ/gu, "مۡ")).toBe(h.replace(/^لّ/u, "ل"));
      } else {
        // The previous word has a plural pronoun, and this word begins with
        // mim. Hafs merges the first sakin mim; Ibn Kathir links it instead.
        expect(base(previous)).toMatch(/(?:هم|كم)$/u);
        expect(base(previous)).toBe(base(hPrevious));
        expect(base(t)).toMatch(/^م/u);
        expect(previous).toContain("مُۥ"); expect(h).toMatch(/^مّ/u);
        expect(t.replace(/مُۥ/gu, "مۡ")).toBe(h.replace(/^مّ/u, "م"));
      }
      reviewed.push(pair);
    }
    expect(reviewed).toHaveLength(11);
    pairs[name] = reviewed;
  }
  if (process.env.IBN_KATHIR_WRITE_MIM_OVERLAP_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/mim-overlap-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers", "nun-tanwin", "uffa", ...readings.map(x => x.entry)], lines: [111, 112, 274, 275, 276, 286, 287, 288, 289, 290, 615, 655, 656, 816, 817, 818, 999, 1000], pairs }) + "\n");
  }
}, 180000);
