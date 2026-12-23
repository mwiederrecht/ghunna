import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { greatIdgham } from "../src/riwayat/abu-amr/great-idgham.js";
import { YUADHDHIBU_MAN_YASHA_SCOPES, YUADHDHIBU_MAN_YASHA_SITES } from "../src/riwayat/abu-amr/great-idgham-sites.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Site = { surah: number; ayah: number; firstIndex: number; secondIndex: number; firstVowel: boolean; secondShadda: boolean };
function letters(word: string): { base: string; marks: string }[] {
  const out: { base: string; marks: string }[] = [];
  for (const c of word) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function findSites(rows: Row[]): Site[] {
  const found: Site[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    if (!YUADHDHIBU_MAN_YASHA_SCOPES.some(scope => scope.surah === surah)) continue;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    const key = (i: number) => words[i]?.map(letter => letter.base).join("") ?? "";
    for (let i = 0; i + 2 < words.length; i++) {
      if (!key(i).endsWith("يعذب") || key(i + 1) !== "من" || !key(i + 2).startsWith("يشا")) continue;
      const first = words[i]!.at(-1)!, second = words[i + 1]![0]!;
      found.push({ surah, ayah: row.aya_no, firstIndex: i, secondIndex: i + 1,
        firstVowel: /[\u064e\u064f\u0650]/u.test(first.marks), secondShadda: second.marks.includes("\u0651") });
    }
  }
  return found;
}

describe("source-counted yuadhdhibu man yasha junctions", () => {
  it("uses great idgham only for Susi on this route", () => {
    const common = { boundary: "between-words", connected: true, first: "ب", second: "م", firstVowel: "u", secondVowel: "a", before: "moving", firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: "yuadhdhibu-man-yasha" } as const;
    expect(greatIdgham({ ...common, transmitter: "susi" })).toMatchObject({ kind: "reading", readings: ["idgham"], lines: [153] });
    expect(greatIdgham({ ...common, transmitter: "duri" })).toMatchObject({ kind: "none" });
  });
  it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates all five and compares each edition's print", () => {
    const sites = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, findSites(JSON.parse(readFileSync(path, "utf8")) as Row[])])) as Record<Edition, Site[]>;
    for (const edition of Object.keys(paths) as Edition[]) {
      expect(sites[edition]).toHaveLength(5);
      for (const scope of YUADHDHIBU_MAN_YASHA_SCOPES) expect(sites[edition].filter(site => site.surah === scope.surah)).toHaveLength(scope.count);
      expect(sites[edition].map(site => [site.surah, site.ayah, site.firstIndex])).toEqual(YUADHDHIBU_MAN_YASHA_SITES.map(site => site[edition]));
    }
    expect(sites.susi.every(site => !site.firstVowel && site.secondShadda)).toBe(true);
    expect(sites.duri.every(site => site.firstVowel && !site.secondShadda)).toBe(true);
    if (process.env.ABU_AMR_WRITE_YUADHDHIB_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/yuadhdhib-print-audit.json", JSON.stringify({
      status: "Source-counted sites; printed marks are external comparison evidence and do not select the rule.",
      source: "al-Shatibiyyah 153 with al-Wafi", countsByFirstLetter: { "ب": 5 }, editions: sites,
    }) + "\n");
  });
});
