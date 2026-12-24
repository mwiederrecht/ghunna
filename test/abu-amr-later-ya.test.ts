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
  { surah: 38, phrase: "waliya-naja", first: "ولي", second: "نعجة" },
  { surah: 38, phrase: "ma-kana-li-min-ilm", first: "لي", second: "من", third: "علم" },
  { surah: 38, phrase: "inni-ahbabtu", first: "اني", second: "احببت" },
  { surah: 38, phrase: "min-badi-innaka", first: "بعدي", second: "انك" },
  { surah: 38, phrase: "massaniya-al-shaytan", first: "مسني", second: "الشيطن" },
  { surah: 38, phrase: "lanati-ila-yawm", first: "لعنتي", second: "الي", third: "يوم" },
  { surah: 39, phrase: "tamurunni-abudu", first: "تام", firstPrefix: true, second: "اعبد" },
  { surah: 39, phrase: "aradaniya-allah", first: "ار", firstPrefix: true, firstSuffix: "ني", second: "الله" },
  { surah: 39, phrase: "inni-umirtu", first: "اني", second: "امرت", third: "ان" },
  { surah: 39, phrase: "inni-akhafu", first: "اني", second: "اخاف" },
  { surah: 39, phrase: "ibadi-alladhina-asrafu", first: "يعبادي", second: "الذين", third: "اسرفوا" },
  { surah: 40, phrase: "dharuni-aqtul", first: "ذروني", second: "اقتل" },
  { surah: 40, phrase: "uduni-astajib", first: "ادعوني", second: "استجب" },
  { surah: 40, phrase: "inni-akhafu-yubaddil", first: "اني", second: "اخاف", third: "ان" },
  { surah: 40, phrase: "inni-akhafu-mithla", first: "اني", second: "اخاف", third: "عليكم", fourth: "مثل" },
  { surah: 40, phrase: "inni-akhafu-yawma", first: "اني", second: "اخاف", third: "عليكم", fourth: "يوم" },
  { surah: 40, phrase: "laalli-ablughu", first: "لعلي", second: "ابلغ" },
  { surah: 40, phrase: "mali-adukum", first: "لي", alternatives: ["مالي", "ومالي"], second: "ادعوكم" },
  { surah: 40, phrase: "amri-ila-allah", first: "امري", second: "الي", third: "الله" },
  { surah: 41, phrase: "shurakai-qalu", first: "شرك", firstPrefix: true, second: "قالوا" },
  { surah: 41, phrase: "rabbi-inna", first: "ربي", second: "ان", third: "لي" },
  { surah: 43, phrase: "tahti-afala", first: "تحتي", second: "افلا" },
  { surah: 44, phrase: "inni-atikum", first: "اني", second: "ءاتيكم" },
  { surah: 44, phrase: "li-fatazilun", first: "لي", second: "فاعتزلون" },
  { surah: 46, phrase: "lakinni-arakum", first: "ولكني", second: "اريكم" },
  { surah: 46, phrase: "ataidanini-an", first: "اتعد", firstPrefix: true, second: "ان" },
  { surah: 46, phrase: "inni-akhafu", first: "اني", second: "اخاف" },
  { surah: 46, phrase: "awzini-an-ashkur", first: "اوزعني", second: "ان", third: "اشكر" },
  { surah: 58, phrase: "rusuli-inna-allah", first: "ورسلي", second: "ان", third: "الله" },
  { surah: 59, phrase: "inni-akhafu", first: "اني", second: "اخاف", third: "الله" },
  { surah: 61, phrase: "min-badi-ismuhu", first: "بعدي", second: "اسمه", third: "احمد" },
  { surah: 61, phrase: "ansari-ila-allah", first: "انصاري", second: "الي", third: "الله" },
  { surah: 67, phrase: "ahlakaniya-allah", first: "اهلكني", second: "الله" },
  { surah: 67, phrase: "maiya-aw-rahimana", first: "معي", second: "او", third: "رحمنا" },
  { surah: 71, phrase: "duai-illa-firaran", first: "دع", firstPrefix: true, second: "الا", third: "فرارا" },
  { surah: 71, phrase: "inni-alantu", first: "اني", second: "اعلنت" },
  { surah: 71, phrase: "bayti-muminan", first: "بيتي", second: "مومنا" },
  { surah: 72, phrase: "rabbi-amadan", first: "ربي", second: "امدا" },
  { surah: 89, phrase: "rabbi-akraman", first: "ربي", second: "اكرم", secondPrefix: true },
  { surah: 89, phrase: "rabbi-ahanan", first: "ربي", second: "اه", secondPrefix: true },
  { surah: 109, phrase: "waliya-din", first: "ولي", second: "دين" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the later possessive-ya inventories across verse boundaries", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; nextReference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  const errors: string[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const words: Word[] = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => row.aya_text.split(/\s+/u).map(letters).filter(word => word.length).map((word, index) => ({ letters: word, ref: [spec.surah, row.aya_no, index] as const })));
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === spec.surah && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      const matches = words.flatMap((word, index) => (("firstPrefix" in spec && key(word).startsWith(spec.first)) || key(word) === spec.first || ("alternatives" in spec && (spec.alternatives as readonly string[]).includes(key(word)))) && (!("firstSuffix" in spec) || key(word).endsWith(spec.firstSuffix)) && words[index + 1] && (("secondPrefix" in spec && key(words[index + 1]!).startsWith(spec.second)) || key(words[index + 1]!) === spec.second) && (!("third" in spec) || (words[index + 2] && key(words[index + 2]!) === spec.third)) && (!("fourth" in spec) || (words[index + 3] && key(words[index + 3]!) === spec.fourth)) ? [{ word, index }] : []);
      if (matches.length !== 1) {
        const diagnostic = words.flatMap((word, index) => (key(word) === spec.first || ("firstPrefix" in spec && key(word).startsWith(spec.first)) || (words[index + 1] && key(words[index + 1]!) === spec.second)) && words[index + 1] ? [`${key(word)}>${key(words[index + 1]!)}`] : []).slice(0, 10);
        errors.push(`${spec.surah}/${spec.phrase}/${edition}: ${matches.length} matches; ${diagnostic.join(",")}`);
        continue;
      }
      const { word, index } = matches[0]!;
      const printedOpen = word.letters.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs" && printedOpen !== (source![edition] === "open")) errors.push(`${spec.surah}/${spec.phrase}/${edition}: printed-open ${printedOpen}, source ${source![edition]}`);
      observations.push({ phrase: spec.phrase, edition, reference: word.ref, nextReference: words[index + 1]!.ref, printedOpen, lines: source!.lines });
    }
  }
  expect(errors).toEqual([]);
  if (process.env.ABU_AMR_WRITE_LATER_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/later-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–419 and the respective chapter inventories 1004–1119 with al-Wafi", status: "Source-selected locations across verses; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
