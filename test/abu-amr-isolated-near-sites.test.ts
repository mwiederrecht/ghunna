import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { greatIdgham } from "../src/riwayat/abu-amr/great-idgham.js";
import { ISOLATED_NEAR_SITES, NAMED_IDENTICAL_SITES } from "../src/riwayat/abu-amr/great-idgham-sites.js";
const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
function letters(word: string): { base: string; marks: string }[] {
  const out: { base: string; marks: string }[] = [];
  for (const c of word) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function verseWords(text: string): string[] {
  return text.replace(/[\s\u00a0]+[\u0660-\u0669]+\s*$/u, "").split(/[\s\u00a0]+/u).filter(word => letters(word).length > 0);
}
describe("source-counted isolated near-letter sites", () => {
  it("reproduces the cited isolated cases and keeps the two-way site", () => {
    expect(ISOLATED_NEAR_SITES).toHaveLength(12);
    const counts = new Map<string, number>();
    for (const site of ISOLATED_NEAR_SITES) {
      counts.set(site.first, (counts.get(site.first) ?? 0) + 1);
      const result = greatIdgham({ transmitter: "susi", boundary: "between-words", connected: true,
        first: site.first, second: site.second, firstVowel: site.firstVowel, secondVowel: site.secondVowel,
        before: site.before, firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: site.lexicalCase });
      expect(result).toMatchObject({ kind: "reading", readings: site.readings });
      expect(result.lines).toContain(site.line);
    }
    expect(Object.fromEntries(counts)).toEqual({ "ح": 1, "ج": 2, "ش": 1, "ض": 1, "س": 2, "ث": 2, "ذ": 3 });
    expect(ISOLATED_NEAR_SITES.find(site => site.id === "ras-shayban")?.readings).toEqual(["idgham", "izhar"]);
  });
  it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks all reference anchors and records Susi print observations", () => {
    const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
    const observations: { id: string; firstHasVowel: boolean; secondHasShadda: boolean }[] = [];
    for (const site of ISOLATED_NEAR_SITES) {
      for (const edition of ["duri", "susi", "hafs"] as const) {
        const words = site.reference[edition].map(([surah, ayah, index]) => {
          const row = editions[edition].find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
          expect(row).toBeDefined();
          return verseWords(row!.aya_text)[index]!;
        });
        const first = letters(words[0]!).at(-1)!;
        const second = letters(words[1]!)[0]!;
        expect(first.base).toBe(site.first);
        expect(second.base).toBe(site.second);
        if (edition === "susi") observations.push({ id: site.id, firstHasVowel: /[\u064e\u064f\u0650]/u.test(first.marks), secondHasShadda: second.marks.includes("\u0651") });
      }
    }
    expect(observations).toHaveLength(12);
    expect(observations.every(item => !item.firstHasVowel && item.secondHasShadda)).toBe(true);
    console.info("Susi print observations at isolated near-letter sites:", observations);
    if (process.env.ABU_AMR_WRITE_ISOLATED_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/isolated-near-print-audit.json", JSON.stringify({
      status: "External print observations only; rule decisions come from al-Wafi and the resolved reading, not these signs.",
      source: "al-Shatibiyyah 139, 141–143 and 149 with al-Wafi", observations,
    }) + "\n");
  });
});

describe("named identical-letter junctions", () => {
  it("preserves their source readings and exceptional iẓhār", () => {
    expect(NAMED_IDENTICAL_SITES).toHaveLength(13);
    for (const site of NAMED_IDENTICAL_SITES) {
      const result = greatIdgham({ transmitter: "susi", boundary: "between-words", connected: true,
        first: site.first, second: site.second, firstVowel: site.firstVowel, secondVowel: site.secondVowel,
        before: site.before, firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: site.lexicalCase });
      if (site.lexicalCase === "yahzunka-kufruhu") expect(result).toMatchObject({ kind: "none", lines: [122] });
      else expect(result).toMatchObject({ kind: "reading", readings: site.readings });
    }
    expect(NAMED_IDENTICAL_SITES.filter(site => site.id.startsWith("al-lut"))).toHaveLength(4);
    expect(NAMED_IDENTICAL_SITES.filter(site => site.id.startsWith("huwa-sakin-ha"))).toHaveLength(3);
    const byLetter = new Map<string, number>();
    for (const site of NAMED_IDENTICAL_SITES) byLetter.set(site.first, (byLetter.get(site.first) ?? 0) + 1);
    expect(Object.fromEntries(byLetter)).toEqual({ "ك": 2, "غ": 1, "ل": 5, "م": 2, "و": 3 });
    expect(NAMED_IDENTICAL_SITES.filter(site => site.readings.length === 2)).toHaveLength(3);
    expect(NAMED_IDENTICAL_SITES.filter(site => site.readings.length === 1 && site.readings[0] === "izhar")).toHaveLength(1);
  });
  it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks all edition anchors and compares Susi print as outside evidence", () => {
    const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
    const observations: { id: string; firstHasVowel: boolean; secondHasShadda: boolean }[] = [];
    for (const site of NAMED_IDENTICAL_SITES) for (const edition of ["duri", "susi", "hafs"] as const) {
      const words = site.reference[edition].map(([surah, ayah, index]) => {
        const row = editions[edition].find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
        expect(row).toBeDefined();
        return verseWords(row!.aya_text)[index]!;
      });
      const first = letters(words[0]!).at(-1)!, second = letters(words[1]!)[0]!;
      expect(first.base).toBe(site.first);
      expect(second.base).toBe(site.second);
      if (edition === "susi") observations.push({ id: site.id, firstHasVowel: /[\u064e\u064f\u0650]/u.test(first.marks), secondHasShadda: second.marks.includes("\u0651") });
    }
    expect(observations).toHaveLength(NAMED_IDENTICAL_SITES.length);
    expect(observations.find(item => item.id === "yahzunka-kufruhu")).toMatchObject({ firstHasVowel: true, secondHasShadda: false });
    expect(observations.filter(item => item.id !== "yahzunka-kufruhu").every(item => !item.firstHasVowel && item.secondHasShadda)).toBe(true);
    console.info("Susi print at named identical-letter sites:", observations);
    if (process.env.ABU_AMR_WRITE_NAMED_IDENTICAL_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/named-identical-print-audit.json", JSON.stringify({
      status: "External print observations only; the source and resolved sounds determine the readings.",
      source: "al-Shatibiyyah 122–130 with al-Wafi", observations,
    }) + "\n");
  });
});
