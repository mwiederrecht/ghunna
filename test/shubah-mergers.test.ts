import { describe, expect, it } from "vitest";
import { shubahMerger } from "../src/riwayat/shubah/mergers.js";

describe("Shuʿbah cited merger decisions", () => {
  it("separates the two transmitters at the openings and in akhadhtum", () => {
    expect(shubahMerger("yasin-wal-quran")).toEqual({ line: 281, readings: ["merge"] });
    expect(shubahMerger("nun-wal-qalam")).toEqual({ line: 281, readings: ["merge"] });
    expect(shubahMerger("akhadhtu")).toEqual({ line: 283, readings: ["merge"] });
  });
  it("preserves cases of clear pronunciation and shared mergers", () => {
    expect(shubahMerger("labithtu")).toEqual({ line: 282, readings: ["clear"] });
    expect(shubahMerger("irkab-maana")).toEqual({ line: 284, readings: ["merge"] });
    expect(shubahMerger("maliyah-halak")).toEqual({ line: 276, readings: ["merge", "clear-with-sakt"] });
  });
});
