import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const matches = (option: string, reading: string) => reading === option ||
  option.startsWith(`${reading} (`) || reading.startsWith(`${option} /`) ||
  option.includes(": ") && option.endsWith(`: ${reading}`);

it.skipIf(!existsSync(path))("names each available option at corpus sites with more than one choice", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), issues: string[] = [];
  const settings = [WARSH_AZRAQ,
    { ...WARSH_AZRAQ, maddBadal: 2 as const, dhawatAlYa: "fath" as const, maddArid: 2 as const },
    { ...WARSH_AZRAQ, maddBadal: 6 as const, maddLinMahmuz: 6 as const, maddArid: 6 as const },
  ];
  let checked = 0;
  for (const [i, row] of rows.entries()) {
    for (const riwayah of settings) for (const mode of ["continue", "stop"] as const) {
      const anns = annotateVerse(row.sura_no, row.aya_no, { corpus, riwayah, mode }).annotations;
      for (const a of anns) {
        if (!a.wajh || a.wajh.options.length < 2) continue;
        checked++;
        for (const option of a.wajh.options) if (!a.transmittedReadings?.some(r => matches(option, r.reading))) {
          if (issues.length < 100) issues.push(`${row.sura_no}:${row.aya_no}:${mode} ${a.rule} ${option}`);
        }
        for (const r of a.transmittedReadings ?? []) if (r.conditions === "Available under the displayed choices; see rule citation." &&
            !a.wajh.options.includes(r.reading)) {
          if (issues.length < 100) issues.push(`${row.sura_no}:${row.aya_no}:${mode} ${a.rule} unavailable ${r.reading}`);
        }
      }
    }
    if (i % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(checked).toBeGreaterThan(10_000);
  expect(issues).toEqual([]);
}, 300_000);
