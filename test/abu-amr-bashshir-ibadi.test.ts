import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { DISPUTED_YA_ZAIDA } from "../src/riwayat/abu-amr/selected-ya-zaida.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) result.push({ base: char, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += char;
  }
  return result;
}
const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates the source-disputed bashshir ibad reading without resolving it from the print", () => {
  expect(DISPUTED_YA_ZAIDA).toMatchObject({ line: 439, poem: { continuation: "retain-open" }, wafi: { continuation: "omit" } });
  const observations: { edition: Edition; reference: readonly number[]; printedYa: boolean }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = (JSON.parse(readFileSync(path, "utf8")) as Row[]).filter(row => (row.sura_no ?? row.sora) === 39);
    const matches = rows.flatMap(row => {
      const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      return words.flatMap((word, index) => key(word).startsWith("عباد") && index > 0 && key(words[index - 1]!) === "فبشر" ? [{ word, index, ayah: row.aya_no }] : []);
    });
    expect(matches, edition).toHaveLength(1);
    const { word, index, ayah } = matches[0]!;
    const printedYa = word.at(-1)!.base === "ي" || word.some(letter => letter.marks.includes("\u06e6"));
    observations.push({ edition, reference: [39, ayah, index], printedYa });
  }
  if (process.env.ABU_AMR_WRITE_BASHSHIR_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/bashshir-ibadi-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 439, al-Wafi on 439, al-Taysir vol. 1 pp. 66 and 188, and al-Nashr vol. 2 pp. 188–189", status: "The sources differ about the al-Susi route; the printed ya is an observation, not a resolution.", observations,
  }) + "\n");
});
