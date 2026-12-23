import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { OPTIONAL_TA_NEAR_SCOPES } from "../src/riwayat/abu-amr/great-idgham-sites.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Found = { surah: number; ayah: number; index: number; nextIndex: number; firstHasVowel: boolean; secondHasShadda: boolean };
type Scope = typeof OPTIONAL_TA_NEAR_SCOPES[number];
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function matches(scope: Scope, word: string, next: string): boolean {
  switch (scope.lexicalCase) {
    case "after-tawrat-thumma": return word.includes("تور") && next.startsWith("ثم");
    case "zakat-thumma": return word.includes("زك") && next.startsWith("ثم");
    case "ati-dha": return word.endsWith("ات") && next.startsWith("ذ");
    case "tati-taifatun": return word.endsWith("ات") && next.startsWith("ط");
    case "jiti-shayan": return word.endsWith("يت") && next.startsWith("ش");
  }
}
function find(rows: Row[], scope: Scope): Found[] {
  const out: Found[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    if (surah !== scope.surah) continue;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    const key = (i: number) => words[i]?.map(letter => letter.base).join("").replace(/ٱ/gu, "ا") ?? "";
    for (let i = 0; i + 1 < words.length; i++) if (matches(scope, key(i), key(i + 1))) {
      const first = words[i]!.at(-1)!, second = words[i + 1]![0]!;
      expect(["ت", "ة"]).toContain(first.base);
      expect(second.base).toBe(scope.second);
      out.push({ surah, ayah: row.aya_no, index: i, nextIndex: i + 1,
        firstHasVowel: /[\u064e\u064f\u0650]/u.test(first.marks), secondHasShadda: second.marks.includes("\u0651") });
    }
  }
  return out;
}
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates the six source-named optional ta junctions", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
  const sites = OPTIONAL_TA_NEAR_SCOPES.map(scope => {
    const refs = Object.fromEntries((Object.keys(paths) as (keyof typeof paths)[]).map(edition => {
      const found = find(editions[edition], scope);
      expect(found, `${scope.lexicalCase}/${scope.surah}/${edition}`).toHaveLength(scope.count);
      return [edition, found[0]];
    }));
    return { lexicalCase: scope.lexicalCase, lines: [146, 147, 148], readings: ["idgham", "izhar"], refs };
  });
  if (process.env.ABU_AMR_WRITE_OPTIONAL_TA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/optional-ta-print-audit.json", JSON.stringify({
    status: "The source supplies both readings; printed signs are external comparison evidence only.", source: "al-Shatibiyyah 146–148 with al-Wafi", sites,
  }) + "\n");
});
