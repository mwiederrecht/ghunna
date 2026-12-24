import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
const specs = [
  { phrase: "wajhiya-lilladhi", first: "وجهي", second: "للذي" },
  { phrase: "mamati-lillah", first: "ومماتي", second: "لله" },
  { phrase: "rabbi-ila-siratin", first: "ربي", second: "الي" },
  { phrase: "siratin-mustaqiman", first: "صرطي", second: "مستقيما" },
  { phrase: "inni-umirtu", first: "اني", second: "امرت" },
  { phrase: "inni-akhafu", first: "اني", second: "اخاف" },
  { phrase: "inni-araka", first: "اني", second: "اريك" },
  { phrase: "mahyaya", first: "ومحياي", second: "ومماتي" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the al-Anam possessive-ya source inventory", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = (JSON.parse(readFileSync(path, "utf8")) as Row[]).filter(item => (item.sura_no ?? item.sora) === 6);
    for (const spec of specs) {
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === 6 && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      const matches = rows.flatMap(row => {
        const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
        return words.flatMap((word, index) => key(word) === spec.first && words[index + 1] && key(words[index + 1]!) === spec.second && (!("third" in spec) || (words[index + 2] && key(words[index + 2]!) === spec.third)) ? [{ word, index, ayah: row.aya_no }] : []);
      });
      expect(matches, `${spec.phrase}/${edition}`).toHaveLength(1);
      const { word, index, ayah } = matches[0]!;
      const printedOpen = word.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs") expect(printedOpen, `${spec.phrase}/${edition}`).toBe(source![edition] === "open");
      observations.push({ phrase: spec.phrase, edition, reference: [6, ayah, index], printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_ANAM_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/anam-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–416 and 679–680 with al-Wafi", status: "Source-selected locations; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
