import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { letterLedger } from "../tools/riwayat/letter-ledger.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const readings = [WARSH_AZRAQ,
  { ...WARSH_AZRAQ, maddBadal: 2 as const, maddLinMahmuz: 4 as const, dhawatAlYa: "fath" as const, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const },
  { ...WARSH_AZRAQ, maddBadal: 6 as const, maddLinMahmuz: 6 as const, dhawatAlYa: "taqlil" as const, surahBoundary: "basmalah" as const, beforeBaraa: "waqf" as const, doubleHamzaFath: "tashil" as const, maddArid: 2 as const, stricterTahrirat: false },
  { ...WARSH_AZRAQ, sawatLin: "tawassut" as const },
];

// warsh-both-invariant.test.ts independently proves that both projects back
// to these two modes across the corpus for the first three option sets.
it.skipIf(!existsSync(path))("finds no conflicting letter rulings in the main readings", async () => {
  const forbidden = new Set(["madd-candidate-without-count", "conflicting-lengths", "silent-with-length", "silent-with-sounding-rule", "dropped-madd-with-length",
    "deleted-ya-with-length", "ra-conflicting-weight", "noon-conflicting-rule", "mim-conflicting-rule", "merger-conflicting-rule", "wasl-and-naql-same-start", "wasl-and-changed-hamza"]);
  for (const [index, reading] of readings.entries()) {
    const ledger = await letterLedger(reading);
    expect(ledger.verses).toBe(6214);
    expect(ledger.issues.filter(issue => forbidden.has(issue.kind)), `reading ${index + 1}`).toEqual([]);
  }
}, 300_000);
