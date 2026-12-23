import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF, ALEF_HAMZA_ABOVE, BASE_LETTERS, YEH_HAMZA } from "../src/chars.js";
import type { Letter, Word } from "../src/tokenizer.js";
import { alignThreeEditions, type ReferencedWord } from "../src/riwayat/abu-amr/alignment-ledger.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
type AuditRow = { id: string; lines: number[]; refs: Record<keyof typeof paths, Ref[]> };
type Site = { id: string; lines: readonly number[]; refs: Record<keyof typeof paths, Ref> };
function sourceSites(): Site[] {
  const nisa = (JSON.parse(readFileSync("src/riwayat/abu-amr/nisa-patterns-audit.json", "utf8")) as { audit: AuditRow[] }).audit;
  const baqara = (JSON.parse(readFileSync("src/riwayat/abu-amr/baqara-patterns-audit.json", "utf8")) as { audit: AuditRow[] }).audit;
  const selected = [...nisa, ...baqara.filter(item => !["buyut", "buyut-wherever", "turjau-al-umur"].includes(item.id))];
  const sites: Site[] = [];
  for (const row of selected) for (let i = 0; i < row.refs.duri.length; i++) {
    // The first singular yusi has the same reading in Hafs.
    if (row.id === "yusi-baha-aw-dayn" && i === 0) continue;
    sites.push({ id: row.id, lines: row.lines, refs: { duri: row.refs.duri[i]!, susi: row.refs.susi[i]!, hafs: row.refs.hafs[i]! } });
  }
  const tanzil = JSON.parse(readFileSync("src/riwayat/abu-amr/tanzil-print-audit.json", "utf8")) as { examples: { id: string; refs: Record<keyof typeof paths, Ref> }[] };
  for (const row of tanzil.examples) {
    if (["hijr-malaika", "hijr-illa", "anam-aya"].includes(row.id)) continue;
    sites.push({ id: row.id, lines: row.id.startsWith("isra") ? [468, 469] : [470], refs: row.refs });
  }
  const recurring = JSON.parse(readFileSync("src/riwayat/abu-amr/recurring-farsh-audit.json", "utf8")) as {
    editions: Record<keyof typeof paths, { ukulFeminine: Ref[]; rabwa: Ref[] }>;
  };
  for (const [kind, line] of [["ukulFeminine", 524], ["rabwa", 525]] as const)
    for (let i = 0; i < recurring.editions.duri[kind].length; i++) sites.push({ id: kind, lines: [line], refs: {
      duri: recurring.editions.duri[kind][i]!, susi: recurring.editions.susi[kind][i]!, hafs: recurring.editions.hafs[kind][i]!,
    } });
  return sites;
}
function readSurah(rows: readonly Row[], surah: number): ReferencedWord[] {
  const result: ReferencedWord[] = [];
  for (const row of rows.filter(item => (item.sura_no ?? item.sora) === surah)) {
    let index = 0;
    for (const spelling of row.aya_text.split(/[\s\u00a0]+/u)) {
      const letters: Letter[] = [];
      let pos = 0;
      const add = (base: number) => letters.push({ base, start: pos, end: pos + 1, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null, ortho: [], hints: [] });
      for (const ch of spelling) {
        const cp = ch.codePointAt(0)!;
        if (cp === 0x0622) { add(ALEF_HAMZA_ABOVE); add(ALEF); }
        else if (cp === 0x066e) add(YEH_HAMZA);
        else if (BASE_LETTERS.has(cp)) add(cp);
        pos++;
      }
      if (!letters.length) continue;
      const word: Word = { letters, start: 0, end: pos, index };
      result.push({ surah, ayah: row.aya_no, index: index++, word });
    }
  }
  return result;
}
const equal = (a: Ref, b: Ref) => a.surah === b.surah && a.ayah === b.ayah && a.index === b.index;

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks source-identified sound differences against the three-way skeletal ledger", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
  const sites = sourceSites();
  expect(sites).toHaveLength(23);
  const bySurah = new Map<number, ReturnType<typeof alignThreeEditions>>();
  for (const surah of new Set(sites.map(site => site.refs.duri.surah)))
    bySurah.set(surah, alignThreeEditions(readSurah(editions.duri, surah), readSurah(editions.susi, surah), readSurah(editions.hafs, surah)));
  const results = sites.map(site => {
    const match = bySurah.get(site.refs.duri.surah)!.pivot.find(row => equal(row.word, site.refs.duri));
    expect(match, `${site.id}: Duri anchor`).toBeDefined();
    const status = (edition: "susi" | "hafs") => {
      const candidate = match![edition];
      return candidate && equal(candidate.word, site.refs[edition]) ? candidate.strength : "unresolved-correspondence";
    };
    return { ...site, alignment: { susi: status("susi"), hafs: status("hafs") } };
  });
  expect(results.some(result => result.alignment.hafs === "exact")).toBe(true);
  if (process.env.ABU_AMR_WRITE_PATTERN_ALIGNMENTS === "1") writeFileSync("src/riwayat/abu-amr/pattern-alignment-audit.json", JSON.stringify({
    status: "Source-identified examples only; an exact skeleton does not prove equal reading, and other exact matches remain unreviewed.", sites: results,
  }) + "\n");
});
