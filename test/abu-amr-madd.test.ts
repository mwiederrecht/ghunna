import { expect, it } from "vitest";
import { changedHamzaMaddPairs, haAntumMaddPairs, ordinaryMaddPairs } from "../src/riwayat/abu-amr/madd.js";

it("keeps ordinary munfasil and muttasil lengths in permitted pairs", () => {
  expect(ordinaryMaddPairs("duri")).toEqual([{ munfasil: 2, muttasil: 4 }, { munfasil: 4, muttasil: 4 }]);
  expect(ordinaryMaddPairs("susi")).toEqual([{ munfasil: 2, muttasil: 4 }]);
});
it("correlates the changed-hamza madd with the other munfasil", () => {
  expect(changedHamzaMaddPairs({ transmitter: "duri", treatment: "dropped" })).toEqual([
    { otherMunfasil: 2, changedHamzaMadd: 2 }, { otherMunfasil: 2, changedHamzaMadd: 4 }, { otherMunfasil: 4, changedHamzaMadd: 4 },
  ]);
  expect(changedHamzaMaddPairs({ transmitter: "susi", treatment: "tashil" })).toEqual([
    { otherMunfasil: 2, changedHamzaMadd: 4 }, { otherMunfasil: 2, changedHamzaMadd: 2 },
  ]);
});
it("never makes the ha of ha-antum longer than the munfasil", () => {
  expect(haAntumMaddPairs("duri")).toEqual([{ munfasil: 2, ha: 2 }, { munfasil: 4, ha: 2 }, { munfasil: 4, ha: 4 }]);
  expect(haAntumMaddPairs("susi")).toEqual([{ munfasil: 2, ha: 2 }]);
});
