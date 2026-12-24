import { describe, expect, it } from "vitest";
import { withCrossHamzas } from "../src/riwayat/common/cross-hamza.js";
import type { Reading, ReadingItem } from "../src/riwayat/common/phonology.js";
import { stopRules } from "../src/riwayat/common/stops.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";

const origin = (word: number, letter: number) => ({ word, letter, range: [word * 2 + letter, word * 2 + letter + 1] as const });
const hamzah = (word: number): ReadingItem[] => [{ kind: "hamzah", origin: origin(word, 0), state: "realized", vowel: "fatha" },
  { kind: "vowel", origin: origin(word, 0), vowel: "fatha", length: "short" }];
const pair = (...after: ReadingItem[]): Reading => ({ text: "ءَ ءَا", items: [...hamzah(0), { kind: "word-boundary", afterWord: 0, stop: false }, ...hamzah(1), ...after, { kind: "word-boundary", afterWord: 1, stop: false }] });
const long = (reading: Reading) => reading.items.filter((item) => item.kind === "vowel" && item.length === "long");

describe("a second hamzah replaced by a long vowel", () => {
  const decide = (replacementMadd?: { selected: number; options: readonly number[] }) => () => ({ first: "keep" as const, second: "replace-long" as const,
    selected: "ibdal", options: ["tashil", "ibdal"], poemLines: [206], ...(replacementMadd ? { replacementMadd } : {}) });
  it("takes the place of the hamzah and its short vowel", () => {
    const result = withCrossHamzas(pair(), HAFS_SHATIBIYYAH, decide());
    expect(long(result)).toEqual([{ kind: "vowel", origin: origin(1, 0), vowel: "fatha", length: "long", carrier: "alif", cause: "hamza-replacement" }]);
    expect(result.items.filter((item) => item.kind === "vowel" && item.length === "short")).toHaveLength(1);
    expect(result.maddOverrides).toBeUndefined();
  });
  it("becomes one vowel with an alif that follows, with its two lengths", () => {
    const result = withCrossHamzas(pair({ kind: "vowel", origin: origin(1, 1), vowel: "fatha", length: "long", carrier: "alif" }), HAFS_SHATIBIYYAH, decide({ selected: 6, options: [2, 6] }));
    expect(long(result)).toHaveLength(1);
    expect(result.maddOverrides).toMatchObject([{ selected: 6, options: [2, 6], poemLines: [206] }]);
  });
});
it("names the stop on an open tāʾ that a recitation marks itself", () => {
  const reading: Reading = { text: "ت", items: [{ kind: "consonant", origin: origin(0, 0), base: 0x0647, geminated: false, article: false, sakin: true, stopTail: true, sourceBase: 0x062a, sourceVowel: "kasra", feminineOpenTaStop: "ha" }] };
  const [entry, ...more] = stopRules(reading);
  expect([entry!.rule, more.length]).toEqual(["waqf-ta-maftuha", 0]);
  // The text and the name say what is heard (378).
  expect(entry!.derivation).toMatch(/reads it as a sākin hāʾ/u);
  expect(entry!.name.english).toBe("stop with hāʾ on a tāʾ written open");
});
