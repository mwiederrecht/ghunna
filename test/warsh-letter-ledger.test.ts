import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { letterLedger, renderLedger } from "../tools/riwayat/letter-ledger.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "reproduces the diagnostic and accounts for every tokenized letter in both modes", async () => {
    const result = await letterLedger();
    expect(result.verses).toBe(6214);
    expect(Object.values(result.classes).reduce((a, b) => a + b, 0)).toBe(result.letters);
    // This is deliberately a snapshot of unresolved candidates, not an
    // assertion that every provisional category is phonologically correct.
    expect(renderLedger(result)).toBe(readFileSync("reports/warsh-letter-ledger.md", "utf8"));
  }, 180_000);
