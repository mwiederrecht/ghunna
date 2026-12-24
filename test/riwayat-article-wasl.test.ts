import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("shared article and connecting hamzah", () => {
  it("identifies sun and moon lām by their resolved sounds", () => {
    for (const [text, rule] of [["ٱلْحَمْدُ", "lam-qamariyyah"], ["ٱلرَّحْمَٰنِ", "lam-shamsiyyah"], ["ٱلنَّاسِ", "lam-shamsiyyah"]] as const) {
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === rule)).toEqual(annotate(text).filter((a) => a.rule === rule));
    }
    expect(annotateShared(tokenize("ٱللَّهِ")).some((a) => a.rule === "lam-shamsiyyah")).toBe(false);
  });
  it("changes the waṣl outcome on a fresh start and after a stop", () => {
    for (const text of ["ٱلْحَمْدُ", "ٱهْدِنَا", "ٱسْمُهُ"]) {
      expect(annotateShared(tokenize(text)).find((a) => a.rule === "hamzat-wasl")?.derivation).toContain("silent");
      expect(annotateShared(tokenize(text), { startFresh: true }).find((a) => a.rule === "hamzat-wasl")?.derivation).toContain("starting");
    }
    expect(annotateShared(tokenize("بِسْمِ ٱلْحَمْدُ"), { stopAt: 0 }).find((a) => a.rule === "hamzat-wasl")?.derivation).toContain("starting");
  });
});
