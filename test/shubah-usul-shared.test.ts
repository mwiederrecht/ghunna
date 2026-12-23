import { expect, it } from "vitest";
import { SHUBAH_SHARED_PRINCIPLES, shubahMimJam } from "../src/riwayat/shubah/usul.js";
import { shubahStopMethods } from "../src/riwayat/shubah/stops.js";

it("resolves plural mīm only when the following sound is known", () => {
  expect(shubahMimJam({ stop: false, following: "moving" })?.readings).toEqual(["sukun"]);
  expect(shubahMimJam({ stop: false, following: "sakin" })?.readings).toEqual(["damma-without-silah"]);
  expect(shubahMimJam({ stop: false, following: "attached-pronoun" })?.readings).toEqual(["damma-with-waw"]);
  expect(shubahMimJam({ stop: true, following: "sakin" })?.readings).toEqual(["sukun"]);
  expect(shubahMimJam({ stop: false, following: "unknown" })).toBeUndefined();
  expect(shubahMimJam({ stop: true, following: "attached-pronoun" })).toBeUndefined();
  expect(SHUBAH_SHARED_PRINCIPLES.nunBeforeLamRa.shubah).toBe("merge-without-ghunna");
  expect(SHUBAH_SHARED_PRINCIPLES.nunBeforeYanmu.shubah).toBe("merge-with-ghunna");
});

it("keeps stop methods and the disagreement about pronoun hāʾ explicit", () => {
  expect(shubahStopMethods({ vowel: "damma", ending: "ordinary" })?.readings).toEqual(["sukun", "rawm", "ishmam"]);
  expect(shubahStopMethods({ vowel: "kasra", ending: "ordinary" })?.readings).toEqual(["sukun", "rawm"]);
  expect(shubahStopMethods({ vowel: "fatha", ending: "ordinary" })?.readings).toEqual(["sukun"]);
  expect(shubahStopMethods({ vowel: "damma", ending: "feminine-ha" })?.readings).toEqual(["sukun"]);
  expect(shubahStopMethods({ vowel: "damma", ending: "epenthetic" })?.readings).toEqual(["sukun"]);
  expect(shubahStopMethods({ vowel: "damma", ending: "pronoun-ha", beforePronounHa: "damma-or-waw" })?.pronounHaOpinions).toHaveLength(2);
  expect(shubahStopMethods({ vowel: "damma", ending: "pronoun-ha", beforePronounHa: "unknown" })).toBeUndefined();
});
