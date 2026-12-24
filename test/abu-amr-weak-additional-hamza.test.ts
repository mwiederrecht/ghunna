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
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) out.push({ base: char, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += char;
  }
  return out;
}
const skeleton = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا");
/** Source lexical identities supply the vowel, root hamza and its position.
 * Printed marks are not used to decide whether a rule applies. */
const families: readonly { id: string; pattern: RegExp; offset: number; vowel: "i" | "u" }[] = [
  { id: "yufaku", pattern: /[يت]وفك/u, offset: 1, vowel: "u" },
  { id: "yudha", pattern: /[يتن]وذ/u, offset: 1, vowel: "u" },
  { id: "shina", pattern: /شينا/u, offset: 1, vowel: "i" },
  { id: "ruya", pattern: /رءيا/u, offset: 1, vowel: "u" },
  { id: "dhib", pattern: /ذيب/u, offset: 1, vowel: "i" },
  { id: "lulu", pattern: /لولو/u, offset: 1, vowel: "u" },
  { id: "bir", pattern: /بير/u, offset: 1, vowel: "i" },
  { id: "sulaka", pattern: /سولك/u, offset: 1, vowel: "u" },
  { id: "yuthiru", pattern: /[يتن]وثر/u, offset: 1, vowel: "u" },
  { id: "mulita", pattern: /مليت/u, offset: 2, vowel: "i" },
];

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks further source-identified silent-hamza families among weak pairs", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([edition, path]) => {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    return [edition, new Map(rows.map(row => [`${row.sura_no ?? row.sora}:${row.aya_no}`, row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length)]))];
  })) as Record<keyof typeof paths, Map<string, Letter[][]>>;
  const residual = JSON.parse(readFileSync("src/riwayat/abu-amr/reviewed-residuals.json", "utf8")) as { unresolved: { duriSusi: { weak: { duri: Ref; susi: Ref }[] } } };
  const sites: { duri: Ref; susi: Ref; family: string; replacement: string; susiPrint: string }[] = [];
  for (const pair of residual.unresolved.duriSusi.weak) {
    const d = editions.duri.get(`${pair.duri.surah}:${pair.duri.ayah}`)?.[pair.duri.index];
    const s = editions.susi.get(`${pair.susi.surah}:${pair.susi.ayah}`)?.[pair.susi.index];
    if (!d || !s) continue;
    const key = skeleton(d);
    const susiKey = skeleton(s);
    if (key !== susiKey && key.replace("رءيا", "ريا") !== susiKey) continue;
    const identity = families.map(family => ({ family, match: family.pattern.exec(key) })).find(item => item.match);
    if (!identity) continue;
    const { family, match } = identity;
    const hamza = match!.index + family.offset;
    const result = sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: family.vowel, classification: "ordinary", secondOfTwoHamzasInOneWord: false });
    expect(result.treatment).toBe("replace");
    if (result.treatment !== "replace") throw new Error("source classification unexpectedly failed");
    // Print evidence is compared after the source identity has selected it.
    expect(d[hamza]!.base === "ء" || d[hamza]!.marks.includes("\u0654"), `${family.id}/${key}/${pair.duri.surah}:${pair.duri.ayah}`).toBe(true);
    expect(/[\u0652\u06e1]/u.test(d[hamza]!.marks)).toBe(true);
    expect(d[hamza - 1]!.marks).toContain(family.vowel === "i" ? "\u0650" : "\u064f");
    const susiPrint = family.id === "ruya" && s[hamza - 1]!.marks.includes("\u06e5") ? "small-waw-on-preceding-letter"
      : s[hamza]?.marks.includes("\u0654") ? "hamza-mark-retained" : "hamza-mark-absent";
    sites.push({ ...pair, family: family.id, replacement: result.replacement, susiPrint });
  }
  expect(sites.length).toBeGreaterThan(0);
  const counts: Record<string, number> = {};
  for (const site of sites) counts[site.family] = (counts[site.family] ?? 0) + 1;
  if (process.env.ABU_AMR_WRITE_WEAK_ADDITIONAL_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/weak-additional-hamza-audit.json", JSON.stringify({
    status: "Hamza contribution only; weak pairs remain open for all other sounds. These lexical families do not constitute a complete morphological census.",
    source: "al-Shatibiyyah 214–217 with al-Wafi", counts, sites,
  }) + "\n");
});
