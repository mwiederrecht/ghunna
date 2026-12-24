import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
const specs = [
  { id: "tasrif-baqara", surah: 2, previous: "وتصريف", reading: "plural", lines: [490] },
  { id: "yursilu-araf", surah: 7, previous: "يرسل", reading: "plural", lines: [491] },
  { id: "ishtaddat-ibrahim", surah: 14, previous: "به", reading: "singular", lines: [492] },
  { id: "arsalna-hijr", surah: 15, previous: "وارسلنا", reading: "plural", lines: [491] },
  { id: "tadhruhu-kahf", surah: 18, previous: "تذروه", reading: "plural", lines: [490] },
  { id: "arsala-furqan", surah: 25, previous: "ارسل", reading: "plural", lines: [492] },
  { id: "yursilu-naml", surah: 27, previous: "يرسل", reading: "plural", lines: [491] },
  { id: "yursila-rum-first", surah: 30, previous: "يرسل", next: "مبشرت", reading: "plural", lines: [491] },
  { id: "yursilu-rum-second", surah: 30, previous: "يرسل", next: "فتثير", reading: "plural", lines: [491] },
  { id: "arsala-fatir", surah: 35, previous: "ارسل", reading: "plural", lines: [491] },
  { id: "yuskini-shura", surah: 42, previous: "يسكن", reading: "singular", lines: [492] },
  { id: "tasrif-jathiya", surah: 45, previous: "وتصريف", reading: "plural", lines: [490] },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates the source-named singular and plural wind forms", () => {
  const observations: { id: string; edition: Edition; reference: readonly number[]; sourceReading: string; printedYaFatha: boolean; lines: readonly number[] }[] = [];
  const errors: string[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const entry = SELECTED_USUL.find(item => item.id === (spec.reading === "singular" ? "rih-singular-shura-ibrahim" : "riyah-plural-named"));
      expect(entry?.lines).toContain(spec.lines[0]);
      const matches = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => {
        const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
        return words.flatMap((word, index) => ["الريح", "الرياح"].includes(key(word)) && index > 0 && key(words[index - 1]!) === spec.previous && (!("next" in spec) || (words[index + 1] && key(words[index + 1]!) === spec.next)) ? [{ word, index, ayah: row.aya_no }] : []);
      });
      if (matches.length !== 1) {
        const nearby = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => {
          const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
          return words.flatMap((word, index) => ["الريح", "الرياح"].includes(key(word)) && index > 0 && words[index + 1] ? [`${key(words[index - 1]!)}>${key(words[index + 1]!)}`] : []);
        }).slice(0, 8);
        errors.push(`${spec.id}/${edition}: ${matches.length} matches; ${nearby.join(",")}`);
        continue;
      }
      const { word, index, ayah } = matches[0]!;
      const ya = word.find(letter => letter.base === "ي")!;
      const printedYaFatha = ya.marks.includes("\u064e");
      if (printedYaFatha !== (spec.reading === "plural")) errors.push(`${spec.id}/${edition}: unexpected printed ya vowel`);
      observations.push({ id: spec.id, edition, reference: [spec.surah, ayah, index], sourceReading: spec.reading, printedYaFatha, lines: spec.lines });
    }
  }
  expect(errors).toEqual([]);
  if (process.env.ABU_AMR_WRITE_RIYAH_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/riyah-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 490–492 with al-Wafi", status: "The source selects the words and readings; printed vowels are external comparison evidence.", observations,
  }) + "\n");
});
