import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Word = { letters: Letter[]; ref: readonly [number, number, number] };
const specs = [
  { surah: 21, phrase: "man-maiya", first: "معي", second: "وذكر" },
  { surah: 21, phrase: "massaniya-al-durr", first: "مسني", second: "الضر" },
  { surah: 21, phrase: "inni-ilahun", first: "اني", second: "اله" },
  { surah: 21, phrase: "ibadi-al-salihun", first: "عبادي", second: "الصلحون" },
  { surah: 22, phrase: "bayti-lil-taifin", first: "بيتي", second: "للطايفين" },
  { surah: 23, phrase: "laalli-amalu", first: "لعلي", second: "اعمل" },
  { surah: 25, phrase: "qawmi-ittakhadhu", first: "قومي", second: "اتخذوا" },
  { surah: 25, phrase: "laytani-ittakhadhtu", first: "يليتني", second: "اتخذت" },
  { surah: 27, phrase: "maliya-la-ara", first: "مالي", alternatives: ["لي"], second: "لا", third: "اري" },
  { surah: 27, phrase: "awzini-an-ashkur", first: "اوزعني", second: "ان", third: "اشكر" },
  { surah: 27, phrase: "inni-anastu", first: "اني", second: "ءانست" },
  { surah: 27, phrase: "inni-ulqiya", first: "اني", second: "القي" },
  { surah: 27, phrase: "liyabluwani-aashkur", first: "ليبلوني", second: "ءاشكر" },
] as const;
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) result.push({ base: char, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += char;
  }
  return result;
}
const key = (word: Word) => word.letters.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the possessive-ya inventories from al-Anbiya to al-Naml across verse boundaries", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; nextReference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const words: Word[] = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => row.aya_text.split(/\s+/u).map(letters).filter(word => word.length).map((word, index) => ({ letters: word, ref: [spec.surah, row.aya_no, index] as const })));
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === spec.surah && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      const matches = words.flatMap((word, index) => (key(word) === spec.first || ("alternatives" in spec && (spec.alternatives as readonly string[]).includes(key(word)))) && words[index + 1] && key(words[index + 1]!) === spec.second && (!("third" in spec) || (words[index + 2] && key(words[index + 2]!) === spec.third)) ? [{ word, index }] : []);
      const diagnostic = words.flatMap((word, index) => key(word) === spec.first && words[index + 1] ? [key(words[index + 1]!)] : (words[index + 1] && key(words[index + 1]!) === spec.second ? [key(word)] : [])).slice(0, 8);
      expect(matches, `${spec.phrase}/${edition}: ${diagnostic.join(",")}`).toHaveLength(1);
      const { word, index } = matches[0]!;
      const printedOpen = word.letters.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs") expect(printedOpen, `${spec.phrase}/${edition}`).toBe(source![edition] === "open");
      observations.push({ phrase: spec.phrase, edition, reference: word.ref, nextReference: words[index + 1]!.ref, printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_21_27_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/surahs-21-27-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–419, 892, 902, 911, 925–926 and 944 with al-Wafi", status: "Source-selected locations across verses; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
