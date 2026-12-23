import { describe, expect, it } from "vitest";
import { mimJam, type MimJamInput } from "../src/riwayat/abu-amr/mim-jam.js";
const input = (changes: Partial<MimJamInput> = {}): MimJamInput => ({
  connected: true, following: "sakin", beforeHa: "no-ha", attachedPronoun: false, ...changes,
});
describe("Abu Amr: plural mim", () => {
  it("distinguishes the special ha context before a sakin", () => {
    expect(mimJam(input())).toMatchObject({ vowel: "u", sila: 0 });
    expect(mimJam(input({ beforeHa: "kasra" }))).toMatchObject({ vowel: "i", sila: 0 });
    expect(mimJam(input({ beforeHa: "sakin-ya" }))).toMatchObject({ vowel: "i", sila: 0 });
    expect(mimJam(input({ beforeHa: "unknown" })).kind).toBe("undecided");
  });
  it("distinguishes a following moving sound, an attached pronoun, and a stop", () => {
    expect(mimJam(input({ following: "moving" }))).toMatchObject({ vowel: "sukun", sila: 0 });
    expect(mimJam(input({ following: "moving", attachedPronoun: true }))).toMatchObject({ vowel: "u", sila: 2 });
    expect(mimJam(input({ connected: false, following: "unknown" }))).toMatchObject({ vowel: "sukun", sila: 0 });
    expect(mimJam(input({ following: "unknown" })).kind).toBe("undecided");
  });
});
