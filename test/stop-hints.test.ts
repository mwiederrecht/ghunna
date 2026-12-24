/** Rawm and ishmām: where a stop allows them (jazariyyah:103–104, shatibiyyah:372–375). Whole text. */
import { expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { onWord, wordsWhere } from "./helpers.js";

const LINES = CORPUS_LINES.split("\n");
const hints = (s: number, a: number, w: number) => {
  // hints on the last letter only: تَأْمَ۫نَّا carries its own
  const { labels, word } = onWord(s, a, w, { stopAt: w });
  return word.includes("۫") ? "" : labels.map((x) => x.rule).filter((r) => r === "rawm" || r === "ishmam").sort().join(" ");
};
const check = (test: Parameters<typeof wordsWhere>[1], least: number, want: string) => {
  const at = wordsWhere(LINES, test);
  expect(at.length).toBeGreaterThanOrEqual(least);
  for (const [s, a, w] of at) expect(hints(s, a, w), `${s}:${a} ${w}`).toBe(want);
};

it("none on a tāʾ marbūṭah", () => check((w) => /ة[ٌٍُِۭۢ]*$/.test(w), 1400, ""), 60000);
it("none on the vowel of a plural mīm", () => check((w, n) => /(هُمُ|هِمُ|كُمُ|تُمُ)$/.test(w) && n?.startsWith("ٱ") === true, 600, ""), 60000);
it("none on the wāw of a plural after fatḥah", () => check((w) => /َوُا۟$/.test(w), 20, ""));
it("none on yawmaʾidhin and ḥīnaʾidhin", () => check((w) => /ئِذٍۭ?$/.test(w), 70, ""));
it("none on a kasrah of joining", () => check((w, n) => /^(وَ|فَ)?(قُلِ|عَنِ|مَنِ|أَنِ|إِنِ|أَوِ|بَلِ|أَمِ|قَدِ|قَالَتِ|يَكُنِ|لَٰكِنِ|جَٰهِدِ)$/.test(w) && n?.startsWith("ٱ") === true, 200, ""));
it("rawm on a real kasrah before hamzat al-waṣl", () => check((w, n) => /^(يُشَآقِّ|بِسْمِ|دُونِ|سَبِيلِ|يَوْمِ|أُمِّ|رَحْمَتِ)$/.test(w) && n?.startsWith("ٱ") === true, 200, "rawm"));
it("both on a real ḍammah", () => check((w) => /^(نَحْنُ|قَبْلُ|أُمُّ|يُحْكِمُ|يَعْلَمُ|ٱللَّهُ)$/.test(w), 180, "ishmam rawm"), 60000);
it("a hāʾ of the word itself keeps them (fawākih, wujūh)", () => {
  const at = wordsWhere(LINES, (w) => /(فَوَٰكِه|وُجُوه)[ٌُِ]$/.test(w));
  expect(at.map(([s, a]) => `${s}:${a}`)).toEqual(expect.arrayContaining(["20:111", "22:72", "23:19", "37:42", "67:27"]));
  for (const [s, a, w] of at) expect(hints(s, a, w), `${s}:${a}`).toContain("rawm");
});
it("the pronoun hāʾ: not after ḍammah, kasrah, wāw or yāʾ; both after fatḥah, alif or another sākin", () => {
  check((w) => /(ِ|ي|ي[ْۡ])هِ[ۦٓ]*$/.test(w), 700, "");
  check((w) => /^(لَهُۥ|إِنَّهُۥ|مِنْهُ|عَنْهُ|هَدَىٰهُ)$/.test(w), 270, "ishmam rawm");
}, 60000);
