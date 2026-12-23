import { expect, it } from "vitest";
import { shubahHaSila } from "../src/riwayat/shubah/ha-kinayah.js";

it("applies the general ṣilah rule with explicit phonological context", () => {
  const moving = { previous: "moving", next: "moving", haVowel: "damma", stop: false } as const;
  expect(shubahHaSila(moving)).toEqual({ line: 158, readings: ["waw"] });
  expect(shubahHaSila({ ...moving, haVowel: "kasra" })).toEqual({ line: 158, readings: ["ya"] });
  expect(shubahHaSila({ ...moving, previous: "sakin" })).toEqual({ line: 159, readings: ["none"] });
  expect(shubahHaSila({ ...moving, next: "sakin" })).toEqual({ line: 158, readings: ["none"] });
  expect(shubahHaSila({ ...moving, stop: true })).toEqual({ line: 158, readings: ["none"] });
  expect(shubahHaSila({ ...moving, previous: "unknown" })).toBeUndefined();
  expect(shubahHaSila({ ...moving, next: "unknown" })).toBeUndefined();
  expect(shubahHaSila({ ...moving, haVowel: null })).toBeUndefined();
});
