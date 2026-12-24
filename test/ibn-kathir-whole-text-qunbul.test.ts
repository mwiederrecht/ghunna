import { describe, expect, it } from "vitest";
import { hasPrints } from "./ibn-kathir-prints.js";
import { wholeText } from "./ibn-kathir-whole-text.js";

describe.skipIf(!hasPrints)("the whole text for Qunbul", () => {
  for (const mode of ["continue", "stop"] as const)
    it(`has one rule for each still nūn, tanwīn and mīm, one length for each long vowel, and texts that say the sound: ${mode}`, async () => {
      expect(await wholeText("qunbul", mode)).toEqual([]);
    }, 120_000);
});
