import { expect, it } from "vitest";
import { SHUBAH_ADDITIONAL_YA, shubahPossessiveYa } from "../src/riwayat/shubah/yas.js";

it("handles only the supplied source class, continuation, and bare-waṣl exception", () => {
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeQatFatha", continues: true })).toEqual({ line: 390, vowel: "sukun", elided: false });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeQatKasra", continues: true })).toEqual({ line: 400, vowel: "sukun", elided: false });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeQatDamma", continues: true })).toEqual({ line: 406, vowel: "sukun", elided: false });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeWaslArticle", continues: true })).toEqual({ line: 407, vowel: "fatha", elided: false });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeBareWasl", continues: true })).toEqual({ line: 411, vowel: "sukun", elided: true });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeBareWasl", isBadiBeforeIsmuhu: true, continues: true })).toEqual({ line: 411, vowel: "fatha", elided: false });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeWaslArticle", continues: false })).toEqual({ line: 407, vowel: "sukun", elided: false });
  expect(shubahPossessiveYa({ sourceClass: "disputedBeforeBareWasl", isBadiBeforeIsmuhu: true, continues: false })).toEqual({ line: 411, vowel: "sukun", elided: false });
});
it("records the specifically cited additional-yāʾ exceptions", () => {
  expect(SHUBAH_ADDITIONAL_YA.ataniNaml).toMatchObject({ continued: "omit", stopped: "omit" });
  expect(SHUBAH_ADDITIONAL_YA.ibadiZukhruf).toMatchObject({ continued: "fatha", stopped: "sukun" });
  expect(SHUBAH_ADDITIONAL_YA.yahdiyaniQasas).toMatchObject({ continued: "retain", stopped: "retain" });
});
