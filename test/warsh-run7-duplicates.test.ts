import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows) : undefined;
const modes = [{ mode: "continue" as const }, { mode: "stop" as const }, { mode: "both" as const }, { stopAt: 0 }, { startFresh: true }];

describe.skipIf(!corpus)("Warsh annotation uniqueness", () => {
  it("keeps the first-radical ibdāl once where its two derivations overlap", () => {
    for (const [s, a] of [[2, 2], [2, 3], [2, 5], [2, 7]] as const) {
      const annotations = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus:corpus! }).annotations;
      const ibdal = annotations.filter(x => x.rule === "ibdal-hamzah");
      expect(ibdal.length, `${s}:${a}`).toBeGreaterThan(0);
      expect(new Set(ibdal.map(x => x.range.join(":"))).size, `${s}:${a}`).toBe(ibdal.length);
    }
    // The opening verse contains no substituted first-radical hamzah.
    expect(annotateVerse(1, 1, { riwayah: WARSH_AZRAQ, corpus:corpus! }).annotations.some(x => x.rule === "ibdal-hamzah")).toBe(false);
  });

  for(let start=0;start<rows.length;start+=500) it(`does not duplicate a rule and range in corpus records ${start+1}–${Math.min(start+500,rows.length)}`, async () => {
    const issues: string[] = [];
    let count = 0;
    for (const row of rows.slice(start,start+500)) {
      for (const options of modes) {
        const seen = new Set<string>();
        for (const annotation of annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus:corpus!, ...options }).annotations) {
          const key = `${annotation.rule}:${annotation.range[0]}:${annotation.range[1]}`;
          if (seen.has(key)) { count++; if (issues.length < 30) issues.push(`${row.sura_no}:${row.aya_no} ${JSON.stringify(options)} ${key}`); }
          seen.add(key);
        }
      }
      if (row.aya_no % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
    }
    expect({ count, issues }).toEqual({ count: 0, issues: [] });
  }, 120_000);
});
