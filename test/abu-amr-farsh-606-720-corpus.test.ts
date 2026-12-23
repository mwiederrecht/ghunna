import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Spec = { id: string; index: number | Record<Edition, number>; key: RegExp; letter?: string; first?: boolean; duriVowel?: string; hafsVowel?: string; daggerContrast?: boolean; shaddaContrast?: "duri" | "hafs" };
const specs: Spec[] = [
  ...["yudkhaluna-nisa", "yudkhaluna-maryam", "yudkhaluna-ghafir", "yudkhalunaha-fatir"].map((id, i) => ({ id, index: [11, 7, 17, 2][i]!, key: /^يدخلون/u, letter: "ي", duriVowel: "u", hafsVowel: "a" })),
  { id: "yassalaha-nisa", index: 12, key: /^يصلحا$/u, letter: "ي", duriVowel: "a", hafsVowel: "u" },
  { id: "nuzzila-ala-rasulihi", index: 8, key: /^نزل$/u, letter: "ن", duriVowel: "u", hafsVowel: "a" },
  { id: "unzila-min-qabl", index: 13, key: /^انزل$/u, letter: "ا", duriVowel: "u", hafsVowel: "a" },
  { id: "waqad-nuzzila", index: 1, key: /^نزل$/u, letter: "ن", duriVowel: "u", hafsVowel: "a" },
  { id: "al-darak-al-asfal", index: 3, key: /الدرك$/u, letter: "ر", duriVowel: "a", hafsVowel: "sukun" },
  { id: "in-saddukum-maida", index: 30, key: /^ان$/u, letter: "ا", duriVowel: "i", hafsVowel: "a" },
  { id: "arjulikum-maida", index: 14, key: /ارجلكم$/u, letter: "ل", duriVowel: "i", hafsVowel: "a" },
  { id: "wal-juruhu-maida", index: 14, key: /الجروح$/u, letter: "ح", duriVowel: "u", hafsVowel: "a" },
  { id: "wa-yaqula-alladhina", index: 0, key: /^ويقول$/u, letter: "ل", duriVowel: "a", hafsVowel: "u" },
  { id: "wal-kuffari-maida", index: 16, key: /الكفار$/u, letter: "ر", duriVowel: "i", hafsVowel: "a" },
  { id: "alla-takunu-fitna", index: 2, key: /^تكون$/u, letter: "ن", duriVowel: "u", hafsVowel: "a" },
  { id: "ustuhikka-alayhim", index: 11, key: /^استحق$/u, letter: "ت", duriVowel: "u", hafsVowel: "a" },
  { id: "lam-takun-fitnatahum", index: 3, key: /^فتنتهم$/u, letter: "ت", duriVowel: "a", hafsVowel: "u" },
  { id: "wa-la-nukadhdhibu", index: 10, key: /^نكذب$/u, letter: "ب", duriVowel: "u", hafsVowel: "a" },
  { id: "wa-nakunu-muminin", index: 13, key: /^ونكون$/u, letter: "ن", duriVowel: "u", hafsVowel: "a" },
  { id: "afala-yaqilun-yusuf", index: 28, key: /^[يت]عقلون$/u },
  { id: "laqad-taqattaa-baynukum", index: 23, key: /^بينكم$/u, letter: "ن", duriVowel: "u", hafsVowel: "a" },
  { id: "fa-mustaqirrun", index: 6, key: /^فمستقر$/u, letter: "ق", duriVowel: "i", hafsVowel: "a" },
  { id: "wa-tammat-kalimatu-rabbika", index: 1, key: /^كلمت$/u, letter: "م", duriVowel: "a", hafsVowel: "a", daggerContrast: true },
  { id: "munzalun-anam", index: 15, key: /^منزل$/u, letter: "ز", duriVowel: "a", hafsVowel: "a", shaddaContrast: "hafs" },
  { id: "hurrima-alaykum", index: 13, key: /^حرم$/u, letter: "ح", duriVowel: "u", hafsVowel: "a" },
  { id: "wa-qad-fussila", index: 10, key: /^فصل$/u, letter: "ف", duriVowel: "u", hafsVowel: "a" },
  { id: "layadilluna-anam", index: 21, key: /^ليضلون$/u, letter: "ي", duriVowel: "a", hafsVowel: "u" },
  { id: "liyadillu-yunus", index: 13, key: /^ليضلوا$/u, letter: "ي", duriVowel: "a", hafsVowel: "u" },
  { id: "al-maaz", index: 6, key: /^المعز$/u, letter: "ع", duriVowel: "a", hafsVowel: "sukun" },
  { id: "dinan-qayyiman", index: { duri: 1, susi: 1, hafs: 8 }, key: /^قيما$/u, letter: "ق", duriVowel: "a", hafsVowel: "i" },
  { id: "la-tuftahu-abwab", index: 7, key: /^تفتح$/u, letter: "ف", duriVowel: "sukun", hafsVowel: "a" },
  { id: "maadhiratun-araf", index: 14, key: /^معذرة$/u, letter: "ة", duriVowel: "un", hafsVowel: "an" },
  { id: "ublighukum-anashu", index: 0, key: /^ابلغكم$/u, letter: "ب", duriVowel: "sukun", hafsVowel: "a" },
  { id: "ublighukum-nasih", index: 0, key: /^ابلغكم$/u, letter: "ب", duriVowel: "sukun", hafsVowel: "a" },
  { id: "id-yaghshakumu", index: 1, key: /^يغشيكم$/u, letter: "ي", first: true, duriVowel: "a", hafsVowel: "u" },
  { id: "al-nuasu-anfal", index: 2, key: /^النعاس$/u, letter: "س", duriVowel: "u", hafsVowel: "a" },
  { id: "muwahhinun-kayda", index: 3, key: /^موهن$/u, letter: "ه", duriVowel: "i", hafsVowel: "i", shaddaContrast: "duri" },
  { id: "idwati-dunya", index: 2, key: /^بالعدوة$/u, letter: "ع", duriVowel: "i", hafsVowel: "u" },
  { id: "idwati-quswa", index: 5, key: /^بالعدوة$/u, letter: "ع", duriVowel: "i", hafsVowel: "u" },
  { id: "la-tahsabanna-sabaqu", index: 1, key: /^[يت]حسبن$/u, letter: "س", duriVowel: "i", hafsVowel: "a" },
  { id: "rushdan-kahf-third", index: 10, key: /^رشدا$/u, letter: "ر", duriVowel: "a", hafsVowel: "u" },
];
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
const vowel = (l: Letter) => l.marks.includes("\u064b") ? "an" : l.marks.includes("\u064c") ? "un" : l.marks.includes("\u064d") ? "in" : l.marks.includes("\u064e") ? "a" : l.marks.includes("\u0650") ? "i" : l.marks.includes("\u064f") ? "u" : /[\u0652\u06e1]/u.test(l.marks) ? "sukun" : "not-printed";

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks source-named farsh anchors in lines 606–720", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<Edition, Row[]>;
  const audit: { id: string; references: Record<Edition, { surah: number; ayah: number; index: number }>; printedVowels: Partial<Record<Edition, string>> }[] = [];
  for (const spec of specs) {
    const entry = SELECTED_FARSH.find(row => row.id === spec.id);
    expect(entry, spec.id).toBeDefined();
    const references = {} as Record<Edition, { surah: number; ayah: number; index: number }>;
    const printedVowels: Partial<Record<Edition, string>> = {};
    for (const edition of Object.keys(paths) as Edition[]) {
      const [surah, ayah] = entry!.reference[edition];
      const row = editions[edition].find(value => (value.sura_no ?? value.sora) === surah && value.aya_no === ayah);
      expect(row, `${spec.id}/${edition}`).toBeDefined();
      const words = row!.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
      const index = typeof spec.index === "number" ? spec.index : spec.index[edition];
      const word = words[index]!;
      expect(word, `${spec.id}/${edition}`).toBeDefined();
      const key = word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");
      expect.soft(key, `${spec.id}/${edition}`).toMatch(spec.key);
      if (spec.letter) {
        const target = (spec.first ? word : [...word].reverse()).find(letter => letter.base === spec.letter);
        expect(target, `${spec.id}/${edition}`).toBeDefined();
        const observed = vowel(target!);
        printedVowels[edition] = observed;
        if (edition !== "susi") expect.soft(observed, `${spec.id}/${edition}`).toBe(edition === "duri" ? spec.duriVowel : spec.hafsVowel);
        if (spec.daggerContrast && edition !== "susi") expect.soft(target!.marks.includes("\u0670"), `${spec.id}/${edition} long alif`).toBe(edition === "duri");
        if (spec.shaddaContrast && edition !== "susi") expect.soft(target!.marks.includes("\u0651"), `${spec.id}/${edition} shadda`).toBe(edition === spec.shaddaContrast);
      }
      references[edition] = { surah, ayah, index };
    }
    audit.push({ id: spec.id, references, printedVowels });
  }
  if (process.env.ABU_AMR_WRITE_FARSH_606_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/farsh-606-720-audit.json", JSON.stringify({
    status: "Source-selected named examples only; Susi's observed vowels can be absent because the print marks a merger. Equal skeletons do not prove other words.",
    source: "al-Shatibiyyah 606–720 with al-Wafi", observations: audit,
  }) + "\n");
});
