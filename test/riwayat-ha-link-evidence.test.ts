import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { withHadihiSila } from "../src/riwayat/common/demonstrative-ha.js";
import { prepareHaLinks } from "../src/riwayat/common/ha-link-evidence.js";
import { qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";

describe("printed hāʾ links as external evidence", () => {
  it("derives known links identically and leaves unknown lexical hāʾs unresolved", () => {
    const policy = qalunHaPolicy(QALUN);
    for (const spelling of ["جَاوَزَهُ", "جَاوَزَهُۥ"]) for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
      const verse = tokenize(`${spelling} كِتَابٌ`);
      const raw = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, boundary, "continue")));
      const result = withHadihiSila(withHaKinayah(prepareHaLinks(raw, policy), policy));
      expect(result.items.some((item) => item.kind === "unresolved" && item.reason === "ha-lexeme")).toBe(false);
      expect(result.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha" && item.origin.word === 0)).toBe(!("stopAt" in boundary));
    }
    for (const spelling of ["نَكَرَهُ", "نَكَرَهُۥ"]) {
      const verse = tokenize(`${spelling} كِتَابٌ`), raw = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue")));
      const result = prepareHaLinks(raw, policy);
      expect(result.items.some((item) => item.kind === "unresolved" && item.reason === "ha-lexeme")).toBe(true);
      expect(result.items.some((item) => item.kind === "vowel" && item.cause === "sila-ha")).toBe(false);
    }
    const name = tokenize("ٱللَّهِ كِتَابٌ"), raw = resolveReading(name.text, readingInput(name, boundariesFor(name, {}, "continue")));
    expect(prepareHaLinks(raw, policy).items.some((item) => item.kind === "unresolved" && item.reason === "ha-lexeme")).toBe(false);
    const wasl = tokenize("نَكَرَهُ ٱلْبَيْتِ"), beforeWasl = resolveReading(wasl.text, readingInput(wasl, boundariesFor(wasl, {}, "continue")));
    expect(prepareHaLinks(beforeWasl, policy).items.some((item) => item.kind === "unresolved" && item.reason === "ha-lexeme")).toBe(false);
  });
});
