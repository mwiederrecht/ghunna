import { describe, it } from "vitest";
import { checkFinalVowels } from "./ibn-kathir-final-vowels.js";
import { hasPrints } from "./ibn-kathir-prints.js";

describe.skipIf(!hasPrints)("the last vowel at a stop in al-Bazzī's whole text", () => {
  it("gives rawm and ishmām to a vowel of the word's own only (370–375)", () => checkFinalVowels("bazzi"), 180_000);
});
