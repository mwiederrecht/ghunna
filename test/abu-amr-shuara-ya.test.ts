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
  { phrase: "ajri-illa-nuh", first: "اجري", second: "الا", ordinal: 0, total: 5 },
  { phrase: "ajri-illa-hud", first: "اجري", second: "الا", ordinal: 1, total: 5 },
  { phrase: "ajri-illa-salih", first: "اجري", second: "الا", ordinal: 2, total: 5 },
  { phrase: "ajri-illa-lut", first: "اجري", second: "الا", ordinal: 3, total: 5 },
  { phrase: "ajri-illa-shuayb", first: "اجري", second: "الا", ordinal: 4, total: 5 },
  { phrase: "bi-ibadi-innakum", first: "بعبادي", second: "انكم" },
  { phrase: "aduwwun-li-illa", first: "لي", second: "الا", third: "رب" },
  { phrase: "maiya-rabbi", first: "معي", second: "ربي" },
  { phrase: "maiya-min-al-muminin", first: "معي", second: "من" },
  { phrase: "li-abi-innahu", first: "لابي", second: "انه" },
  { phrase: "inni-akhafu-an-yukadhdhibun", first: "اني", second: "اخاف", third: "ان" },
  { phrase: "inni-akhafu-alaykum", first: "اني", second: "اخاف", third: "عليكم" },
  { phrase: "rabbi-alamu-bima", first: "ربي", second: "اعلم", third: "بما" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the al-Shuara possessive-ya inventory across verse boundaries", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; nextReference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = (JSON.parse(readFileSync(path, "utf8")) as Row[]).filter(item => (item.sura_no ?? item.sora) === 26);
    const words: Word[] = rows.flatMap(row => row.aya_text.split(/\s+/u).map(letters).filter(word => word.length).map((word, index) => ({ letters: word, ref: [26, row.aya_no, index] as const })));
    for (const spec of specs) {
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === 26 && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      const matches = words.flatMap((word, index) => (key(word) === spec.first || ("prefixes" in spec && (key(word) === "ف" + spec.first || key(word) === "و" + spec.first))) && words[index + 1] && key(words[index + 1]!) === spec.second && (!("third" in spec) || (words[index + 2] && key(words[index + 2]!) === spec.third)) ? [{ word, index }] : []);
      expect(matches, `${spec.phrase}/${edition}`).toHaveLength("total" in spec ? spec.total : 1);
      const { word, index } = matches["ordinal" in spec ? spec.ordinal : 0]!;
      const printedOpen = word.letters.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs") expect(printedOpen, `${spec.phrase}/${edition}`).toBe(source![edition] === "open");
      observations.push({ phrase: spec.phrase, edition, reference: word.ref, nextReference: words[index + 1]!.ref, printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_SHUARA_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/shuara-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–419 and 931 with al-Wafi", status: "Source-selected locations across verses; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
