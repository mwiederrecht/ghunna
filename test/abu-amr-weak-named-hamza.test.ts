import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { sakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
type Letter = { base: string; marks: string };
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
const skeleton = (word: Letter[]) => word.map(item => item.base).join("").replace(/ٱ/gu, "ا");
const vowel = (marks: string) => marks.includes("\u064e") ? "a" : marks.includes("\u0650") ? "i" : marks.includes("\u064f") ? "u" : null;

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("records silent-hamza contributions in selected weak lexical families", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([edition, path]) => {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    return [edition, new Map(rows.map(row => [`${row.sura_no ?? row.sora}:${row.aya_no}`, row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(w => w.length)]))];
  })) as Record<keyof typeof paths, Map<string, Letter[][]>>;
  const residual = JSON.parse(readFileSync("src/riwayat/abu-amr/reviewed-residuals.json", "utf8")) as { unresolved: { duriSusi: { weak: { duri: Ref; susi: Ref }[] } } };
  const sites: { duri: Ref; susi: Ref; family: string; replacement: string; susiPrint: string }[] = [];
  for (const pair of residual.unresolved.duriSusi.weak) {
    const d = editions.duri.get(`${pair.duri.surah}:${pair.duri.ayah}`)?.[pair.duri.index];
    const s = editions.susi.get(`${pair.susi.surah}:${pair.susi.ayah}`)?.[pair.susi.index];
    if (!d || !s || skeleton(d) !== skeleton(s)) continue;
    const key = skeleton(d);
    // The family classifiers identify source-named stems, with no use of
    // Susi's marks. They do not certify other differences within the word.
    const family = key.includes("بيس") ? "bisa" : key.includes("شيت") ? "shita" :
      /جي(?:ت|ن)/u.test(key) ? "jita-jina" : /[يتنم]وت/u.test(key) ? "uti" :
      /[يتن]وخذ/u.test(key) ? "yukhadh" : /[يتن]ومر/u.test(key) ? "yumaru" :
      key.includes("يولون") ? "yulun" : null;
    if (!family) continue;
    const hamza = d.findIndex((letter, i) => i > 0 && letter.marks.includes("\u0654") && /[\u0652\u06e1]/u.test(letter.marks) && !["ا", "ٱ"].includes(d[i - 1]!.base) && vowel(d[i - 1]!.marks) !== null);
    if (hamza < 0) continue;
    const v = vowel(d[hamza - 1]!.marks)!;
    const expected = { a: "ا", i: "ي", u: "و" }[v];
    if (d[hamza]!.base !== expected) continue;
    const result = sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: v, classification: "ordinary", secondOfTwoHamzasInOneWord: false });
    expect(result.treatment).toBe("replace");
    if (result.treatment !== "replace") throw new Error("source classification unexpectedly failed");
    sites.push({ ...pair, family, replacement: result.replacement, susiPrint: s[hamza]!.marks.includes("\u0654") ? "hamza-mark-retained" : "hamza-mark-absent" });
  }
  expect(sites.length).toBeGreaterThan(0);
  const counts: Record<string, number> = {};
  for (const site of sites) counts[site.family] = (counts[site.family] ?? 0) + 1;
  if (process.env.ABU_AMR_WRITE_WEAK_NAMED_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/weak-named-hamza-audit.json", JSON.stringify({
    status: "Hamza contribution only; weak pairs remain unresolved for all other sounds. Classifiers are restricted candidates, not a complete lexical census.",
    source: "al-Shatibiyyah 214–217 and 222–223 with al-Wafi", counts, sites,
  }) + "\n");
});
