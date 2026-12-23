import { describe, expect, it } from "vitest";
import { sakinHamza, waslInitialSakinHamza, type SakinHamzaInput } from "../src/riwayat/abu-amr/sakin-hamza.js";
const base: SakinHamzaInput = { transmitter: "susi", hamzaIsSakin: true, precedingVowel: "a", classification: "ordinary", secondOfTwoHamzasInOneWord: false };

describe("Abu Amr: underlying sakin hamza", () => {
  it("changes ordinary sakin hamza according to the preceding vowel", () => {
    expect(sakinHamza(base)).toEqual({ treatment: "replace", replacement: "alif", lines: [216] });
    expect(sakinHamza({ ...base, precedingVowel: "i" })).toMatchObject({ replacement: "ya" });
    expect(sakinHamza({ ...base, precedingVowel: "u" })).toMatchObject({ replacement: "waw" });
    expect(sakinHamza({ ...base, transmitter: "duri" }).treatment).toBe("not-applicable");
    expect(sakinHamza({ ...base, hamzaIsSakin: false }).treatment).toBe("not-applicable");
  });
  it("retains each source-specified class for Susi", () => {
    for (const classification of ["jussive-final-sukun", "imperative-final-sukun", "tuwi", "riyan", "musada", "barikum"] as const)
      expect(sakinHamza({ ...base, classification }).treatment).toBe("retain");
  });
  it("applies the common double-hamza rule to both transmitters", () => {
    expect(sakinHamza({ ...base, transmitter: "duri", secondOfTwoHamzasInOneWord: true })).toEqual({ treatment: "replace", replacement: "alif", lines: [225] });
  });
});

it("distinguishes an elided waṣl from a fresh start before a root hamza", () => {
  for (const transmitter of ["duri", "susi"] as const) {
    expect(waslInitialSakinHamza({ transmitter, boundary: "fresh-start", audiblePrecedingVowel: "i" }))
      .toEqual({ treatment: "replace", replacement: "ya", lines: [225] });
  }
  expect(waslInitialSakinHamza({ transmitter: "duri", boundary: "connected", audiblePrecedingVowel: "a" }).treatment).toBe("not-applicable");
  expect(waslInitialSakinHamza({ transmitter: "susi", boundary: "connected", audiblePrecedingVowel: "a" }))
    .toEqual({ treatment: "replace", replacement: "alif", lines: [216] });
  expect(waslInitialSakinHamza({ transmitter: "susi", boundary: "connected", audiblePrecedingVowel: "i" })).toMatchObject({ treatment: "replace", replacement: "ya" });
});
