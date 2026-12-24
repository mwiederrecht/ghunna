import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Annotation, RuleId } from "../src/annotation.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";

// A reading of the chapters from the books first, compared with the library
// afterwards. Every class is held here with its places and its source line.
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const present = existsSync(path);
const raw = present ? JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[] : [];
const corpus = loadRiwayahCorpus(raw);

/** Letters and vowels only, without the signs which print an outcome. */
const plain = (s: string) => s.replace(/[\u06ea\u06ec\u0653\u06e2\u06df\u06d6\u06de\u06e9\u200f]/gu, "");

type Extra = Omit<AnnotateVerseOptions, "corpus" | "riwayah">;
function read(surah: number, ayah: number, extra: Extra = {}, choice: Partial<RiwayahParams> = {}) {
  const verse = annotateVerse(surah, ayah, { corpus, riwayah: { ...WARSH_AZRAQ, ...choice }, ...extra });
  const chars = [...verse.text];
  const words: { start: number; end: number; text: string }[] = [];
  let start = -1;
  [...chars, " "].forEach((ch, i) => {
    const gap = /[\s\u06de]/u.test(ch);
    if (!gap && start < 0) start = i;
    if (gap && start >= 0) { words.push({ start, end: i, text: plain(chars.slice(start, i).join("")) }); start = -1; }
  });
  const on = (word: number, rule?: RuleId): Annotation[] => verse.annotations.filter(x =>
    x.range[0] < words[word]!.end && x.range[1] > words[word]!.start && (rule === undefined || x.rule === rule));
  return { ...verse, chars, words, on };
}
/** The index of the nth word which holds these letters. */
function indexOf(surah: number, ayah: number, letters: string, nth = 0): number {
  const found = read(surah, ayah).words.flatMap((w, i) => w.text.includes(letters) ? [i] : []);
  expect(found.length, `${surah}:${ayah} ${letters}`).toBeGreaterThan(nth);
  return found[nth]!;
}

describe.skipIf(!present)("stops on the ends of words", () => {
  // 176: the two ways at a stop are for a madd letter "before" the consonant
  // which the stop makes sākin. In these three a moving letter precedes it.
  it("adds no stop lengthening where no madd letter precedes the last consonant (176)", () => {
    for (const [s, a, letters] of [[2, 258, "حِمارِكَ"], [28, 81, "وَبِدارِهِ"], [2, 282, "فَلْيُوَدِّ"]] as const) {
      const at = indexOf(s, a, letters);
      expect(read(s, a, { stopAt: at }).on(at, "madd-arid-lissukun"), `${s}:${a}`).toEqual([]);
    }
  });
  it("keeps the stop lengthening where the inclined alif stands before the last letter (176, 334)", () => {
    const at = indexOf(2, 38, "نّارِ");
    expect(read(2, 38, { stopAt: at }).on(at, "madd-arid-lissukun").length).toBe(1);
  });
  // 370: rawm belongs to every ḍammah and kasrah. The stop asked for is on
  // the named word; the fatḥah which ends the sūrah is another matter.
  it("allows rawm inside a verse which happens to close a sūrah (367–370)", () => {
    for (const [s, a, letters] of [[62, 11, "خَيْر"], [68, 52, "ذِكْر"], [18, 105, "بَشَر"], [12, 111, "شَےْء"]] as const) {
      const at = indexOf(s, a, letters);
      expect(read(s, a, { stopAt: at }, { stopVowel: "rawm" }).on(at, "rawm").length, `${s}:${a}`).toBe(1);
    }
  });
  it("gives one weight entry for the rāʾ of dhikrā at a stop (335)", () => {
    const at = indexOf(38, 45, "ذِكْرَى");
    expect(read(38, 45, { stopAt: at }).on(at, "ra-tarqiq").length).toBe(1);
  });
});

describe.skipIf(!present)("one word with a badal and a stop", () => {
  // al-Nashr I, p. 361, on yastahziʾūn, muttakiʾīn and al-maʾāb: whoever joins
  // with the long measure stops with it, whoever joins with the middle one
  // stops with it or longer; only the short one opens all three. Ghayth
  // p. 58 says the same on mustahziʾūn, before any other badal is joined to it.
  const sites = [[15, 11, "يَسْتَهْزِءُونَ"], [15, 95, "اَلْمُسْتَهْزِءِينَ"], [38, 39, "مَـَٔابٖ"], [2, 142, "لَرَءُوفٞ"]] as const;
  it("never stops shorter than the badal chosen for the same word", () => {
    for (const [s, a, letters] of sites) for (const badal of [4, 6] as const) {
      const at = indexOf(s, a, letters);
      const [madd] = read(s, a, { stopAt: at }, { maddBadal: badal, maddArid: 6 }).on(at, "madd-arid-lissukun");
      const lengths = madd!.wajh!.options.map(x => Number.parseInt(x, 10));
      expect(Math.min(...lengths), `${s}:${a} badal ${badal}`).toBe(badal);
    }
  });
  it("counts the badal of raʾāhu and al-āna in the same way", () => {
    for (const [s, a, i] of [[53, 13, 1], [81, 23, 1], [96, 7, 1], [72, 9, 8]] as const) {
      const madd = read(s, a, { stopAt: i }).on(i, "madd-arid-lissukun")[0]!;
      expect(madd.wajh!.options, `${s}:${a}`).not.toContain("2 ḥarakāt");
    }
  });
  it("refuses the shorter stop by default", () => {
    expect(() => read(15, 11, { mode: "stop" }, { maddBadal: 4, maddArid: 2 })).toThrow(RangeError);
    expect(() => read(15, 11, { mode: "stop" }, { maddBadal: 6, maddArid: 4 })).toThrow(RangeError);
  });
  it("opens the three stops to the short badal and to the excepted words (173)", () => {
    const at = indexOf(15, 11, "يَسْتَهْزِءُونَ");
    const short = read(15, 11, { stopAt: at }, { maddBadal: 2, dhawatAlYa: "fath", maddArid: 2 }).on(at, "madd-arid-lissukun")[0]!;
    expect(short.wajh!.options.length).toBe(3);
    const isra = indexOf(2, 46, "إِسْرَ");
    expect(read(2, 46, { stopAt: isra }).on(isra, "madd-arid-lissukun")[0]!.wajh!.options).toContain("2 ḥarakāt");
  });
});

describe.skipIf(!present)("the weight of a final rāʾ", () => {
  // al-Nashr II, p. 105 sets al-jawār of al-Shūrā, al-Raḥmān and al-Takwīr
  // side by side with yasr: one class, a kasrah inside the word after which
  // the yāʾ has gone. Whatever 42:30 names must be named in the other two.
  it("names the same two weights in all three places of al-jawār", () => {
    const first = indexOf(42, 30, "جَوَارِ");
    const model = read(42, 30, { stopAt: first }).on(first).find(x => x.rule === "ra-tafkhim")!.wajh!.options;
    for (const [s, a] of [[55, 22], [81, 16]] as const) {
      const at = indexOf(s, a, "جَوَارِ");
      const weight = read(s, a, { stopAt: at }).on(at).find(x => x.rule === "ra-tafkhim" || x.rule === "ra-tarqiq")!;
      expect([...weight.wajh?.options ?? []].sort(), `${s}:${a}`).toEqual([...model].sort());
    }
  });
});

describe.skipIf(!present)("endings before a connecting hamzah", () => {
  // 411 opens akhī before ushdud for Ibn Kathīr and Abū ʿAmr only. For Nāfiʿ
  // the yāʾ is sākin and falls before the shīn, as in fī l-arḍ.
  it("drops the yāʾ of akhī into ushdud (411)", () => {
    const v = read(20, 29), at = v.words.length - 1;
    expect(v.words[at]!.text).toBe("أَخِے");
    expect(v.on(at, "silent").length).toBe(1);
  });
});

describe.skipIf(!present)("the seven elevated letters", () => {
  // 1155: the seven are elevated by nature, whatever vowel they carry. The
  // Ḥafṣ output labels them with sukūn and with tanwīn as well.
  it("labels them when sākin and when carrying tanwīn", () => {
    for (const [s, a, letters, letter] of [
      [1, 7, "مَغْضُوبِ", "غ"], [2, 10, "مُصْلِحُونَ", "ص"], [2, 2, "رَزَقْنَٰهُمْ", "ق"], [2, 24, "رِّزْقاٗ", "ق"], [2, 40, "مُصَدِّقاٗ", "ق"],
    ] as const) {
      const v = read(s, a), at = indexOf(s, a, letters);
      const site = v.chars.indexOf(letter, v.words[at]!.start);
      expect(v.on(at, "tafkhim-istila").some(x => x.range[0] === site), `${s}:${a} ${letter}`).toBe(true);
    }
  });
});
