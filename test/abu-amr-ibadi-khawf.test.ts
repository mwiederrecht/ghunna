import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { FARSH_YA_IDAFA_READINGS } from "../src/riwayat/abu-amr/farsh-ya-readings.js";
import { YA_IDAFA_BEFORE_OTHER_SOUND, yaIdafaReading } from "../src/riwayat/abu-amr/selected-ya-idafa.js";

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

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors ya ibadi la khawf while retaining the named source reading", () => {
  const source = FARSH_YA_IDAFA_READINGS.find(item => item.surah === 43 && item.phrase === "ibadi-la-khawf");
  const named = YA_IDAFA_BEFORE_OTHER_SOUND.find(item => item.id === "ya-ibadi-la-khawf");
  expect(source).toMatchObject({ duri: "sakin", susi: "sakin", lines: [418, 1029] });
  expect(named).toBeDefined();
  expect(yaIdafaReading({ kind: "named", entry: named!, connected: true }).reading).toBe("sakin");
  expect(yaIdafaReading({ kind: "named", entry: named!, connected: false }).reading).toBe("retained-sakin");
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; printedOpen: boolean; printedYa: boolean; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = (JSON.parse(readFileSync(path, "utf8")) as Row[]).filter(row => (row.sura_no ?? row.sora) === 43);
    const matches = rows.flatMap(row => {
      const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      return words.flatMap((word, index) => /^يعبا?د/u.test(key(word)) && words[index + 1] && key(words[index + 1]!) === "لا" && words[index + 2] && key(words[index + 2]!) === "خوف" ? [{ word, index, ayah: row.aya_no }] : []);
    });
    expect(matches, edition).toHaveLength(1);
    const { word, index, ayah } = matches[0]!;
    const printedYa = word.at(-1)!.base === "ي" || word.some(letter => letter.marks.includes("\u06e6"));
    const printedOpen = word.at(-1)!.base === "ي" && word.at(-1)!.marks.includes("\u064e");
    observations.push({ phrase: "ibadi-la-khawf", edition, reference: [43, ayah, index], printedOpen, printedYa, lines: source!.lines });
  }
  if (process.env.ABU_AMR_WRITE_IBADI_KHAWF_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/ibadi-khawf-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 418 and 1029 with al-Wafi", status: "Source-selected location; the source retains a sakin ya for Abu Amr in both modes and omits it for Hafs. Print signs are comparison evidence.", observations,
  }) + "\n");
});
