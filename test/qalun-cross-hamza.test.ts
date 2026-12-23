import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { crossHamzaRules, withCrossHamzas } from "../src/riwayat/common/cross-hamza.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunCrossHamzaPolicy } from "../src/riwayat/qalun/cross-hamza.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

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
  it("recovers an elided first hamzah from the independently aligned word", () => {
    for (const [target, source] of [["جَا أَمْرُنَا", "جَآءَ أَمْرُنَا"], ["سَوَا أَمْرٌ", "سَوَآءَ أَمْرٌ"], ["شَا أَنْشَرَهُ", "شَآءَ أَنْشَرَهُ"]] as const) {
      const tokens = tokenize(target, { profile: "kfgqpc" }), alignedSourceWords = tokenize(source).words;
      const readAt = (stop = false) => withCrossHamzas({ ...qalunReading(target, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: 0 } : {}, "continue")),
        { alignedSourceWords, riwayah: QALUN }), verseRef: { surah: 2, ayah: 5 } }, QALUN, qalunCrossHamzaPolicy);
      const connected = readAt();
      expect(connected.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(connected.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "omitted", origin: expect.objectContaining({ word: 0 }) }));
      expect(maddRules(connected, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2 }));
      expect(crossHamzaRules(readAt(true))).toEqual([]);
      expect(maddRules(readAt(true), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4 }));
    }
  });
  it("recovers a softened first hamzah with matching kasrah or ḍammah", () => {
    for (const [target, source] of [["هَٰؤُلَا إِنْ", "هَٰٓؤُلَآءِ إِنْ"], ["أَوْلِيَا إِنْ", "أَوْلِيَآءِ إِنْ"],
      ["نَشَا أُرِيدُ", "نَشَآءُ أُرِيدُ"]] as const) {
      const tokens = tokenize(target, { profile: "kfgqpc" }), alignedSourceWords = tokenize(source).words;
      const readAt = (stop = false) => withCrossHamzas({ ...qalunReading(target, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: 0 } : {}, "continue")),
        { alignedSourceWords, riwayah: QALUN }), verseRef: { surah: 2, ayah: 5 } }, QALUN, qalunCrossHamzaPolicy);
      expect(readAt().items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(readAt().items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ word: 0 }) }));
      expect(crossHamzaRules(readAt(true))).toEqual([]);
      expect(maddRules(readAt(true), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-muttasil", counts: 4 }));
    }
  });
  it("recovers a second hamzah whose vowel is omitted from the junction spelling", () => {
    for (const [target, source] of [["شُهَدَآءَ ا۪ذْ", "شُهَدَآءَ إِذْ"], ["جَآءَ ا۪ذْ", "جَآءَ إِذْ"],
      ["جَآءَ ا۪نَّ", "جَآءَ إِنَّ"]] as const) {
      const tokens = tokenize(target, { profile: "kfgqpc" }), alignedSourceWords = tokenize(source).words;
      const readAt = (stop = false) => withCrossHamzas({ ...qalunReading(target, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: 0 } : {}, "continue")),
        { alignedSourceWords, riwayah: QALUN }), verseRef: { surah: 2, ayah: 132 } }, QALUN, qalunCrossHamzaPolicy);
      expect(readAt().items.some((item) => item.kind === "unresolved" && item.origin.word === 1)).toBe(false);
      expect(readAt().items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", origin: expect.objectContaining({ word: 1 }) }));
      expect(readAt(true).items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", vowel: "kasra", origin: expect.objectContaining({ word: 1 }) }));
    }
    const target = "قَالَ ا۪ذْ", tokens = tokenize(target, { profile: "kfgqpc" });
    const near = qalunReading(target, readingInput(tokens, boundariesFor(tokens, {}, "continue")), { alignedSourceWords: tokenize("قَالَ إِذْ").words });
    expect(near.items.some((item) => item.kind === "unresolved" && item.origin.word === 1)).toBe(true);
  });
});
