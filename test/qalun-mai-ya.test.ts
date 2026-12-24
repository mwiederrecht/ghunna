import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { withYaat } from "../src/riwayat/common/yaat.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_MAI_SITES, qalunMaiYaPolicy } from "../src/riwayat/qalun/ordinary-possessive-ya.js";
import { annotateVerse } from "../src/verse.js";

describe("Qālūn's cited sākin yāʾs of maʿī", () => {
  it("sounds and names each yāʾ in connection, at a stop and at a start", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows), source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
      const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
    }));
    for (const site of QALUN_MAI_SITES) {
      const text = corpus.get(site.surah, site.ayah)!, verse = tokenize(text, { profile: "kfgqpc" });
      const aligned = alignedTanzilWords(corpus, source, site.surah, site.ayah)!;
      for (const boundary of [{}, { stopAt: site.word }, { stopAt: site.word - 1 }]) {
        const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue")), { alignedSourceWords: aligned, verseRef: { surah: site.surah, ayah: site.ayah } });
        const reading = withYaat({ ...raw, verseRef: { surah: site.surah, ayah: site.ayah } }, QALUN, qalunMaiYaPolicy);
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word), `${site.surah}:${site.ayah}:${site.word}`).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "long", origin: expect.objectContaining({ word: site.word, letter: 2 }) }));
        expect(reading.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-idafah", selected: "sukun", origin: expect.objectContaining({ word: site.word }) }));
        const publicResult = annotateVerse(site.surah, site.ayah, { riwayah: QALUN, corpus, ...boundary });
        expect(publicResult.annotations).toContainEqual(expect.objectContaining({ rule: "ya-idafah", range: [verse.words[site.word]!.letters[2]!.start, verse.words[site.word]!.letters[2]!.end], wajh: { selected: "sukun", options: ["sukun"] } }));
      }
    }
    const text = corpus.get(9, 84)!, verse = tokenize(text, { profile: "kfgqpc" });
    const aligned = alignedTanzilWords(corpus, source, 9, 84)!;
    const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { alignedSourceWords: aligned, verseRef: { surah: 9, ayah: 84 } });
    const reading = withYaat({ ...raw, verseRef: { surah: 9, ayah: 84 } }, QALUN, qalunMaiYaPolicy);
    expect(reading.lexicalChoices?.some((choice) => choice.rule === "ya-idafah" && choice.selected === "sukun" && choice.origin.word === 11) ?? false).toBe(false);
  });
});
