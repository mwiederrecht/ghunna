import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { QALUN } from "../src/riwayah.js";

function read(target: string, source?: string, startFresh = false) {
  const tokens = tokenize(target, { profile: "kfgqpc" });
  const alignedSourceWords = source ? tokenize(source).words : undefined;
  return qalunReading(target, readingInput(tokens, boundariesFor(tokens, { startFresh }, "continue")),
    alignedSourceWords ? { alignedSourceWords } : {});
}

describe("conservative Qālūn reading", () => {
  it("uses an aligned source to identify connecting alif without outcome hints", () => {
    for (const [target, source] of [["اَلْحَمْدُ", "ٱلْحَمْدُ"], ["اَلرَّحْمَٰنِ", "ٱلرَّحْمَٰنِ"], ["اِهْدِنَا", "ٱهْدِنَا"]] as const) {
      expect(read(target, source).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "omitted" }));
      expect(read(target, source, true).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized" }));
    }
  });
  it("restores an aligned initial qaṭʿ hamzah from its plain alif carrier", () => {
    for (const [target, source] of [["اَلَا", "أَلَا"], ["اِنَّ", "إِنَّ"], ["وَاُوتِيَ", "وَأُوتِيَ"]] as const) {
      for (const fresh of [false, true]) {
        const reading = read(target, source, fresh);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized" }));
      }
    }
    expect(read("اَلَا", "إِلَا").items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("does not assume an unmatched or different word has the Ḥafṣ pronunciation", () => {
    expect(read("رَحِيمٌ").items.some((x) => x.kind === "unresolved")).toBe(true);
    expect(read("رَحِيمٌ", "رَحِيمٍ").items.some((x) => x.kind === "unresolved")).toBe(true);
    expect(read("رَحِيمٌ", "رَحِيمٌ").items.some((x) => x.kind === "unresolved")).toBe(false);
  });
  it("does not apply Ḥafṣ's lexical sīn substitution to Qālūn", () => {
    const reading = read("يَبْصُطُ", "يَبْصُطُ");
    expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0635 }));
    expect(reading.items.some((x) => x.kind === "consonant" && x.base === 0x0633 && x.sourceBase === 0x0635)).toBe(false);
  });
  it("normalizes independently aligned tanwīn seats and yāʾ forms", () => {
    for (const [target, source] of [["نَاراٗ", "نَارًا"], ["عُمْيٞ", "عُمْىٌ"], ["هُدٗى", "هُدًى"]] as const) {
      const reading = read(target, source);
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "tanwin" }));
    }
    expect(read("عُمْيٞ", "عَمْىٌ").items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("restores independently aligned tanwīn before bāʾ without using the printed iqlāb sign", () => {
    for (const [target, source] of [["عَلِيمُۢ بِذَاتِ", "عَلِيمٌ بِذَاتِ"], ["صُمُّۢ بُكْمٌ", "صُمٌّ بُكْمٌ"],
      ["بَصِيرِۢ بِمَا", "بَصِيرٍ بِمَا"]] as const) {
      for (const spelling of [target, target.replace("ۢ", "")]) {
        const reading = read(spelling, source);
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "tanwin", origin: expect.objectContaining({ word: 0 }) }));
      }
    }
    expect(read("عَلِيمُ عَظِيمٌ", "عَلِيمٌ عَظِيمٌ").items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
  it("restores fatḥ tanwīn written on its alif before bāʾ", () => {
    for (const [target, source] of [["أَبَداَۢ بِمَا", "أَبَدًا بِمَا"], ["عَذَاباَۢ بِمَا", "عَذَابًا بِمَا"],
      ["خَيْراَۢ بِهِ", "خَيْرًا بِهِ"]] as const) {
      for (const spelling of [target, target.replace("ۢ", "")]) {
        const reading = read(spelling, source);
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "tanwin", vowel: "fath", origin: expect.objectContaining({ word: 0 }) }));
      }
      const verse = tokenize(target, { profile: "kfgqpc" });
      const stopped = qalunReading(target, readingInput(verse, boundariesFor(verse, { stopAt: 0 }, "continue")), { alignedSourceWords: tokenize(source).words });
      expect(maddRules(stopped, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-iwad", counts: 2 }));
    }
    expect(read("أَبَداَ عَظِيمًا", "أَبَدًا عَظِيمًا").items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
  it("accepts full and superscript alif as independently aligned long ā", () => {
    for (const [target, source] of [["قَٰلَ", "قَالَ"], ["قَالَ", "قَٰلَ"], ["يُعَلِّمَٰنِ", "يُعَلِّمَانِ"]] as const) {
      for (const fresh of [false, true]) {
        const reading = read(target, source, fresh);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "long" }));
      }
    }
    expect(read("قُٰلَ", "قُالَ").items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("omits a final plural alif instead of treating it as a sākin consonant", () => {
    for (const [target, source] of [["كَفَرُواْ", "كَفَرُوا۟"], ["قَالُواْ", "قَالُوا۟"], ["ءَامَنُواْ", "ءَامَنُوا۟"],
      ["اَلرِّبَوٰاْ", "ٱلرِّبَوٰا۟"], ["تَلْوُۥاْ", "تَلْوُۥا۟"]] as const) {
      const reading = read(target, source);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "silent-always", base: 0x0627 }));
      expect(maddRules(reading, QALUN).some((a) => a.rule === "madd-lazim-kalimi-mukhaffaf")).toBe(false);
      expect(read(target.replace("ْ", ""), source).items.some((item) => item.kind === "unresolved")).toBe(false);
    }
  });
  it("does not choose an arbitrary silent letter from a printed zero", () => {
    const without = read("بَكْرَ", "بَكْرَ"), withZero = read("بَك۟رَ", "بَكْرَ");
    const sounds = (reading: ReturnType<typeof read>) => reading.items.filter((item) => item.kind === "consonant").map((item) => item.base);
    expect(sounds(withZero)).toEqual(sounds(without));
  });
  it("distinguishes the lexical carrier in ulāʾika from a sounded ū", () => {
    for (const [target, source] of [["أُوْلَٰٓئِكَ", "أُو۟لَٰٓئِكَ"], ["وَأُوْلَٰٓئِكَ", "وَأُو۟لَٰٓئِكَ"]] as const) {
      const reading = read(target, source);
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "silent-always", base: 0x0648 }));
    }
    for (const text of ["أُوتِيَ", "أُولِيَ", "مُسْتَهْزِءُونَ", "أَنْبِـُٔونِي"]) {
      const reading = read(text, text);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "damma", length: "long", carrier: "waw" }));
    }
  });
  it("restores lexical lām sounds from the independently aligned Name and relative", () => {
    for (const [target, source] of [["لِلهِ", "لِلَّهِ"], ["اَلذِينَ", "ٱلَّذِينَ"], ["وَالذِينَ", "وَٱلَّذِينَ"], ["اَللَّهُ", "ٱللَّهُ"],
      ["اَلتِي", "ٱلَّتِى"], ["اِليْلِ", "ٱلَّيْلِ"]] as const) {
      expect(read(target, source).items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(read(target, source).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0644, geminated: true }));
    }
  });
  it("recognizes prefixed hiya when the aligned source writes yāʾ as maqṣūrah", () => {
    for (const [target, source] of [["فَهْيَ", "فَهِىَ"], ["وَهْيَ", "وَهِىَ"], ["لَهْيَ", "لَهِىَ"]] as const) {
      const reading = read(target, source, true);
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sakin: true }));
    }
    expect(read("هْيَ", "هِىَ").items.some((item) => item.kind === "unresolved")).toBe(true);
  });
  it("expands the ākhir-family hamzah and long alif from independent alignment", () => {
    for (const [target, source] of [["اَلْأٓخِرَةِ", "ٱلْـَٔاخِرَةِ"], ["وَالْأٓخِرَةِ", "وَٱلْـَٔاخِرَةِ"], ["اَلْأٓخِرُ", "ٱلْـَٔاخِرُ"]] as const) {
      const reading = read(target, source);
      expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", vowel: "fatha" }));
      expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-badal", counts: 2 }));
      const withoutMaddah = read(target.replaceAll("ٓ", ""), source);
      expect(maddRules(withoutMaddah, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-badal", counts: 2 }));
    }
    // A different stem can share the same hamzah + ā carrier (e.g. 37:66).
    expect(maddRules(read("اَلْأٓكِلُ", "ٱلْـَٔاكِلُ"), QALUN)).toContainEqual(expect.objectContaining({rule: "madd-badal", counts: 2}));
    expect(read("اَلْأٓكِلُ", "ٱلْـَٔاخِرُ").items.some(item => item.kind === "unresolved")).toBe(true);
  });
  it("expands the same carrier in the independently aligned Ādam family", () => {
    for (const [target, source] of [["أٓدَمَ", "ءَادَمَ"], ["لِأٓدَمَ", "لِءَادَمَ"], ["وَأٓدَمَ", "وَءَادَمَ"]] as const) {
      for (const spelling of [target, target.replace("ٓ", "")]) {
        const reading = read(spelling, source);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", vowel: "fatha" }));
        expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-badal", counts: 2 }));
      }
    }
  });
  it("expands the aligned āyah family without a maddah hint", () => {
    for (const [target, source] of [["اَلْأٓيَٰتِ", "ٱلْـَٔايَٰتِ"], ["أٓيَةٌ", "ءَايَةٌ"], ["وَأٓيَٰتٌ", "وَءَايَٰتٌ"]] as const) {
      for (const spelling of [target, target.replace("ٓ", "")]) {
        const reading = read(spelling, source);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-badal", counts: 2 }));
      }
    }
  });
  it("opens the possessive yāʾ of innī before a moving qaṭʿ hamzah", () => {
    for (const [target, source] of [["إِنِّيَ أَعْلَمُ", "إِنِّى أَعْلَمُ"], ["إِنِّيَ إِلَىٰ", "إِنِّى إِلَىٰ"], ["وَإِنِّيَ أُرِيدُ", "وَإِنِّى أُرِيدُ"]] as const) {
      const verse = tokenize(target, { profile: "kfgqpc" }), alignedSourceWords = tokenize(source).words;
      const readAt = (stop = false) => qalunReading(target, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue")), { alignedSourceWords });
      expect(readAt().items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(readAt().items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", origin: expect.objectContaining({ word: 0, letter: verse.words[0]!.letters.length - 1 }) }));
      expect(readAt(true).items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "long", stopTail: true }));
      expect(read(target.replace("يَ", "ي"), source).items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", origin: expect.objectContaining({ word: 0, letter: verse.words[0]!.letters.length - 1 }) }));
    }
    expect(read("مِنِّيَ أَعْلَمُ", "مِنِّى أَعْلَمُ").items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
  it("opens the cited rabbī and nafsī before a kasra hamzah", () => {
    for (const [target, source] of [["رَبِّيَ إِلَىٰ", "رَبِّى إِلَىٰ"], ["وَرَبِّيَ إِلَىٰ", "وَرَبِّى إِلَىٰ"],
      ["نَفْسِيَ إِنَّ", "نَفْسِى إِنَّ"]] as const) {
      const reading = read(target, source);
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(reading.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", selected: "fath" }));
    }
    expect(read("نَفْسِيَ بَعْدُ", "نَفْسِى بَعْدُ").items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
  it("opens the sourced minnī and lī possessive yāʾs", () => {
    for (const [target, source] of [["مِنِّيَ إِلَّا", "مِنِّى إِلَّا"], ["لِيَ إِلَّا", "لِى إِلَّا"],
      ["لِيَ أَبِي", "لِى أَبِي"]] as const) {
      const reading = read(target, source);
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(reading.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", selected: "fath" }));
    }
    expect(read("مِنِّيَ بَعْدُ", "مِنِّى بَعْدُ").items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
  it("opens laʿallī before an open hamzah", () => {
    for (const [target, source] of [["لَعَلِّيَ أَرْجِعُ", "لَعَلِّى أَرْجِعُ"], ["لَعَلِّيَ أَعْمَلُ", "لَعَلِّى أَعْمَلُ"],
      ["وَلَعَلِّيَ أَبْلُغُ", "وَلَعَلِّى أَبْلُغُ"]] as const) {
      const reading = read(target, source);
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(false);
      expect(reading.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", selected: "fath", poemLines: [398] }));
    }
    expect(read("تَعَلِّيَ أَخَافُ", "تَعَلِّى أَخَافُ").items.some((item) => item.kind === "unresolved" && item.origin.word === 0)).toBe(true);
  });
  it("uses the sourced vowel in present ḥasiba and buyūt wherever they occur", () => {
    for (const [target, source, line] of [["يَحْسِبُ", "يَحْسَبُ", 538], ["تَحْسِبُوهُ", "تَحْسَبُوهُ", 538],
      ["بِيُوتِكُمْ", "بُيُوتِكُمْ", 503], ["بِيُوتًا", "بُيُوتًا", 503]] as const) {
      for (const fresh of [false, true]) {
        const reading = read(target, source, fresh);
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.vowelChoices).toContainEqual(expect.objectContaining({ selected: "kasra", poemLines: [line] }));
      }
      const verse = tokenize(target, { profile: "kfgqpc" });
      const stopped = qalunReading(target, readingInput(verse, boundariesFor(verse, { stopAt: 0 }, "continue")), { alignedSourceWords: tokenize(source).words });
      expect(stopped.vowelChoices).toContainEqual(expect.objectContaining({ selected: "kasra", poemLines: [line] }));
    }
    expect(read("حَسِبْتُمْ", "حَسِبْتُمْ").vowelChoices).toBeUndefined();
    expect(read("بِيتٌ", "بَيْتٌ").vowelChoices).toBeUndefined();
  });
  it("realizes the hamzah in huzuʾan and kufuʾan", () => {
    for (const [target, source] of [["هُزُؤاٗ", "هُزُوًا"], ["وَهُزُؤاٗ", "وَهُزُوًا"], ["كُفُؤاٗ", "كُفُوًا"]] as const) {
      const verse = tokenize(target, { profile: "kfgqpc" });
      for (const mode of ["continue", "stop"] as const) {
        const reading = qalunReading(target, readingInput(verse, boundariesFor(verse, { startFresh: true }, mode)), { alignedSourceWords: tokenize(source).words });
        expect(reading.items.some((item) => item.kind === "unresolved")).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized" }));
        expect(reading.farshReadings).toContainEqual(expect.objectContaining({ poemLines: [460, 461] }));
      }
    }
    expect(read("هُزُوًا", "هُزُوًا").farshReadings).toBeUndefined();
  });
  it("keeps the partner of an incomplete nūn–yāʾ merger without lexical gemination", () => {
    const text = "مَنْ يَّقُولُ", verse = tokenize(text, { profile: "kfgqpc" });
    const alignedSourceWords = tokenize("مَنْ يَقُولُ").words;
    const readAt = (stop = false) => qalunReading(text, readingInput(verse, boundariesFor(verse, stop ? { stopAt: 0 } : {}, "continue")), { alignedSourceWords });
    const linked = withMergerPartners(readAt(), HAFS_MERGER_PAIRS);
    expect(linked.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x064a, geminated: false, mergedFrom: [expect.objectContaining({ word: 0 })] }));
    expect(readAt(true).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x064a, geminated: false }));
  });
});
