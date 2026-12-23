import { expect, it } from "vitest";
import { shubahFirstSakinBeforeDammWasl } from "../src/riwayat/shubah/usul.js";

it("gives kasra to an ordinary first sākin or tanwīn before ḍamma waṣl in continuation", () => {
  const context = { continues: true, first: "ordinary-consonant", nextBeginsWithWasl: true, nextInitialVowel: "damma" } as const;
  expect(shubahFirstSakinBeforeDammWasl(context)).toEqual({ line: 495, vowel: "kasra" });
  expect(shubahFirstSakinBeforeDammWasl({ ...context, first: "tanwin" })).toEqual({ line: 495, vowel: "kasra" });
  expect(shubahFirstSakinBeforeDammWasl({ ...context, continues: false })).toBeUndefined();
  expect(shubahFirstSakinBeforeDammWasl({ ...context, first: "exception-or-unknown" })).toBeUndefined();
  expect(shubahFirstSakinBeforeDammWasl({ ...context, nextBeginsWithWasl: false })).toBeUndefined();
  expect(shubahFirstSakinBeforeDammWasl({ ...context, nextInitialVowel: null })).toBeUndefined();
  expect(shubahFirstSakinBeforeDammWasl({ ...context, nextInitialVowel: "kasra" })).toBeUndefined();
});
