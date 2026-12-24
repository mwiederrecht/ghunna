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
  { phrase: "laalli-atikum", first: "لعلي", second: "ءاتيكم" },
  { phrase: "akhi-ishdud", first: "اخي", second: "اشدد" },
  { phrase: "dhikri-inna", first: "لذكري", second: "ان", third: "الساعة" },
  { phrase: "dhikri-idhhaba", first: "ذكري", second: "اذهبا" },
  { phrase: "inni-anastu", first: "اني", second: "ءانست" },
  { phrase: "inni-ana", first: "اني", second: "انا", third: "ربك" },
  { phrase: "waliya-fiha", first: "ولي", second: "فيها" },
  { phrase: "li-amri", first: "لي", second: "امري" },
  { phrase: "hashartani-ama", first: "حشرتني", second: "اعمي" },
  { phrase: "ayni-idh", first: "عيني", second: "اذ" },
  { phrase: "nafsi-idhhab", first: "لنفسي", second: "اذهب" },
  { phrase: "innani-ana", first: "انني", second: "انا", third: "الله" },
  { phrase: "birasi-inni", first: "براسي", second: "اني" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the Ta Ha possessive-ya inventory across verse boundaries", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; nextReference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = (JSON.parse(readFileSync(path, "utf8")) as Row[]).filter(item => (item.sura_no ?? item.sora) === 20);
    const words: Word[] = rows.flatMap(row => row.aya_text.split(/\s+/u).map(letters).filter(word => word.length).map((word, index) => ({ letters: word, ref: [20, row.aya_no, index] as const })));
    for (const spec of specs) {
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === 20 && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      const matches = words.flatMap((word, index) => key(word) === spec.first && words[index + 1] && key(words[index + 1]!) === spec.second && (!("third" in spec) || (words[index + 2] && key(words[index + 2]!) === spec.third)) ? [{ word, index }] : []);
      const diagnostic = words.flatMap((word, index) => key(word) === spec.first && words[index + 1] ? [key(words[index + 1]!)] : []).slice(0, 8);
      expect(matches, `${spec.phrase}/${edition}: ${diagnostic.join(",")}`).toHaveLength(1);
      const { word, index } = matches[0]!;
      const printedOpen = word.letters.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs") expect(printedOpen, `${spec.phrase}/${edition}`).toBe(source![edition] === "open");
      observations.push({ phrase: spec.phrase, edition, reference: word.ref, nextReference: words[index + 1]!.ref, printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_TA_HA_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/ta-ha-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–419 and 885–886 with al-Wafi", status: "Source-selected locations across verses; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
