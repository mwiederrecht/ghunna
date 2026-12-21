import { describe, expect, it } from "vitest";
import { readFileSync, existsSync } from "node:fs";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

describe("KFGQPC corpus loader", () => {
  it("removes only a matching final number and preserves internal no-break spaces", () => {
    const corpus = loadRiwayahCorpus(JSON.stringify([
      { sura_no: 2, aya_no: 1, aya_text: "ا\u00a0۞ ب\u00a0١" },
      { sura_no: 17, aya_no: 110, aya_text: "أ ب ١١٠" },
    ]));
    expect(corpus.size).toBe(2);
    expect(corpus.get(2, 1)).toBe("ا\u00a0۞ ب");
    expect(corpus.get(17, 110)).toBe("أ ب");
    expect(corpus.get(2, 2)).toBeUndefined();
  });
  it("rejects malformed suffixes and duplicate references", () => {
    const row = { sura_no: 2, aya_no: 3, aya_text: "أ ٣" };
    expect(() => loadRiwayahCorpus([{ ...row, aya_text: "أ ٤" }])).toThrow(/suffix/);
    expect(() => loadRiwayahCorpus([{ ...row, aya_text: "أ" }])).toThrow(/suffix/);
    expect(() => loadRiwayahCorpus([row, row])).toThrow(/Duplicate/);
    expect(() => loadRiwayahCorpus([])).toThrow();
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
    "loads every locally supplied Warsh record, including both ordinary-space suffixes", () => {
      const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
      const corpus = loadRiwayahCorpus(rows);
      expect(corpus.size).toBe(6214);
      for (const row of rows) {
        expect(corpus.get(row.sura_no, row.aya_no)).toBe(row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, ""));
      }
      expect(corpus.get(17, 110)).toBeDefined();
      expect(corpus.get(28, 88)).toBeDefined();
    }
  );
});
