import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Spec = { id: string; index: number; key: RegExp; letter: string; duri: string; hafs: string; shadda?: "duri" | "hafs"; dagger?: "duri" | "hafs" };
const specs: readonly Spec[] = [
  { id: "witaan-muzzammil", index: 5, key: /^وطا(?:ء)?$/u, letter: "و", duri: "i", hafs: "a" },
  { id: "nisfihi-muzzammil", index: 9, key: /^ونصفه$/u, letter: "ف", duri: "i", hafs: "a" },
  { id: "thuluthihi-muzzammil", index: 10, key: /^وثلثه$/u, letter: "ث", duri: "i", hafs: "a" },
  { id: "rijza-muddaththir", index: 0, key: /^والرجز$/u, letter: "ر", duri: "i", hafs: "u" },
  { id: "idha-dabara-muddaththir", index: 2, key: /^ا?دبر$/u, letter: "د", duri: "a", hafs: "sukun" },
  { id: "rabb-naba", index: 0, key: /^رب$/u, letter: "ب", duri: "u", hafs: "i" },
  { id: "rahman-naba", index: 5, key: /^الرحمن$/u, letter: "ن", duri: "u", hafs: "i" },
  { id: "fatanfauhu-abasa", index: 2, key: /^فتنفعه$/u, letter: "ع", duri: "u", hafs: "a" },
  { id: "sujirat-takwir", index: 2, key: /^سجرت$/u, letter: "ج", duri: "i", hafs: "i", shadda: "hafs" },
  { id: "nushshirat-takwir", index: 2, key: /^نشرت$/u, letter: "ش", duri: "i", hafs: "i", shadda: "duri" },
  { id: "suirat-takwir", index: 2, key: /^سعرت$/u, letter: "ع", duri: "i", hafs: "i", shadda: "hafs" },
  { id: "faaddalaka-infitar", index: 3, key: /^فعدلك$/u, letter: "د", duri: "a", hafs: "a", shadda: "duri" },
  { id: "yawmu-la-tamliku-infitar", index: 0, key: /^يوم$/u, letter: "م", duri: "u", hafs: "a" },
  { id: "fakihin-mutaffifin", index: 5, key: /^فكهين$/u, letter: "ف", duri: "a", hafs: "a", dagger: "duri" },
  { id: "fakka-raqabatan-balada", index: 0, key: /^فك$/u, letter: "ك", duri: "a", hafs: "u" },
  { id: "atama-balada", index: 1, key: /^اطعم$/u, letter: "ا", duri: "a", hafs: "i" },
  { id: "hammalatu-lahab", index: 1, key: /^حمالة$/u, letter: "ة", duri: "u", hafs: "a" },
];
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) result.push({ base: c, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += c;
  }
  return result;
}
const vowel = (letter: Letter) => letter.marks.includes("\u064e") ? "a" : letter.marks.includes("\u0650") ? "i" : letter.marks.includes("\u064f") ? "u" : /[\u0652\u06e1]/u.test(letter.marks) ? "sukun" : "not-printed";

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks source-named anchors and written contrasts in lines 1088–1120", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<Edition, Row[]>;
  const observations: { id: string; references: Record<Edition, readonly number[]>; printedVowels: Partial<Record<Edition, string>> }[] = [];
  for (const spec of specs) {
    const entry = SELECTED_FARSH.find(value => value.id === spec.id);
    expect(entry, spec.id).toBeDefined();
    const references = {} as Record<Edition, readonly number[]>;
    const printedVowels: Partial<Record<Edition, string>> = {};
    for (const edition of Object.keys(paths) as Edition[]) {
      const [surah, ayah] = entry!.reference[edition];
      const row = editions[edition].find(item => (item.sura_no ?? item.sora) === surah && item.aya_no === ayah);
      expect(row, `${spec.id}/${edition}`).toBeDefined();
      const words = row!.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      const word = words[spec.index]!;
      expect(word, `${spec.id}/${edition}`).toBeDefined();
      expect.soft(word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي"), `${spec.id}/${edition} word`).toMatch(spec.key);
      const target = [...word].reverse().find(letter => letter.base === spec.letter);
      expect(target, `${spec.id}/${edition} letter`).toBeDefined();
      printedVowels[edition] = vowel(target!);
      if (edition !== "susi") {
        expect.soft(printedVowels[edition], `${spec.id}/${edition} vowel`).toBe(spec[edition]);
        if (spec.shadda) expect.soft(target!.marks.includes("\u0651"), `${spec.id}/${edition} shadda`).toBe(edition === spec.shadda);
        if (spec.dagger) expect.soft(target!.marks.includes("\u0670"), `${spec.id}/${edition} alif`).toBe(edition === spec.dagger);
      }
      references[edition] = [surah, ayah, spec.index];
    }
    observations.push({ id: spec.id, references, printedVowels });
  }
  if (process.env.ABU_AMR_WRITE_FINAL_FARSH_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/farsh-1088-1120-audit.json", JSON.stringify({
    status: "Selected source-named farsh readings; Susi print is observation, not a rule selector.", source: "al-Shatibiyyah 1088–1120 with al-Wafi", observations,
  }) + "\n");
});
