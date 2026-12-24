import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";

// Al-Wāfī on 276 and 283. The merger entry carries the ghunnah; a second
// label on the receiving mīm would count it twice.
describe("nasal mergers between opening letters", () => {
  it("names lām–mīm and sīn–mīm once", () => {
    for (const [text, rule] of [["الٓمٓ", "idgham-shafawi"], ["الٓمٓر", "idgham-shafawi"], ["طسٓمٓ", "idgham-bighunnah"]] as const) {
      const verse = tokenize(text);
      for (const opts of [{}, { startFresh: true }, { mode: "stop" as const }]) {
        expect(annotateShared(verse, opts), text).toContainEqual(expect.objectContaining({ rule }));
        expect(annotateShared(verse, opts).some((a) => a.rule === "ghunnah-mushaddadah"), text).toBe(false);
      }
    }
    expect(annotateShared(tokenize("يسٓ")).some((a) => a.rule === "ghunnah-mushaddadah")).toBe(false);
  });
});
