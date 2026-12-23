import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { remainingResiduals, type RawResiduals } from "../src/riwayat/abu-amr/residual-review.js";

describe("source-reviewed residual references", () => {
  it("removes only reviewed pairs and retains the unreviewed lists", () => {
    const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as RawResiduals;
    const result = remainingResiduals(raw);
    expect(result.counts).toEqual({ duriSusiDuriOnly: 27, susiOnly: 69, duriSusiWeak: 648,
      duriHafsDuriOnly: 120, hafsOnly: 120, duriHafsWeak: 86 });
    expect(result.examplesOfExactSoundDifferences).toHaveLength(2);
    expect(result.unresolved.duriHafs.duriOnly).toHaveLength(120);
    expect(result.unresolved.duriHafs.hafsOnly).toHaveLength(120);
    if (process.env.ABU_AMR_WRITE_REVIEWED_RESIDUALS === "1")
      writeFileSync("src/riwayat/abu-amr/reviewed-residuals.json", JSON.stringify(result) + "\n");
  });
  it("refuses to silently remove a pair not present in the raw ledger", () => {
    const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as RawResiduals;
    raw.unresolved.duriHafs.duriOnly = [];
    expect(() => remainingResiduals(raw)).toThrow(/absent from the raw ledger/u);
  });
});
