import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) result.push({ base: c, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += c;
  }
  return result;
}
const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates the four source-named variants by their surrounding words", () => {
  const observations: { id: string; edition: Edition; reference: readonly number[]; printedContrast: string }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const specs = [
      { id: "darasta-anam", surah: 6, select: (w: Letter[], prev: Letter[]) => key(w) === "درست" && key(prev) === "وليقولوا" },
      { id: "innaha-anam", surah: 6, select: (w: Letter[], prev: Letter[]) => key(w) === "انها" && key(prev) === "يشعركم" },
      { id: "qibalan-kahf", surah: 18, select: (w: Letter[], prev: Letter[]) => key(w) === "قبلا" && key(prev) === "العذاب" },
      { id: "yuminuna-jathiya", surah: 45, select: (w: Letter[], prev: Letter[]) => /^[يت]ومنون$/u.test(key(w)) && key(prev).replace(/[ءا]/gu, "") === "ويته" },
    ];
    for (const spec of specs) {
      const matches: { ayah: number; index: number; word: Letter[] }[] = [];
      for (const row of rows) {
        if ((row.sura_no ?? row.sora) !== spec.surah) continue;
        const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
        words.forEach((word, index) => { if (index && spec.select(word, words[index - 1]!)) matches.push({ ayah: row.aya_no, index, word }); });
      }
      expect(matches, `${spec.id}/${edition}`).toHaveLength(1);
      const found = matches[0]!, expectedAbu = edition !== "hafs";
      let contrast: string;
      if (spec.id === "darasta-anam") {
        const dal = found.word.find(letter => letter.base === "د")!;
        const long = dal.marks.includes("\u0670") || found.word.some(letter => letter.base === "ا");
        expect(long, `${spec.id}/${edition}`).toBe(expectedAbu);
        contrast = long ? "long-after-dal" : "short-after-dal";
      } else if (spec.id === "innaha-anam") {
        const alif = found.word.find(letter => letter.base === "ا")!;
        const kasra = alif.marks.includes("\u0650");
        expect(kasra, `${spec.id}/${edition}`).toBe(expectedAbu);
        contrast = kasra ? "kasra" : "fatha";
      } else if (spec.id === "qibalan-kahf") {
        const qaf = found.word.find(letter => letter.base === "ق")!;
        const kasra = qaf.marks.includes("\u0650");
        expect(kasra, `${spec.id}/${edition}`).toBe(expectedAbu);
        contrast = kasra ? "qaf-kasra" : "qaf-damma";
      } else {
        expect(found.word[0]!.base, `${spec.id}/${edition}`).toBe("ي");
        contrast = "initial-ya";
      }
      observations.push({ id: spec.id, edition, reference: [spec.surah, found.ayah, found.index], printedContrast: contrast });
    }
  }
  if (process.env.ABU_AMR_WRITE_ANAM_KAHF_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/anam-kahf-variants-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 657–660 with al-Wafi", observations,
  }) + "\n");
});
