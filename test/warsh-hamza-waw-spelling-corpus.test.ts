import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("identifies the spelling alif after hamzah on wāw, including singular imruʾ", async () => {
  // Al-Nashr I:448 explicitly includes in imruʾ; I:451–452 treats other forms.
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), sites: string[] = [];
  for (const [i, row] of rows.entries()) {
    for (const a of annotateVerse(row.sura_no, row.aya_no, { corpus, riwayah: WARSH_AZRAQ }).annotations) {
      if (a.rule !== "silent" || !a.derivation.startsWith("this alif after the hamzah written on wāw")) continue;
      expect(a.derivation).toContain("al-Nashr");
      expect(a.citation.lines).not.toContain(174);
      sites.push(`${row.sura_no}:${row.aya_no}`);
    }
    if (i % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(sites).toHaveLength(44);
  expect(sites).toContain("4:175");
}, 180_000);
