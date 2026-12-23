import { expect, it } from "vitest";
import { SHUBAH_NAML_EXAMINED_STOPS, shubahNamlExaminedStop } from "../src/riwayat/shubah/stops.js";

it("distinguishes the examined stops in the shared al-Naml reading", () => {
  expect(SHUBAH_NAML_EXAMINED_STOPS.line).toBe(936);
  expect(shubahNamlExaminedStop("after-alla")).toBe(true);
  expect(shubahNamlExaminedStop("after-yasjudu")).toBe(true);
  expect(shubahNamlExaminedStop("after-ya-inside-yasjudu")).toBe(false);
});
