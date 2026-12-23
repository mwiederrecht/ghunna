import { readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { remainingResiduals, type RawResiduals } from "../src/riwayat/abu-amr/residual-review.js";

describe("source-reviewed residual references", () => {
  it("removes only reviewed pairs and retains the unreviewed lists", () => {
    const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as RawResiduals;
    const result = remainingResiduals(raw);
    expect(result.counts).toEqual({ duriSusiDuriOnly: 6, susiOnly: 48, duriSusiWeak: 648,
      duriHafsDuriOnly: 106, hafsOnly: 106, duriHafsWeak: 86 });
    expect(result.examplesOfExactSoundDifferences).toHaveLength(5);
    expect(result.unresolved.duriHafs.duriOnly).toHaveLength(106);
    expect(result.unresolved.duriHafs.hafsOnly).toHaveLength(106);
    if (process.env.ABU_AMR_WRITE_REVIEWED_RESIDUALS === "1")
      writeFileSync("src/riwayat/abu-amr/reviewed-residuals.json", JSON.stringify(result) + "\n");
  });
  it("refuses to silently remove a pair not present in the raw ledger", () => {
    const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as RawResiduals;
    raw.unresolved.duriHafs.duriOnly = [];
    expect(() => remainingResiduals(raw)).toThrow(/absent from the raw ledger/u);
  });
  it("also rejects a missing Duri–Susi source-reviewed word", () => {
    const raw = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as RawResiduals;
    raw.unresolved.duriSusi.susiOnly = [];
    expect(() => remainingResiduals(raw)).toThrow(/Duri–Susi pair is absent/u);
  });
});
