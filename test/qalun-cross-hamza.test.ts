import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { crossHamzaRules, withCrossHamzas } from "../src/riwayat/common/cross-hamza.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunCrossHamzaPolicy } from "../src/riwayat/qalun/cross-hamza.js";

function read(text: string, params = QALUN, verseRef = { surah: 2, ayah: 1 }, stopAt?: number) {
  const tokens = tokenize(text), boundaries = boundariesFor(tokens, stopAt === undefined ? {} : { stopAt }, "continue");
  return withCrossHamzas({ ...resolveReading(text, readingInput(tokens, boundaries)), verseRef }, params, qalunCrossHamzaPolicy);
}

describe("Qālūn's general two-word hamzah policy", () => {
  it("handles three patterns and makes the preceding madd choice explicit", () => {
    for (const [text, state] of [["جَآءَ أَمْرُنَا", "omitted"], ["مِنَ ٱلسَّمَآءِ إِنَّ", "softened"], ["نَشَآءُ أَصَبْنَا", "replaced"]] as const)
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "hamzah", state }));
    const text = "جَآءَ أَمْرُنَا";
    const params = { ...QALUN, maddMunfasil: 4, maddBeforeChangedHamza: 4 as const };
    expect(maddRules(read(text, params), params)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 4, wajh: { selected: "4", options: ["4"] } }));
    const softened = "مِنَ ٱلسَّمَآءِ إِنَّ";
    expect(maddRules(read(softened), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4, wajh: { selected: "4", options: ["2", "4"] } }));
    expect(() => read(softened, { ...QALUN, maddMunfasil: 4, maddBeforeChangedHamza: 2 })).toThrow(RangeError);
  });
  it("treats the two open-hamzah analyses as one surface reading", () => {
    expect(crossHamzaRules(read("جَآءَ أَمْرُنَا"))).toContainEqual(expect.objectContaining({ wajh: { selected: "elision", options: ["elision"] } }));
  });
  it("excludes a stop, connecting hamzah and the separately treated exception", () => {
    expect(crossHamzaRules(read("جَآءَ أَمْرُنَا", QALUN, { surah: 2, ayah: 1 }, 0))).toEqual([]);
    expect(crossHamzaRules(read("شَآءَ ٱللَّهُ"))).toEqual([]);
    expect(crossHamzaRules(read("بِالسُّوٓءِ إِلَّا", QALUN, { surah: 12, ayah: 53 }))).toEqual([]);
  });
});
