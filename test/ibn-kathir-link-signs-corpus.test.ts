import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

type Verse = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function word(corpus: Verse[], surah: number, ayah: number, index: number) {
  const v = corpus.find(x => (x.sura_no ?? x.sora) === surah && x.aya_no === ayah)!;
  return v.aya_text.split(/[ \u00a0]+/u).slice(0, -1).filter(x => /\p{L}/u.test(x.normalize("NFKD")))[index]!;
}

it("does not silently discard a separate maddah from a checked link", () => {
  const files = ["vendor/riwayat/kfgqpc/bazzi/BazziData_v07.json", "vendor/riwayat/kfgqpc/qumbul/QumbulData_v07.json"];
  const corpora = files.map(p => JSON.parse(readFileSync(p, "utf8")) as Verse[]);
  const datasets = ["ha-hamza-sites", "ha-moving-sites", "mim-hamza-sites", "mim-moving-sites", "mim-extra-sites", "buyut-mim-sites", "pronoun-merge-sites"];
  for (const data of datasets) {
    const sites = JSON.parse(readFileSync(`src/riwayat/ibn-kathir/${data}.json`, "utf8")) as { pairs: Record<string, number[][]> };
    for (const [index, name] of ["bazzi-hafs", "qunbul-hafs"].entries()) {
      for (const [surah, ayah, indexInVerse] of sites.pairs[name]!) {
        expect(word(corpora[index]!, surah!, ayah!, indexInVerse!)).not.toMatch(/[ۦۥ]ٓ/u);
      }
    }
  }
}, 180000);
