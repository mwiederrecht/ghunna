import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
const specs = [
  { phrase: "ij-al-li-ayatan", duriAyah: 9, hafsAyah: 10, index: 3, next: /اية$/u, hafsOpen: false },
  { phrase: "inni-audhu", duriAyah: 17, hafsAyah: 18, index: 1, next: /^اعوذ$/u, hafsOpen: false },
  { phrase: "ataniya-al-kitab", duriAyah: 29, hafsAyah: 30, index: 4, next: /^الكتب$/u, hafsOpen: true },
  { phrase: "inni-akhafu", duriAyah: 44, hafsAyah: 45, index: 1, next: /^اخاف$/u, hafsOpen: false },
  { phrase: "rabbi-innahu", duriAyah: 46, hafsAyah: 47, index: 5, next: /^انه$/u, hafsOpen: false },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the remaining Maryam possessive-ya phrases and compares the print", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const spec of specs) {
    const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === 19 && item.phrase === spec.phrase);
    expect(source, spec.phrase).toBeDefined();
    expect(source!.duri).toBe("open");
    expect(source!.susi).toBe("open");
    for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
      const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
      const ayah = edition === "hafs" ? spec.hafsAyah : spec.duriAyah;
      const row = rows.find(item => (item.sura_no ?? item.sora) === 19 && item.aya_no === ayah);
      expect(row, `${spec.phrase}/${edition}`).toBeDefined();
      const words = row!.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      const word = words[spec.index]!;
      expect(key(words[spec.index + 1]!), `${spec.phrase}/${edition} next word`).toMatch(spec.next);
      const ya = word.at(-1)!;
      expect(ya.base, `${spec.phrase}/${edition} final letter`).toBe("ي");
      const printedOpen = ya.marks.includes("\u064e");
      expect(printedOpen, `${spec.phrase}/${edition} printed ya`).toBe(edition === "hafs" ? spec.hafsOpen : true);
      observations.push({ phrase: spec.phrase, edition, reference: [19, ayah, spec.index], printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_MARYAM_YA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/maryam-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–411 and 870 with al-Wafi", status: "Source-selected locations; printed ya marks are comparison evidence.", observations,
  }) + "\n");
});
