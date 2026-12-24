import { JEEM } from "../src/chars.js";
import { annotateVerse } from "../src/verse.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { QALUN } from "../src/riwayah.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_FARSH } from "../src/riwayat/qalun/farsh-readings.js";
import { farshPositions } from "../src/riwayat/common/farsh-table.js";

describe("Qālūn’s fixed readings in the Madanī division", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
  it("retains the source reading through junctions, stops and restarts, only at the cited location", () => {
    const seen = new Set<string>();
    for (const site of QALUN_FARSH) {
      const { surah, ayah, word } = site, key = [surah, ayah, word].join(":");
      expect(seen.has(key), key).toBe(false);
      seen.add(key);
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const state of [{}, { stopAt: word }, word ? { stopAt: word - 1 } : { startFresh: true }]) {
        const input = readingInput(verse, boundariesFor(verse, state, "continue"));
        const reading = qalunReading(text, input, { verseRef: {surah, ayah} });
        expect(reading.items.some(i => i.kind === "unresolved" && i.origin.word === word), key).toBe(false);
        expect(reading.farshReadings?.find(f => f.origin.word === word)?.selected.name, key).toBe(site.readings[0].name);
        const slots = input.flatMap(i => i.kind === "position" && i.position.word === word ? [i.position] : []);
        const elsewhere = qalunReading(text, input, { verseRef: { surah, ayah: 400 } });
        expect(elsewhere.farshReadings?.some(f => f.origin.word === word && f.selected.name === site.readings[0].name) ?? false, key).toBe(false);
        const stripped = slots.map(p => ({ ...p, vowel: null, tanwin: null, shadda: false }));
        expect(farshPositions(site, stripped, state.stopAt === word), key).toEqual(farshPositions(site, slots, state.stopAt === word));
      }
    }
  }, 30000);
  it.each([
    [2, 8, 5, 3, "kasra", false], // 445, yukhādiʿūna
    [2, 9, 11, 2, "kasra", true], // 446, yukadhdhibūna
    [2, 176, 9, 3, "damma", true], // 499, wa-lākin al-birru
    [78, 37, 0, 1, "damma", true], // 1100, rabbu
    [85, 22, 2, 4, "damma", false], // 1107, maḥfūẓu
    [111, 4, 1, 1, "fatha", true], // 1120, ḥammālatu
  ] as const)("realizes the cited consonant at %i:%i:%i", (surah, ayah, word, letter, sourceVowel, geminated) => {
    const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { verseRef: {surah, ayah} });
    expect(reading.items.find(i => i.kind === "consonant" && i.origin.word === word && i.origin.letter === letter))
      .toMatchObject({sourceVowel, geminated});
  });
});

describe("further cited Nāfiʿ words", () => {
  it("derives each sounded form at the join, stop and start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, line] of [[7, 25, 9, 683], [7, 144, 6, 698], [8, 11, 1, 715], [8, 18, 4, 717],
      [10, 33, 2, 661], [10, 96, 4, 661], [14, 21, 8, 489], [42, 30, 9, 489]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
      }
    }
  });
});

describe("cited repeated verb readings", () => {
  it("resolves each Qālūn site and cites its distinct poem line", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [[12, 109, 6, 783], [16, 43, 6, 783], [21, 7, 5, 783], [21, 25, 7, 783],
      [10, 45, 1, 667], [25, 17, 1, 921], [34, 40, 1, 667], [8, 66, 14, 722], [8, 67, 9, 722]] as const;
    for (const [surah, ayah, word, line] of sites) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
      }
    }
  });
});

describe("cited Nāfiʿ readings in Yūnus and Hūd", () => {
  it("resolves the cited forms at the join, stop and fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [[10, 23, 15, 746], [10, 88, 13, 663], [11, 65, 12, 761], [11, 70, 8, 763], [11, 108, 2, 766],
      [11, 111, 0, 766], [11, 111, 2, 767], [11, 80, 8, 765], [15, 65, 0, 765], [44, 22, 0, 765],
      [20, 76, 4, 765], [20, 76, 5, 765], [26, 52, 3, 765], [26, 52, 4, 765]] as const;
    for (const [surah, ayah, word, line] of sites) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, ...(word ? [{ stopAt: word - 1 }] : [{ startFresh: true }])]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if ((surah === 20 && word === 5) || (surah === 26 && word === 4)) {
          const fresh = "stopAt" in boundary && boundary.stopAt === word - 1;
          expect(reading.items.some((item) => item.kind === "wasl" && item.origin.word === word && item.state === (fresh ? "realized" : "omitted"))).toBe(true);
        }
        if ((surah === 20 && word === 4) || (surah === 26 && word === 3)) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.vowel === "kasra" && item.origin.letter === 1)).toBe(!stopped);
        }
      }
    }
  });
});

describe("cited Nāfiʿ readings in al-Raʿd through al-Naḥl", () => {
  it("resolves the cited forms at connection, stop and fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [[13, 19, 12, 795], [13, 34, 29, 795], [13, 43, 14, 796], [15, 8, 1, 802], [15, 8, 2, 802],
      [15, 54, 7, 804], [16, 12, 7, 687], [16, 80, 14, 813], [16, 96, 7, 813]] as const;
    for (const [surah, ayah, word, line] of sites) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if (surah === 16 && ayah === 12) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "tanwin" && item.origin.word === word && item.vowel === "kasr")).toBe(!stopped);
        }
      }
    }
  });
});

describe("cited Nāfiʿ readings in al-Tawbah", () => {
  it("resolves the omitted conjunction, the passive verbs and hār", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [ayah, word, line] of [[108, 0, 735], [110, 1, 735], [110, 2, 735], [110, 11, 735], [110, 12, 735], [110, 16, 323]] as const) {
      const text = corpus.get(9, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, ...(word ? [{ stopAt: word - 1 }] : [{ startFresh: true }])]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, 9, ayah)!, verseRef: { surah: 9, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `9:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((item) => item.origin.word === word && item.poemLines.includes(line)), `9:${ayah}:${word}`).toBe(true);
        if (word === 16) {
          const result = annotateVerse(9, ayah, { corpus, riwayah: QALUN, ...boundary });
          expect(result.annotations.some((item) => item.rule === "imala-kubra" && item.range[0] >= verse.words[word]!.start && item.range[0] < verse.words[word]!.end)).toBe(true);
        }
      }
    }
  });
});

describe("cited Nāfiʿ words in Yūnus and al-Tawbah", () => {
  it("resolves the words and their sounded hamzah and vowels at each boundary", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const [surah, ayah, word, line] of [[10, 2, 24, 742], [10, 5, 19, 742], [10, 5, 20, 742], [10, 103, 8, 753], [9, 111, 10, 736]] as const) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if (surah === 10 && ayah === 5 && word === 20) {
          expect(reading.items.some((item) => item.kind === "hamzah" && item.origin.word === word && item.vowel === "fatha")).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.vowel === "fatha" && item.length === "long")).toBe(true);
        }
        if (surah === 10 && ayah === 103 && word === 8 && "stopAt" in boundary && boundary.stopAt === word) {
          expect(reading.items.some((item) => item.kind === "consonant" && item.base === JEEM && item.origin.word === word && item.stopTail)).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.length === "long" && item.origin.word === word)).toBe(false);
        }
      }
    }
  });
});

describe("cited Nāfiʿ forms in Hūd and Yūsuf", () => {
  it("resolves the cited sounds in connection, at a stop and from a fresh start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    const sites = [[11, 46, 11, 760], [12, 12, 3, 775], [12, 13, 2, 393], [12, 19, 7, 775],
      [12, 36, 7, 390], [12, 36, 13, 390], [12, 38, 2, 400], [12, 47, 4, 779], [12, 64, 13, 780]] as const;
    for (const [surah, ayah, word, line] of sites) {
      const text = corpus.get(surah, ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      for (const boundary of [{}, { stopAt: word }, { stopAt: word - 1 }]) {
        const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")),
          { riwayah: QALUN, alignedSourceWords: alignedTanzilWords(corpus, source, surah, ayah)!, verseRef: { surah, ayah } });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === word), `${surah}:${ayah}:${word}`).toBe(false);
        expect(reading.farshReadings?.some((entry) => entry.origin.word === word && entry.poemLines.includes(line)), `${surah}:${ayah}:${word}`).toBe(true);
        if (surah === 12 && ayah === 12) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.origin.letter === 3 && item.vowel === "kasra")).toBe(!stopped);
        }
        if (surah === 12 && ayah === 19) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "consonant" && item.origin.word === word && item.origin.letter === 6)).toBe(true);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.origin.letter === 6 && item.vowel === "fatha")).toBe(!stopped);
        }
        if (ayah === 13 || ayah === 36 || ayah === 38) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.lexicalChoices?.some((choice) => choice.origin.word === word && choice.rule === "ya-idafah" && choice.selected === (stopped ? "sukun" : "fath"))).toBe(true);
        }
        if (ayah === 47 || ayah === 64) {
          const stopped = "stopAt" in boundary && boundary.stopAt === word;
          expect(reading.items.some((item) => item.kind === "tanwin" && item.origin.word === word)).toBe(!stopped);
          expect(reading.items.some((item) => item.kind === "vowel" && item.origin.word === word && item.cause === "iwad")).toBe(stopped);
        }
      }
    }
  });
});
