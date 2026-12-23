import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Spec = { id: string; index: number | Record<Edition, number>; key: RegExp; letter: string; duri: string; hafs: string; shadda?: "duri" | "hafs" };
const specs: readonly Spec[] = [
  { id: "yasaqun-tur", index: 6, key: /^يصعقون$/u, letter: "ي", duri: "a", hafs: "u" },
  { id: "khashian-absaruhum-qamar", index: 0, key: /^خشعا$/u, letter: "خ", duri: "a", hafs: "u" },
  { id: "yukhraju-minhuma-lulu", index: 0, key: /^يخرج$/u, letter: "ي", duri: "u", hafs: "a" },
  { id: "sharba-al-him-waqia", index: 1, key: /^شرب$/u, letter: "ش", duri: "a", hafs: "u" },
  { id: "ukhidha-mithaqukum-hadid", index: 11, key: /^ميثقكم$/u, letter: "ق", duri: "u", hafs: "a" },
  { id: "inshizu-mujadila-first", index: 15, key: /^انشزوا$/u, letter: "ش", duri: "i", hafs: "u" },
  { id: "inshizu-mujadila-second", index: 16, key: /^فانشزوا$/u, letter: "ش", duri: "i", hafs: "u" },
  { id: "majlis-mujadila", index: 8, key: /^المجلس$/u, letter: "ج", duri: "sukun", hafs: "a" },
  { id: "yukharribuna-hashr", index: 32, key: /^يخربون$/u, letter: "خ", duri: "a", hafs: "sukun" },
  { id: "jidar-hashr", index: 10, key: /^جدر$/u, letter: "ج", duri: "i", hafs: "u" },
  { id: "yufsalu-baynakum-mumtahana", index: 7, key: /^يفصل$/u, letter: "ي", duri: "u", hafs: "a" },
  { id: "tumassiku-mumtahana", index: 38, key: /^تمسكوا$/u, letter: "م", duri: "a", hafs: "sukun" },
  { id: "khushb-munafiqun", index: 9, key: /^خشب$/u, letter: "ش", duri: "sukun", hafs: "u" },
  // In Hafs the print leaves this nun unvowelled before its assimilation into mim.
  { id: "wa-akuna-munafiqun", index: 18, key: /^واكن$/u, letter: "ن", duri: "a", hafs: "not-printed" },
  { id: "wa-man-qibalahu-haqqa", index: 3, key: /^قبله$/u, letter: "ق", duri: "i", hafs: "a" },
  { id: "tadhakkaruna-haqqa", index: 5, key: /^تذكرون$/u, letter: "ذ", duri: "a", hafs: "a", shadda: "duri" },
  { id: "nasbin-maarij", index: 7, key: /^نصب$/u, letter: "ن", duri: "a", hafs: "u" },
];
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
const vowel = (l: Letter) => l.marks.includes("\u064e") ? "a" : l.marks.includes("\u0650") ? "i" : l.marks.includes("\u064f") ? "u" : /[\u0652\u06e1]/u.test(l.marks) ? "sukun" : "not-printed";

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks source-named anchors and intrinsic vowel contrasts in lines 1047–1083", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<Edition, Row[]>;
  const observations: { id: string; references: Record<Edition, readonly number[]>; printedVowels: Partial<Record<Edition, string>> }[] = [];
  for (const spec of specs) {
    const entry = SELECTED_FARSH.find(item => item.id === spec.id);
    expect(entry, spec.id).toBeDefined();
    const references = {} as Record<Edition, readonly number[]>;
    const printedVowels: Partial<Record<Edition, string>> = {};
    for (const edition of Object.keys(paths) as Edition[]) {
      const [surah, ayah] = entry!.reference[edition];
      const row = editions[edition].find(value => (value.sura_no ?? value.sora) === surah && value.aya_no === ayah);
      expect(row, `${spec.id}/${edition}`).toBeDefined();
      const words = row!.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
      const index = typeof spec.index === "number" ? spec.index : spec.index[edition];
      const word = words[index]!;
      expect(word, `${spec.id}/${edition}`).toBeDefined();
      expect.soft(word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي"), `${spec.id}/${edition} word`).toMatch(spec.key);
      const target = word.find(letter => letter.base === spec.letter);
      expect(target, `${spec.id}/${edition} letter`).toBeDefined();
      printedVowels[edition] = vowel(target!);
      if (edition !== "susi") {
        expect.soft(printedVowels[edition], `${spec.id}/${edition} vowel`).toBe(spec[edition]);
        if (spec.shadda) expect.soft(target!.marks.includes("\u0651"), `${spec.id}/${edition} shadda`).toBe(edition === spec.shadda);
      }
      references[edition] = [surah, ayah, index];
    }
    observations.push({ id: spec.id, references, printedVowels });
  }
  if (process.env.ABU_AMR_WRITE_LATE_FARSH_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/farsh-1047-1083-audit.json", JSON.stringify({
    status: "Selected source-named farsh readings; Susi print is observation, not a rule selector.", source: "al-Shatibiyyah 1047–1083 with al-Wafi", observations,
  }) + "\n");
});
