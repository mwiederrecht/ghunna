import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("runs each documented strict selection throughout the corpus", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows);
  const sets = [
    { maddBadal: 2 as const, dhawatAlYa: "fath" as const, maddLinMahmuz: 4 as const, maddArid: 2 as const },
    { maddBadal: 4 as const, dhawatAlYa: "taqlil" as const, maddLinMahmuz: 4 as const, maddArid: 4 as const },
    { maddBadal: 6 as const, dhawatAlYa: "taqlil" as const, maddLinMahmuz: 6 as const, maddArid: 6 as const },
  ];
  const failures: string[] = [];
  for (const [i, row] of rows.entries()) {
    for (const [n, selection] of sets.entries()) for (const mode of ["continue", "stop", "both"] as const) {
      try { annotateVerse(row.sura_no, row.aya_no, { corpus, riwayah: { ...WARSH_AZRAQ, ...selection }, mode }); }
      catch (error) { failures.push(`${row.sura_no}:${row.aya_no} set ${n + 1} ${mode}: ${String(error)}`); }
    }
    if (i % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(rows).toHaveLength(6214);
  expect(failures).toEqual([]);
}, 300_000);

it.skipIf(!existsSync(path))("explains how to resolve a rejected stop pairing", () => {
  const rows = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows);
  expect(() => annotateVerse(2, 30, { corpus, mode: "stop", riwayah: { ...WARSH_AZRAQ, maddArid: 2 } }))
    .toThrow(/maddArid 2, maddBadal 4.*maddArid 4 or 6.*maddBadal 2.*stricterTahrirat: false/);
});
