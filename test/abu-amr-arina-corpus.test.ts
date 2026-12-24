import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { reducedVowel } from "../src/riwayat/abu-amr/reduced-vowels.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
const specs = [
  { id: "arina-manasikana", surah: 2, first: "وارنا", next: "مناسكنا" },
  { id: "arina-allah", surah: 4, first: "ارنا", next: "الله" },
  { id: "arini-kayfa", surah: 2, first: "ارني", next: "كيف" },
  { id: "arini-anzur", surah: 7, first: "ارني", next: "انظر" },
  { id: "arina-alladhayn", surah: 41, first: "ارنا", next: "الذين" },
] as const;
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) result.push({ base: char, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += char;
  }
  return result;
}
const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates all five source-named arina and arini forms", () => {
  const observations: { id: string; edition: Edition; reference: readonly number[]; printedRa: string; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const matches = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => {
        const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
        return words.flatMap((word, index) => key(word) === spec.first && words[index + 1] && key(words[index + 1]!) === spec.next ? [{ word, index, ayah: row.aya_no }] : []);
      });
      expect(matches, `${spec.id}/${edition}`).toHaveLength(1);
      const { word, index, ayah } = matches[0]!;
      const ra = word.find(letter => letter.base === "ر")!;
      const printedRa = ra.marks.includes("\u0650") ? "kasra" : ra.marks.includes("\u0652") ? "sukun" : "other";
      if (edition !== "hafs") expect(reducedVowel({ transmitter: edition, lexicalCase: "arina-arini" })).toMatchObject({ lines: [485, 486], readings: [{ performance: edition === "duri" ? "ikhtilas" : "sukun" }] });
      observations.push({ id: spec.id, edition, reference: [spec.surah, ayah, index], printedRa, lines: [485, 486] });
    }
  }
  if (process.env.ABU_AMR_WRITE_ARINA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/arina-print-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 485–486 with al-Wafi", status: "Source-selected forms; printed ra signs are comparison evidence, not rule inputs.", observations,
  }) + "\n");
});
