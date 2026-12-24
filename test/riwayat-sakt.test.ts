import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("transmitted sakt boundaries", () => {
  it("emits one pause and prevents a merger across the boundary", () => {
    for (const [text, afterWord] of [["مَنْ رَاقٍ", 0], ["بَلْ رَانَ", 0], ["عِوَجَا", 0]] as const) {
      const result = annotateShared(tokenize(text), { saktAfterWord: [afterWord] });
      expect(result.filter((a) => a.rule === "sakt")).toHaveLength(1);
      expect(result.some((a) => a.rule === "idgham-bila-ghunnah" || a.rule === "idgham-mutaqaribayn")).toBe(false);
    }
  });
  it("does not invent a sakt or substitute it for a full stop", () => {
    expect(annotateShared(tokenize("مَنْ رَاقٍ")).some((a) => a.rule === "sakt")).toBe(false);
    expect(annotateShared(tokenize("مَنْ رَاقٍ"), { saktAfterWord: [0], stopAt: 0 }).some((a) => a.rule === "sakt")).toBe(false);
  });
});
