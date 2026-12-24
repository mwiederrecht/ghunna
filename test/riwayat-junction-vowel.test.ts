import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { stopRules } from "../src/riwayat/common/stops.js";

/** The ways of stopping on the first word before the second. */
function stop(text: string) {
  const verse = tokenize(text);
  const reading = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, { stopAt: 0 }, "continue")));
  const end = [...text].indexOf(" ");
  return { reading, ways: stopRules(reading).filter(a => a.range[0] < end && (a.rule === "rawm" || a.rule === "ishmam")).map(a => a.rule) };
}

describe("a stop where the next word gave the final vowel (373)", () => {
  it("has no rawm and no ishmām", () => {
    for (const text of ["قُلِ ٱللَّهُمَّ", "عَنِ ٱلَّذِينَ", "يَكُنِ ٱلَّذِينَ", "فَلْيَنظُرِ ٱلْإِنسَٰنُ", "وَعَصَوُا۟ ٱلرَّسُولَ", "يُطِعِ ٱللَّهَ", "يَشَإِ ٱللَّهُ",
      "يُشَاقِقِ ٱللَّهَ", "خَلَتِ ٱلنُّذُرُ", "دُكَّتِ ٱلْأَرْضُ", "لَئِنِ ٱتَّخَذْتَ", "ثُلُثَىِ ٱلَّيْلِ", "عَلَيْكُمُ ٱلصِّيَامُ", "يُدْرِككُّمُ ٱلْمَوْتُ", "هَاؤُمُ ٱقْرَءُوا۟", "أَفَمَنِ ٱتَّبَعَ", "يَوْمَئِذٍ خَيْرٌ", "حِينَئِذٍ تَنظُرُونَ"])
      expect(stop(text).ways, text).toEqual([]);
  });
  it("keeps them where the vowel is the word's own", () => {
    for (const text of ["أَهْلِ ٱلْكِتَٰبِ", "يَعْصِ ٱللَّهَ", "يَتَّقِ ٱللَّهَ", "رَحْمَتِ ٱللَّهِ", "يَٰأَبَتِ ٱفْعَلْ", "غَيَٰبَتِ ٱلْجُبِّ", "خَيْرِ ٱلنَّاسِ", "كُلٍّ ءَامَنَ"]) expect(stop(text).ways, text).toEqual(["rawm"]);
    for (const text of ["يَحْكُمُ ٱللَّهُ", "نَحْنُ ٱلَّذِينَ", "كُلٌّ ءَامَنَ"]) expect(stop(text).ways, text).toEqual(["rawm", "ishmam"]);
  });
  // Al-Nashr, chapter on stopping by the writing, fifth note: all stop with
  // yāʾ on yuḥyī and yastaḥyī, whose yāʾ the writing dropped beside its like.
  it("restores the yāʾ of yuḥyī, but not in al-waḥyi", () => {
    for (const text of ["يُحْىِ ٱللَّهُ", "لَمُحْىِ ٱلْمَوْتَىٰ"])
      expect(stop(text).reading.items.filter(i => "origin" in i && i.origin.word === 0).at(-1), text).toMatchObject({ kind: "vowel", vowel: "kasra", length: "long" });
    expect(stop("بِوَحْىِ ٱللَّهِ").ways).toEqual(["rawm"]);
  });
});
