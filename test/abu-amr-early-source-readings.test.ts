import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_USUL } from "../src/riwayat/abu-amr/selected-usul.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Spec = { id: string; surah: number; word: string; previous?: string; next?: string; vowelBase?: string; vowel?: string; hafsVowel?: string };
const specs: readonly Spec[] = [
  { id: "hatta-yaqula-al-rasul", surah: 2, word: "يقول", previous: "حتي", next: "الرسول", vowelBase: "ل", vowel: "\u064e" },
  { id: "la-aanatakum-baqara", surah: 2, word: "لاعنتكم" },
  { id: "illa-an-yakhafa", surah: 2, word: "يخافا", previous: "ان", vowelBase: "ي", vowel: "\u064e" },
  { id: "asaytum-baqara-qital", surah: 2, word: "عسيتم", previous: "هل", vowelBase: "س", vowel: "\u064e" },
  { id: "asaytum-baqara-qital", surah: 47, word: "عسيتم", previous: "فهل", vowelBase: "س", vowel: "\u064e" },
  { id: "lawla-dafu-allah", surah: 2, word: "دفع", previous: "ولولا", next: "الله", vowelBase: "د", vowel: "\u064e" },
  { id: "lawla-dafu-allah", surah: 22, word: "دفع", previous: "ولولا", next: "الله", vowelBase: "د", vowel: "\u064e" },
  { id: "lam-yatasannah-baqara", surah: 2, word: "يتسنه", previous: "لم" },
  { id: "an-tadilla-baqara", surah: 2, word: "ان", next: "تضل", vowelBase: "ا", vowel: "\u064e" },
  { id: "tijaratun-an-taradin-nisa", surah: 4, word: "تجرة", next: "عن", vowelBase: "ة", vowel: "\u064c", hafsVowel: "\u064b" },
  { id: "wadaat-imran", surah: 3, word: "وضعت", previous: "بما", vowelBase: "ع", vowel: "\u064e" },
  { id: "anni-akhluqu-hamza-imran", surah: 3, word: "اني", next: "اخلق", vowelBase: "ا", vowel: "\u064e" },
  { id: "yubashshiru-named", surah: 3, word: "يبشرك", next: "بيحيي", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 3, word: "يبشرك", next: "بكلمة", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 17, word: "ويبشر", next: "المومنين", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 18, word: "ويبشر", next: "المومنين", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 9, word: "يبشرهم", next: "ربهم", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 19, word: "نبشرك", next: "بغلم", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 19, word: "لتبشر", next: "به", vowelBase: "ش", vowel: "\u0651" },
  { id: "yubashshiru-named", surah: 15, word: "نبشرك", next: "بغلم", vowelBase: "ش", vowel: "\u0651" },
  { id: "tayran-imran-maida", surah: 3, word: "طيرا", next: "باذن", vowelBase: "ط", vowel: "\u064e" },
  { id: "tayran-imran-maida", surah: 5, word: "طيرا", next: "باذني", vowelBase: "ط", vowel: "\u064e" },
  { id: "hajj-al-bayt-imran", surah: 3, word: "حج", next: "البيت", vowelBase: "ح", vowel: "\u064e", hafsVowel: "\u0650" },
  { id: "wa-sariu-imran", surah: 3, word: "وسارعوا", next: "الي" },
  { id: "qarh-imran-three", surah: 3, word: "قرح", previous: "يمسسكم", vowelBase: "ق", vowel: "\u064e" },
  { id: "qarh-imran-three", surah: 3, word: "قرح", previous: "القوم", vowelBase: "ق", vowel: "\u064e" },
  { id: "qarh-imran-three", surah: 3, word: "القرح", previous: "اصابهم", vowelBase: "ق", vowel: "\u064e" },
  { id: "an-yaghulla-imran", surah: 3, word: "يغل", previous: "ان", vowelBase: "ي", vowel: "\u064e" },
  { id: "nisyan-maryam", surah: 19, word: "نسيا", previous: "وكنت", next: "منسيا", vowelBase: "ن", vowel: "\u0650", hafsVowel: "\u064e" },
  { id: "sukara-hajj-two", surah: 22, word: "سكري", previous: "الناس", vowelBase: "س", vowel: "\u064f" },
  { id: "sukara-hajj-two", surah: 22, word: "بسكري", previous: "هم", vowelBase: "س", vowel: "\u064f" },
  { id: "judhadhan-anbiya", surah: 21, word: "جذذا", next: "الا", vowelBase: "ج", vowel: "\u064f" },
  { id: "yusayyirukum-yunus", surah: 10, word: "يسيركم", previous: "الذي", vowelBase: "ي", vowel: "\u064f" },
  { id: "wa-li-sulaymana-al-riha-saba", surah: 34, word: "الريح", previous: "ولسليمن", vowelBase: "ح", vowel: "\u064e" },
  { id: "fa-makutha-naml", surah: 27, word: "فمكث", next: "غير", vowelBase: "ك", vowel: "\u064f", hafsVowel: "\u064e" },
  { id: "mufratuna-nahl", surah: 16, word: "مفرطون", previous: "وانهم", vowelBase: "ر", vowel: "\u064e" },
  { id: "layuzliqunaka-qalam", surah: 68, word: "ليزلقونك", next: "بابصرهم", vowelBase: "ي", vowel: "\u064f" },
  { id: "bariqa-al-basaru-qiyama", surah: 75, word: "برق", previous: "فاذا", next: "البصر", vowelBase: "ر", vowel: "\u0650" },
  { id: "faqadarna-mursalat", surah: 77, word: "فقدرنا", next: "فنعم", vowelBase: "د", vowel: "\u064e" },
  { id: "lamma-sabaru-sajda", surah: 32, word: "لما", next: "صبروا", vowelBase: "م", vowel: "\u0651" },
];
const farshIds = [
  "hatta-yaqula-al-rasul", "la-aanatakum-baqara", "illa-an-yakhafa", "asaytum-baqara", "asaytum-qital",
  "lawla-dafu-baqara", "lawla-dafu-hajj", "lam-yatasannah-baqara", "an-tadilla-baqara", "tijaratun-an-taradin-nisa",
  "wadaat-imran", "anni-akhluqu-hamza-imran", "yubashshiru-yahya-imran", "yubashshiru-bikalima-imran",
  "yubashshiru-muminin-isra", "yubashshiru-muminin-kahf", "yubashshiru-rabbuhum-tawba", "nubashshiruka-maryam",
  "litubashshira-maryam", "nubashshiruka-hijr",
  "tayran-imran", "tayran-maida", "hajj-al-bayt-imran", "wa-sariu-imran", "qarh-yamsaskum-imran",
  "qarh-qawm-imran", "qarh-asabahum-imran", "an-yaghulla-imran",
  "nisyan-maryam", "sukara-hajj-first", "sukara-hajj-second", "judhadhan-anbiya", "yusayyirukum-yunus",
  "wa-li-sulaymana-al-riha-saba", "fa-makutha-naml", "mufratuna-nahl", "layuzliqunaka-qalam",
  "bariqa-al-basaru-qiyama", "faqadarna-mursalat", "lamma-sabaru-sajda",
] as const;
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) out.push({ base: char, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += char;
  }
  return out;
}
const key = (word: Letter[] | undefined) => word?.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي") ?? "";

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates finite source readings in each edition and checks their printed vowels", () => {
  const audit: { id: string; edition: Edition; reference: readonly number[]; lines: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const [specIndex, spec] of specs.entries()) {
      const source = SELECTED_USUL.find(entry => entry.id === spec.id);
      expect(source).toBeDefined();
      const matches = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => {
        const words = row.aya_text.split(/\s+/u).map(letters).filter(word => word.length);
        return words.flatMap((word, index) => key(word) === spec.word && (!spec.previous || key(words[index - 1]) === spec.previous) && (!spec.next || key(words[index + 1]) === spec.next) ? [{ row, word, index }] : []);
      });
      expect(matches, `${spec.id}/${spec.surah}/${edition}`).toHaveLength(1);
      const match = matches[0]!;
      const tableEntry = SELECTED_FARSH.find(entry => entry.id === farshIds[specIndex]);
      expect(tableEntry?.reference[edition]).toEqual([spec.surah, match.row.aya_no]);
      expect(tableEntry?.lines).toEqual(source!.lines);
      if (spec.vowelBase) expect(match.word.find(letter => letter.base === spec.vowelBase)?.marks, `${spec.id}/${edition}`).toContain(edition === "hafs" && spec.hafsVowel ? spec.hafsVowel : spec.vowel);
      audit.push({ id: spec.id, edition, reference: [spec.surah, match.row.aya_no, match.index], lines: source!.lines });
    }
  }
  if (process.env.ABU_AMR_WRITE_EARLY_SOURCE_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/early-source-readings-audit.json", JSON.stringify({
    status: "Source-named finite readings, with edition-specific references and print comparisons; this does not enumerate their general families.",
    source: "al-Shatibiyyah 506–575 with al-Wafi", audit,
  }) + "\n");
});
