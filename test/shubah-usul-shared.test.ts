import { expect, it } from "vitest";
import { SHUBAH_BASMALA, SHUBAH_ISTIADHA, SHUBAH_MADD, SHUBAH_RAA_ALTERNATIVES, SHUBAH_SHARED_PRINCIPLES, shubahMimJam } from "../src/riwayat/shubah/usul.js";
import { SHUBAH_WRITTEN_STOPS, shubahStopMethods } from "../src/riwayat/shubah/stops.js";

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

it("records the basmalah boundaries and the Tawba exception", () => {
  expect(SHUBAH_ISTIADHA.shubah[0]).toBe("standard");
  expect(SHUBAH_BASMALA.boundaryMethods.shubah).toEqual(["stop-both", "stop-before-basmala", "connect-all"]);
  expect(SHUBAH_BASMALA.anfalToTawba.basmala).toBe(false);
  expect(SHUBAH_BASMALA.anfalToTawba.shubah).toEqual(["stop", "sakt", "connect"]);
  expect(SHUBAH_BASMALA.startOfTawba.shubah).toEqual(["without-basmala"]);
});

it("retains source-specific stop alternatives and their scope", () => {
  expect(SHUBAH_MADD.linAtStop.durations).toEqual([6, 4, 2]);
  expect(SHUBAH_MADD.linBeforeHamzaConnected.readings).toEqual(["unextended"]);
  expect(SHUBAH_WRITTEN_STOPS.maLi.locations).toHaveLength(4);
  expect(SHUBAH_WRITTEN_STOPS.maLi.shubah).toEqual(["on-lam", "on-ma"]);
  expect(SHUBAH_WRITTEN_STOPS.ayyanMa.shubah).toEqual(["on-ma", "on-ayyan"]);
  expect(SHUBAH_WRITTEN_STOPS.ayyuh.locations).toHaveLength(3);
  expect(SHUBAH_RAA_ALTERNATIVES.firq.readings).toEqual(["heavy", "light"]);
  expect(SHUBAH_RAA_ALTERNATIVES.qitrAtStop.readings).toEqual(["light", "heavy"]);
  expect(SHUBAH_RAA_ALTERNATIVES.misrAtStop.readings).toEqual(["heavy", "light"]);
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
