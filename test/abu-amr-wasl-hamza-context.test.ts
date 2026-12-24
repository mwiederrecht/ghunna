import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { waslInitialSakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";
import { REVIEWED_WASL_HAMZA_CONTEXTS } from "../src/riwayat/abu-amr/wasl-hamza-context.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Ref = { surah: number; ayah: number; index: number };
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) result.push({ base: char, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += char;
  }
  return result;
}
const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");
const previous = ["الذي", "الهدي", "يصلح", "او", "يقول", "فرعون", "الملك", "الملك", "قال", "قالوا", "السموت"];
const lexemes: Record<string, string> = { utumin: "اوتمن", itina: "ايتنا", ituni: "ايتوني", idhan: "ايذن" };
const replacement = { a: "alif", i: "ya", u: "waw" } as const;

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks the source-reviewed waṣl contexts without choosing sounds from the print", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([edition, path]) => {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    return [edition, new Map(rows.map(row => [`${row.sura_no ?? row.sora}:${row.aya_no}`, row.aya_text.split(/\s+/u).map(letters).filter(word => word.length)]))];
  })) as Record<keyof typeof paths, Map<string, Letter[][]>>;
  const residual = JSON.parse(readFileSync("src/riwayat/abu-amr/reviewed-residuals.json", "utf8")) as { unresolved: { duriSusi: { weak: { duri: Ref; susi: Ref }[] } } };
  const audit: { ref: readonly number[]; lexeme: string; connectedSusi: string; startBoth: string; print: string }[] = [];
  expect(REVIEWED_WASL_HAMZA_CONTEXTS).toHaveLength(11);
  for (const [index, site] of REVIEWED_WASL_HAMZA_CONTEXTS.entries()) {
    const [surah, ayah, wordIndex] = site.ref;
    const d = editions.duri.get(`${surah}:${ayah}`), s = editions.susi.get(`${surah}:${ayah}`);
    expect(d?.[wordIndex]).toBeDefined();
    expect(s?.[wordIndex]).toBeDefined();
    expect(key(d![wordIndex - 1]!), site.grammar).toBe(previous[index]);
    expect(key(d![wordIndex]!)).toBe(lexemes[site.lexeme]);
    expect(key(s![wordIndex]!)).toBe(lexemes[site.lexeme]);
    expect(residual.unresolved.duriSusi.weak.some(pair => pair.duri.surah === surah && pair.duri.ayah === ayah && pair.duri.index === wordIndex && pair.susi.surah === surah && pair.susi.ayah === ayah && pair.susi.index === wordIndex)).toBe(true);
    const connected = waslInitialSakinHamza({ transmitter: "susi", boundary: "connected", audiblePrecedingVowel: site.connectedVowel });
    expect(connected).toMatchObject({ treatment: "replace", replacement: replacement[site.connectedVowel] });
    expect(waslInitialSakinHamza({ transmitter: "duri", boundary: "connected", audiblePrecedingVowel: site.connectedVowel })).toMatchObject({ treatment: "not-applicable" });
    for (const transmitter of ["duri", "susi"] as const)
      expect(waslInitialSakinHamza({ transmitter, boundary: "fresh-start", audiblePrecedingVowel: site.startVowel })).toMatchObject({ treatment: "replace", replacement: replacement[site.startVowel] });
    // The printed post-waṣl spelling can describe the fresh start even where
    // the connected reading uses a different vowel. It is comparison evidence.
    audit.push({ ref: site.ref, lexeme: site.lexeme, connectedSusi: replacement[site.connectedVowel], startBoth: replacement[site.startVowel],
      print: s![wordIndex]![1]!.marks.includes("\u0654") ? "hamza-mark-retained" : "hamza-mark-absent" });
  }
  if (process.env.ABU_AMR_WRITE_WASL_CONTEXT_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/wasl-hamza-context-audit.json", JSON.stringify({
    status: "Source and grammatical context select the two outcomes; print is comparison evidence. Other sounds and the complete weak alignments remain open.",
    source: "al-Shatibiyyah 214–217 and 225 with al-Wafi; al-Budur al-Zahira on al-Baqara 2:283, al-Anam 6:71 and Yunus 10:15 and 10:79", audit,
  }) + "\n");
});
