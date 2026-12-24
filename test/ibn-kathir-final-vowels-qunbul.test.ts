import { describe, it } from "vitest";
import { checkFinalVowels } from "./ibn-kathir-final-vowels.js";
import { hasPrints } from "./ibn-kathir-prints.js";

describe.skipIf(!hasPrints)("the last vowel at a stop in Qunbul's whole text", () => {
  it("gives rawm and ishmām to a vowel of the word's own only (370–375)", () => checkFinalVowels("qunbul"), 180_000);
});
