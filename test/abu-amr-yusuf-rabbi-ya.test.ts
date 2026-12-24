import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
const specs = [
  { phrase: "rabbi-ahsana", ayah: 23, previous: "انه", next: "احسن" },
  { phrase: "rabbi-inni-tarak", ayah: 37, previous: "علمني", next: "اني" },
  { phrase: "rabbi-innahu", ayah: 98, previous: "لكم", next: "انه" },
  { phrase: "ma-rahima-rabbi", ayah: 53, previous: "رحم", next: "ان" },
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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the four Yusuf rabbi possessive-ya occurrences", () => {
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; printedOpen: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === 12 && item.phrase === spec.phrase);
      expect(source, spec.phrase).toBeDefined();
      expect([source!.duri, source!.susi]).toEqual(["open", "open"]);
      const row = rows.find(item => (item.sura_no ?? item.sora) === 12 && item.aya_no === spec.ayah);
      expect(row, `${spec.phrase}/${edition}`).toBeDefined();
      const words = row!.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      const matches = words.map((word, index) => ({ word, index })).filter(({ word, index }) => key(word) === "ربي" && index > 0 && index + 1 < words.length && key(words[index - 1]!) === spec.previous && key(words[index + 1]!) === spec.next);
      expect(matches, `${spec.phrase}/${edition}`).toHaveLength(1);
      const { word, index } = matches[0]!;
      const printedOpen = word.at(-1)!.marks.includes("\u064e");
      if (edition !== "hafs") expect(printedOpen, `${spec.phrase}/${edition}`).toBe(true);
      observations.push({ phrase: spec.phrase, edition, reference: [12, spec.ayah, index], printedOpen, lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_YUSUF_RABBI_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/yusuf-rabbi-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 390–400 and 785–786 with al-Wafi", status: "Source-selected locations; printed ya marks are comparison evidence. Innahu rabbi and rabbi ahsana name the same occurrence.", observations,
  }) + "\n");
});
