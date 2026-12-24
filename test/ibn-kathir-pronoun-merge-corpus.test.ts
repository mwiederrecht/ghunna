import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const base = (s: string) => [...s.normalize("NFKD")].filter(c => /\p{L}/u.test(c) && !/[\u06e5-\u06e8]/u.test(c)).join("");
function word(corpus: Verse[], s: number, a: number, w: number) {
  const v = corpus.find(x => (x.sura_no ?? x.sora) === s && x.aya_no === a)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[w]!;
}

it("checks the preceding plural mim and the following pronoun together", () => {
  expect(SELECTED_USUL.find(x => x.id === "mim-jam-moving")?.lines).toEqual([111]);
  expect(SELECTED_USUL.find(x => x.id === "agreed-small-mergers")?.lines).toEqual([274, 275, 276]);
  expect(SELECTED_USUL.find(x => x.id === "ha-kinaya-before-moving")?.lines).toEqual([158, 159]);
  const mim = JSON.parse(readFileSync("src/riwayat/ibn-kathir/mim-hamza-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const ha = JSON.parse(readFileSync("src/riwayat/ibn-kathir/ha-moving-sites.json", "utf8")) as { otherDifferences: Record<string, number[][]> };
  const paths = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
  const corpora = paths.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]);
  const pairs: Record<string, number[][]> = {};
  for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
    const reviewed: number[][] = [];
    for (const [kind, sites] of [["mim", mim.otherDifferences[name]!], ["ha", ha.otherDifferences[name]!]] as const) {
      for (const pair of sites) {
        const [s, ta, tw, haAyah, hw] = pair as [number, number, number, number, number];
        const t = word(corpora[index]!, s, ta, tw), h = word(corpora[2]!, s, haAyah, hw);
        const previous = word(corpora[index]!, s, ta, tw - 1), hPrevious = word(corpora[2]!, s, haAyah, hw - 1);
        // The preceding written plural pronoun identifies the first mim;
        // neither the small waw nor shadda is used to select the site.
        expect(base(previous)).toMatch(/هم$/u); expect(base(hPrevious)).toBe(base(previous));
        expect(base(t)).toMatch(kind === "mim" ? /^منهم$/u : /^منه$/u);
        expect(previous).toContain("مُۥ"); expect(h).toMatch(/^مّ/u);
        const changed = kind === "mim" ? t.replace(/مُۥ/gu, "مۡ") : t.replace(/[ۦۥ]/gu, "");
        expect(changed).toBe(h.replace(/^مّ/u, "م"));
        reviewed.push(pair);
      }
    }
    expect(reviewed).toHaveLength(3);
    pairs[name] = reviewed;
  }
  if (process.env.IBN_KATHIR_WRITE_PRONOUN_MERGE_SITES === "1") {
    writeFileSync("src/riwayat/ibn-kathir/pronoun-merge-sites.json", JSON.stringify({ entries: ["mim-jam-moving", "agreed-small-mergers", "ha-kinaya-before-moving", "munfasil"], lines: [111, 112, 158, 159, 168, 169, 170, 274, 275, 276], pairs }) + "\n");
  }
}, 180000);
