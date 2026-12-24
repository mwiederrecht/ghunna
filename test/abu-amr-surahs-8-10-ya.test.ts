import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
const specs = [
  { surah: 8, phrase: "inni-ara", first: "اني", second: "اري" },
  { surah: 8, phrase: "inni-akhafu", first: "اني", second: "اخاف" },
  { surah: 9, phrase: "maiya-abadan", first: "معي", second: "ابدا" },
  { surah: 9, phrase: "maiya-aduwwan", first: "معي", second: "عدوا" },
  { surah: 10, phrase: "nafsi-in-attabiu", first: "نفسي", second: "ان", third: "اتبع" },
  { surah: 10, phrase: "rabbi-innahu", first: "وربي", second: "انه" },
  { surah: 10, phrase: "ajri-illa", first: "اجري", second: "الا" },
  { surah: 10, phrase: "inni-akhafu", first: "اني", second: "اخاف" },
  { surah: 10, phrase: "li-an-ubaddilahu", first: "لي", second: "ان", third: "ابدله" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the al-Anfal, al-Tawba and Yunus possessive-ya source inventories", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === spec.surah && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      const matches = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => {
        const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
        return words.flatMap((word, index) => key(word) === spec.first && words[index + 1] && key(words[index + 1]!) === spec.second && (!("third" in spec) || (words[index + 2] && key(words[index + 2]!) === spec.third)) ? [{ word, index, ayah: row.aya_no }] : []);
      });
      expect(matches, `${spec.phrase}/${edition}`).toHaveLength(1);
      const { word, index, ayah } = matches[0]!;
      const printedOpen = word.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs") expect(printedOpen, `${spec.phrase}/${edition}`).toBe(source![edition] === "open");
      observations.push({ phrase: spec.phrase, edition, reference: [spec.surah, ayah, index], printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_8_10_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/surahs-8-10-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–417, 724, 737 and 753–754 with al-Wafi", status: "Source-selected locations; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
