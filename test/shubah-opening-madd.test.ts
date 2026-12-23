import { expect, it } from "vitest";
import { AIN, ALEF, HAH, LAM, MEEM, YEH } from "../src/chars.js";
import { shubahOpeningMadd } from "../src/riwayat/shubah/openings.js";

it("assigns source-cited lengths to opening letter names", () => {
  const context = { surah: 2, ayah: 1, continuesToDivineName: false };
  expect(shubahOpeningMadd(LAM, context)?.durations).toEqual([6]);
  expect(shubahOpeningMadd(AIN, context)?.durations).toEqual([6, 4]);
  expect(shubahOpeningMadd(HAH, context)?.durations).toEqual([2]);
  expect(shubahOpeningMadd(YEH, context)?.durations).toEqual([2]);
  expect(shubahOpeningMadd(ALEF, context)?.durations).toEqual([]);
  expect(shubahOpeningMadd(MEEM, { surah: 3, ayah: 1, continuesToDivineName: true })?.durations).toEqual([6, 2]);
  expect(shubahOpeningMadd(MEEM, { surah: 3, ayah: 1, continuesToDivineName: false })?.durations).toEqual([6]);
  expect(shubahOpeningMadd(MEEM, { surah: 2, ayah: 1, continuesToDivineName: true })?.durations).toEqual([6]);
});
