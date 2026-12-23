import { expect, it } from "vitest";
import { anaPronoun, ukulReading } from "../src/riwayat/abu-amr/recurring-farsh.js";

it("restores the written alif of ana only at a stop", () => {
  expect(anaPronoun(true)).toMatchObject({ duri: ["short-final-a"], susi: ["short-final-a"], hafs: ["short-final-a"], lines: [521] });
  expect(anaPronoun(false)).toMatchObject({ duri: ["long-final-alif"], susi: ["long-final-alif"], hafs: ["long-final-alif"] });
});
it("distinguishes feminine-suffixed ukul from its other forms", () => {
  expect(ukulReading(true)).toMatchObject({ duri: ["kaf-sukun"], susi: ["kaf-sukun"], hafs: ["kaf-damma"], lines: [524] });
  expect(ukulReading(false)).toMatchObject({ duri: ["kaf-damma"], susi: ["kaf-damma"], hafs: ["kaf-damma"] });
});
