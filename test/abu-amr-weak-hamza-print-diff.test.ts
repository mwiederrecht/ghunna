import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
type Site = { duri: Ref; susi: Ref; family?: string };
const sourcePaths = ["src/riwayat/abu-amr/weak-iman-hamza-audit.json", "src/riwayat/abu-amr/weak-named-hamza-audit.json"];
const refKey = (ref: Ref) => `${ref.surah}:${ref.ayah}:${ref.index}`;

it.skipIf(paths.some(path => !existsSync(path)))("separates the known silent-hamza print change from other written changes", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const rows = editions.map(edition => new Map(edition.map(row => [`${row.sura_no ?? row.sora}:${row.aya_no}`, row])));
  const word = (edition: number, ref: Ref) => {
    const row = rows[edition]!.get(`${ref.surah}:${ref.ayah}`);
    expect(row, refKey(ref)).toBeDefined();
    const words = row!.aya_text.trim().split(/\s+/u).filter(item => /[\u0621-\u064a]/u.test(item));
    expect(words[ref.index], refKey(ref)).toBeDefined();
    return words[ref.index]!.normalize("NFD");
  };
  const sites = sourcePaths.flatMap((path, index) => {
    const audit = JSON.parse(readFileSync(path, "utf8")) as { sites: Site[] };
    return audit.sites.map(site => ({ ...site, family: site.family ?? (index === 0 ? "iman" : "unknown") }));
  });
  expect(sites).toHaveLength(548);
  expect(new Set(sites.map(site => `${refKey(site.duri)}/${refKey(site.susi)}`)).size).toBe(sites.length);
  const counts = { sameAfterOneHamzaMark: 0, otherPrintDifference: 0, nonUniqueHamzaMark: 0 };
  const observations = sites.map(site => {
    const duri = word(0, site.duri), susi = word(1, site.susi);
    const matches = [...duri.matchAll(/\u0654\u06e1/gu)];
    const comparison = matches.length !== 1 ? "nonUniqueHamzaMark" : duri.replace("\u0654\u06e1", "") === susi ? "sameAfterOneHamzaMark" : "otherPrintDifference";
    counts[comparison]++;
    return { duri: site.duri, susi: site.susi, family: site.family, comparison };
  });
  expect(Object.values(counts).reduce((sum, count) => sum + count, 0)).toBe(sites.length);
  if (process.env.ABU_AMR_WRITE_WEAK_HAMZA_DIFF === "1") writeFileSync("src/riwayat/abu-amr/weak-hamza-print-diff.json", JSON.stringify({
    status: "Comparison evidence for 548 previously source-selected silent-hamza pairs only. Exact printed equality after this one change does not rule out unwritten sound or context differences, and does not remove a pair from the unresolved ledger.",
    source: "al-Shatibiyyah 214–217 and 222–223 with al-Wafi", counts, sites: observations,
  }) + "\n");
});
