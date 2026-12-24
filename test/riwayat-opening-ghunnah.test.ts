import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

describe("ghunnah in opening-letter mergers", () => {
  it("labels the sounded mīm in lām–mīm and sīn–mīm", () => {
    for (const text of ["الٓمٓ", "الٓمٓر", "طسٓمٓ"]) {
      const verse = tokenize(text);
      for (const opts of [{}, { startFresh: true }, { mode: "stop" as const }]) {
        expect(annotateShared(verse, opts), text).toContainEqual(expect.objectContaining({ rule: "ghunnah-mushaddadah" }));
      }
    }
    expect(annotateShared(tokenize("يسٓ")).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
  });
});
