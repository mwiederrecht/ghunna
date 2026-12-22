import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
describe("Warsh annotation sources", () => {
  it.skipIf(!existsSync(path))("includes each cited poem verse for the supplied corpus in continuation and stop", async () => {
    const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
    const numbered = new Set([...readFileSync("docs/sources/shatibiyyah.md", "utf8").matchAll(/^(\d+)\./gmu)].map((x) => Number(x[1])));
    const missing = new Set<number>();
    const contradictions: string[] = [];
    let processed = 0;
    for (const row of rows) {
      if (++processed % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      for (const mode of ["continue", "stop"] as const) {
      const annotations = annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus, mode }).annotations;
      for (const [heavy, light] of [["ra-tafkhim", "ra-tarqiq"], ["lam-taghliz", "lam-tarqiq"]] as const) {
        for (const a of annotations.filter((x) => x.rule === heavy)) for (const b of annotations.filter((x) => x.rule === light)) {
          if (a.range[0] < b.range[1] && b.range[0] < a.range[1]) contradictions.push(`${row.sura_no}:${row.aya_no} ${mode} ${heavy}/${light}`);
        }
      }
      for (const a of annotations) {
        for (const source of [a.citation, ...(a.otherCitations ?? [])]) {
          if (source.text === "shatibiyyah") for (const line of source.lines) if (!numbered.has(line)) missing.add(line);
        }
      }
    }
    }
    expect([...missing]).toEqual([]);
    expect(contradictions).toEqual([]);
  }, 180_000);
});
