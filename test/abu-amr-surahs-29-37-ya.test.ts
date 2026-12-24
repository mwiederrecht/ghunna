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
  { surah: 29, phrase: "rabbi-innahu", first: "ربي", second: "انه" },
  { surah: 29, phrase: "ibadi-alladhina", first: "يعبادي", second: "الذين" },
  { surah: 29, phrase: "ardi-wasia", first: "ارضي", second: "وسعة" },
  { surah: 34, phrase: "ajri-illa", first: "اجري", second: "الا" },
  { surah: 34, phrase: "ibadi-al-shakur", first: "عبادي", second: "الشكور" },
  { surah: 34, phrase: "rabbi-innahu-sami", first: "ربي", second: "انه", third: "سميع" },
  { surah: 36, phrase: "maliya-la-abudu", first: "لي", alternatives: ["مالي", "ومالي"], second: "لا", third: "اعبد" },
  { surah: 36, phrase: "inni-idhan", first: "اني", second: "اذا" },
  { surah: 36, phrase: "inni-amantu", first: "اني", second: "ءامنت" },
  { surah: 37, phrase: "inni-ara", first: "اني", second: "اري" },
  { surah: 37, phrase: "anni-adhbahuka", first: "اني", second: "اذبحك" },
  { surah: 37, phrase: "satajiduni-in-shaa", first: "ستجدني", second: "ان", third: "شاء" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the possessive-ya inventories from al-Ankabut to al-Saffat across verse boundaries", () => {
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
  if (process.env.ABU_AMR_WRITE_29_37_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/surahs-29-37-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–419, 957, 983, 992 and 999–1000 with al-Wafi", status: "Source-selected locations across verses; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
