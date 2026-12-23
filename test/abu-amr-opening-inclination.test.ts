import { expect, it } from "vitest";
import { ADRA_INCLINATION, openingInclination } from "../src/riwayat/abu-amr/opening-inclination.js";

it("classifies the named opening-letter vowels by surah and transmitter", () => {
  for (const transmitter of ["duri", "susi"] as const) {
    for (const surah of [10, 11, 12, 13, 14, 15])
      expect(openingInclination({ transmitter, surah, letter: "ra" })).toMatchObject({ quality: "imala" });
    for (const surah of [19, 20])
      expect(openingInclination({ transmitter, surah, letter: "ha" })).toMatchObject({ quality: "imala" });
    for (const surah of [40, 41, 42, 43, 44, 45, 46])
      expect(openingInclination({ transmitter, surah, letter: "ha-emphatic" })).toMatchObject({ quality: "taqlil" });
    expect(openingInclination({ transmitter, surah: 20, letter: "ta-emphatic" })).toMatchObject({ quality: "fath" });
    expect(openingInclination({ transmitter, surah: 36, letter: "ya" })).toMatchObject({ quality: "fath" });
    expect(openingInclination({ transmitter, surah: 18, letter: "ra" })).toBeNull();
  }
  const susi = openingInclination({ transmitter: "susi", surah: 19, letter: "ya" });
  expect(susi).toMatchObject({ quality: "fath", disagreements: [{ sources: ["al-Shatibiyyah 738–741", "al-Wafi on 738–741"] }] });
  expect(openingInclination({ transmitter: "duri", surah: 19, letter: "ya" })).toMatchObject({ quality: "fath", disagreements: [] });
  expect(ADRA_INCLINATION).toMatchObject({ duri: ["imala"], susi: ["imala"], hafs: ["fath"] });
});
