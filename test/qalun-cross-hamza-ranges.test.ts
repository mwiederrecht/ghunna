import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { crossHamzaRules, withCrossHamzas } from "../src/riwayat/common/cross-hamza.js";
import { qalunCrossHamzaPolicy } from "../src/riwayat/qalun/cross-hamza.js";

function read(text: string) {
  const verse = tokenize(text);
  return resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")));
}

describe("the location of a changed cross-word hamzah", () => {
  it("labels the second word when the first hamzah is preserved", () => {
    for (const text of ["جَاءَ إِذْ", "نَشَاءُ أَصَبْنَا", "السَّمَاءِ أَنْ"]) {
      const verse = tokenize(text), first = verse.words[0]!, second = verse.words[1]!;
      const reading = withCrossHamzas({ ...read(text), verseRef: { surah: 2, ayah: 1 } }, QALUN, qalunCrossHamzaPolicy);
      const labels = crossHamzaRules(reading);
      expect(labels).toHaveLength(1);
      expect(labels[0]!.range[0]).toBe(second.letters[0]!.start);
      expect(labels[0]!.range[0]).toBeGreaterThanOrEqual(first.end);
    }
    const same = "جَاءَ أَمْرُنَا", first = tokenize(same).words[0]!;
    const reading = withCrossHamzas({ ...read(same), verseRef: { surah: 2, ayah: 1 } }, QALUN, qalunCrossHamzaPolicy);
    expect(crossHamzaRules(reading)[0]!.range[0]).toBe(first.letters.at(-1)!.start);
  });
  it("places a changed second hamzah on the following verse", () => {
    const first = read("جَاءَ"), second = read("إِذْ");
    const connected = withCrossHamzas({ ...first, following: second, verseRef: { surah: 2, ayah: 1 } }, QALUN, qalunCrossHamzaPolicy);
    expect(crossHamzaRules(connected)).toEqual([]);
    expect(crossHamzaRules({ ...second, preceding: connected })).toContainEqual(expect.objectContaining({ rule: "hamzatayn-kalimatayn", range: [0, 2] }));
  });
});
