import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { FORMS } from "./qalun-word-proof-forms.js";
import { POEM_445_1120 } from "./qalun-word-proof-lines.js";
import { PRINT_SLIPS, proof } from "./qalun-word-proof-print.js";
import { HAFS_FILE, QALUN_FILE } from "./qalun-word-proof-text.js";

describe("every line of the poem from 445 to 1120", () => {
  it("is judged once, and agrees with the table of forms", () => {
    expect(POEM_445_1120.size).toBe(676);
    const inTable = new Set(FORMS.map((f) => f.line));
    for (const [line, verdict] of POEM_445_1120) if (inTable.has(line)) expect(`${line} ${verdict}`).toBe(`${line} differs`);
  });
});

// KFGQPC's files are not in the repository (tools/riwayat/fetch.mjs).
describe.skipIf(!existsSync(HAFS_FILE) || !existsSync(QALUN_FILE))("every printed word of Qālūn, derived from Ḥafṣ and the poem", () => {
  const result = proof();
  it("leaves nothing over on either side but the printing faults", () => {
    expect(result.printedWords).toBe(77430);
    expect(result.unused).toEqual([]);
    expect(result.differences.map((d) => d.place).sort()).toEqual(Object.keys(PRINT_SLIPS).sort());
  });
  it("gives every form the word it has in the Madani count", () => {
    const seen = new Map(FORMS.map((f) => [f, [] as string[]]));
    for (const w of result.words) for (const f of w.derived.forms) seen.get(f)!.push(w.printed.map((q) => `${q.surah}:${q.ayah}:${q.word}`)[0]!);
    for (const f of FORMS) if (f.madani !== "*") expect(seen.get(f)!.join(","), `${f.line} ${f.to}`).toBe(f.madani);
  });
});
