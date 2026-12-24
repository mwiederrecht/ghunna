import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";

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
const vowel = (letter: Letter) => letter.marks.includes("\u064e") ? "a" : letter.marks.includes("\u0650") ? "i" : letter.marks.includes("\u064f") ? "u" : "not-printed";

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks both passive verbs and the case of taifatun in al-Tawba", () => {
  const observations: { edition: Edition; reference: readonly number[]; initial: string; vowels: readonly string[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const row = rows.find(item => (item.sura_no ?? item.sora) === 9 && item.aya_no === 66);
    expect(row, edition).toBeDefined();
    const words = row!.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
    const yufa = words[7]!, tuadhdhab = words[11]!, taifa = words[12]!;
    expect(yufa.map(letter => letter.base).join("")).toBe(edition === "hafs" ? "نعف" : "يعف");
    expect(tuadhdhab.map(letter => letter.base).join("")).toBe(edition === "hafs" ? "نعذب" : "تعذب");
    const fa = yufa.find(letter => letter.base === "ف")!, dhal = tuadhdhab.find(letter => letter.base === "ذ")!, ta = taifa.find(letter => letter.base === "ة")!;
    const observed = [vowel(yufa[0]!), vowel(fa), vowel(dhal), vowel(ta)];
    expect(observed, edition).toEqual(edition === "hafs" ? ["a", "u", "i", "a"] : ["u", "a", "a", "u"]);
    observations.push({ edition, reference: [9, 66, 7], initial: yufa[0]!.base, vowels: observed });
  }
  if (process.env.ABU_AMR_WRITE_TAWBA_PASSIVE_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/tawba-passives-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 730–731 with al-Wafi", observations,
  }) + "\n");
});
