import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateWarshVerse } from "../src/riwayat/warsh/verse.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
describe.skipIf(!corpus)("Warsh verse and sūrah junctions", () => {
  it("rejects invalid opening and boundary parameters even away from their sites", () => {
    const options = { corpus: corpus!, riwayah: WARSH_AZRAQ };
    expect(() => annotateVerse(1, 1, { ...options, openingMimAllah: 4 as 2 })).toThrow(/openingMimAllah/);
    expect(() => annotateVerse(1, 1, { ...options, previousSurahWasl: 0 as unknown as boolean })).toThrow(/previousSurahWasl/);
  });
  it("derives the last-word rule on reported joined sites, and omits it at a stop", () => {
    for (const [surah, ayah, rule] of [[2, 19, "idgham-bighunnah"], [4, 175, "idgham-bighunnah"], [104, 9, "naql"]] as const) {
      const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
      const opts = { riwayah, corpus: corpus! };
      const v = annotateVerse(surah, ayah, opts);
      const lastStart = Math.max(v.text.lastIndexOf(" "), v.text.lastIndexOf("\u00a0")) + 1;
      expect(v.annotations.some(a => a.rule === rule && a.range[0] >= lastStart), `${surah}:${ayah}`).toBe(true);
      const stop = annotateVerse(surah, ayah, { ...opts, mode: "stop" });
      expect(stop.annotations.some(a => a.rule === rule && a.range[0] >= lastStart)).toBe(false);
    }
  });
  it("drops the following article's connecting hamzah and vowels the tanwīn before it", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    const joined = annotateVerse(100, 11, { corpus: corpus!, riwayah });
    expect(joined.annotations.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("tanwīn") && a.derivation.includes("kasrah"))).toBe(true);
    const stopped = annotateVerse(100, 11, { corpus: corpus!, riwayah, mode: "stop" });
    expect(stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("tanwīn"))).toBe(false);
    const qat = annotateVerse(104, 9, { corpus: corpus!, riwayah });
    expect(qat.annotations.some(a => a.rule === "naql" && a.derivation.includes("following verse"))).toBe(true);
  });
  it("handles source-confirmed changed initial hamzahs and Nāfiʿ's relative pronoun", () => {
    const opts = { corpus: corpus!, riwayah: WARSH_AZRAQ };
    for (const [surah, ayah, rule] of [
      [2, 283, "naql"], [9, 107, "hamzat-wasl"], [18, 91, "naql"], [19, 77, "naql"],
      [37, 15, "naql"], [38, 6, "naql"], [50, 2, "naql"], [51, 15, "naql"],
      [54, 24, "naql"], [58, 12, "naql"], [106, 1, "naql"],
    ] as const) {
      const joined = annotateVerse(surah, ayah, opts), stopped = annotateVerse(surah, ayah, { ...opts, mode: "stop" });
      const last = tokenize(joined.text, { profile: "kfgqpc" }).words.at(-1)!;
      const tail = last.letters.at(-2)?.start ?? last.start;
      expect(joined.annotations.some(a => a.rule === rule && a.range[0] >= tail), `${surah}:${ayah}`).toBe(true);
      expect(stopped.annotations.some(a => a.rule === rule && a.range[0] >= tail && a.waqfDependent), `${surah}:${ayah} stop`).toBe(false);
      const next = annotateVerse(surah, ayah + 1, opts);
      const first = tokenize(next.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      expect(next.annotations.some(a => a.rule === rule && a.range[0] === first.start), `${surah}:${ayah + 1} first`).toBe(true);
    }
  });
  it("uses Warsh's ḍammah before a permanent third-letter ḍammah and kasrah otherwise", () => {
    for (const [surah, ayah, vowel] of [
      [4, 48, "ḍammah"], [12, 8, "ḍammah"], [15, 45, "ḍammah"], [17, 20, "ḍammah"],
      [17, 47, "ḍammah"], [25, 8, "ḍammah"], [38, 40, "ḍammah"], [50, 33, "ḍammah"],
      [5, 99, "kasrah"], [9, 40, "kasrah"], [9, 80, "kasrah"], [17, 13, "kasrah"],
      [35, 42, "kasrah"], [42, 43, "kasrah"], [96, 2, "kasrah"],
    ] as const) {
      const result = annotateVerse(surah, ayah, { corpus: corpus!, riwayah: WARSH_AZRAQ });
      expect(result.annotations.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("tanwīn") && a.derivation.includes(vowel)), `${surah}:${ayah}`).toBe(true);
    }
    const common = { riwayah: WARSH_AZRAQ, verseRef: { surah: 2, ayah: 1 } };
    for (const [text, source, vowel] of [["اُدْخُلُوا", "ٱدْخُلُوا", "ḍammah"], ["اِمْشُوا", "ٱمْشُوا", "kasrah"], ["اِقْضُوا", "ٱقْضُوا", "kasrah"]] as const) {
      const opts = { ...common, followingText: text, alignedNextWord: tokenize(source).words[0]! };
      expect(annotate("عَلِيمٌ", opts).some(a => a.rule === "hamzat-wasl" && a.derivation.includes(vowel))).toBe(true);
    }
  });
  it("exposes the joined rule on the first word of the following sūrah", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    const joined = annotateVerse(5, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
    const fresh = annotateVerse(5, 1, { corpus: corpus!, riwayah, startFresh: true });
    expect(joined.annotations.some(a => a.rule === "idgham-bighunnah" && a.range[0] === 0)).toBe(true);
    expect(fresh.annotations.some(a => a.rule === "idgham-bighunnah" && a.range[0] === 0)).toBe(false);
  });
  it("elides the final long vowel before hamzat al-waṣl at 20→21 and 53→54", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    for (const [surah, ayah] of [[20, 134], [53, 61]] as const) {
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      expect(joined.annotations.some(a => a.rule === "silent" && a.derivation.includes("long vowel") && a.derivation.includes("connecting hamzah")), `${surah}`).toBe(true);
      expect(stopped.annotations.some(a => a.rule === "silent" && a.derivation.includes("long vowel") && a.derivation.includes("connecting hamzah"))).toBe(false);
      const next = annotateVerse(surah + 1, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
      const initial = tokenize(next.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
      expect(next.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === initial.start && a.derivation.includes("omitted")), `${surah}`).toBe(true);
    }
  });
  it("puts a two-hamzah junction on both verse texts", () => {
    const opts = { corpus: corpus!, riwayah: WARSH_AZRAQ };
    const first = annotateVerse(14, 29, opts), second = annotateVerse(14, 30, opts);
    const last = tokenize(first.text, { profile: "kfgqpc" }).words.at(-1)!.letters.at(-1)!;
    const source = first.annotations.find(a => a.rule === "hamzatayn-kalimatayn" && a.range[0] === last.start);
    const target = second.annotations.find(a => a.rule === "hamzatayn-kalimatayn");
    expect(source?.wajh).toEqual(target?.wajh);
    expect(source?.wajh?.selected).toBe("ibdal-waw");
    expect(annotateVerse(14, 29, { ...opts, mode: "stop" }).annotations.some(a => a.rule === "hamzatayn-kalimatayn" && a.range[0] === last.start)).toBe(false);
  });
  it("transfers the next hamzah to a preceding sākin consonant at 96→97", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    const joined = annotateVerse(96, 20, { corpus: corpus!, riwayah });
    const last = tokenize(joined.text, { profile: "kfgqpc" }).words.at(-1)!.letters.at(-1)!;
    expect(joined.annotations.some(a => a.rule === "naql" && a.range[0] === last.start)).toBe(true);
    expect(joined.annotations.some(a => a.rule === "qalqalah-sughra" && a.range[0] === last.start)).toBe(false);
    const next = annotateVerse(97, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
    expect(next.annotations.some(a => a.rule === "naql" && a.range[0] === 0)).toBe(true);
    expect(next.annotations.some(a => a.rule === "silent" && a.range[0] === 0)).toBe(true);
  });
  it("drops the first hamzah of 94:1 after naql from 93:11", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const };
    const joined = annotateVerse(93, 11, { corpus: corpus!, riwayah });
    const stopped = annotateVerse(93, 11, { corpus: corpus!, riwayah, mode: "stop" });
    const last = tokenize(joined.text, { profile: "kfgqpc" }).words.at(-1)!.letters.at(-1)!;
    expect(joined.annotations.some(a => a.rule === "naql" && a.range[0] === last.start)).toBe(true);
    expect(stopped.annotations.some(a => a.rule === "naql" && a.range[0] === last.start && a.waqfDependent)).toBe(false);
    const next = annotateVerse(94, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
    const fresh = annotateVerse(94, 1, { corpus: corpus!, riwayah, startFresh: true });
    expect(next.annotations.some(a => a.rule === "silent" && a.range[0] === 0)).toBe(true);
    expect(fresh.annotations.some(a => a.rule === "silent" && a.range[0] === 0)).toBe(false);
  });
  it("distinguishes an article whose lām receives naql from an ordinary article", () => {
    const previous = "عَادًا";
    const opts = { riwayah: WARSH_AZRAQ, verseRef: { surah: 53, ayah: 1 } };
    const original = (text: string) => tokenize(text).words[0]!;
    const merged = annotate(previous, { ...opts, followingText: "اَلُولَىٰ", alignedNextWord: original("ٱلْأُولَىٰ") } as typeof opts);
    expect(merged.some(a => a.rule === "idgham-bila-ghunnah")).toBe(true);
    expect(merged.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("tanwīn"))).toBe(false);
    const ordinary = annotate(previous, { ...opts, followingText: "اَلْقَارِعَةُ", alignedNextWord: original("ٱلْقَارِعَةُ") } as typeof opts);
    expect(ordinary.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("kasrah"))).toBe(true);
  });
  it("exposes mīm rules on the first word, but not after a moving mīm or fresh start", () => {
    const opts = { riwayah: WARSH_AZRAQ, verseRef: { surah: 2, ayah: 2 }, precedingText: "لَهُمْ" };
    for (const [text, rule] of [["بِهِ", "ikhfa-shafawi"], ["لَهُ", "izhar-shafawi"], ["مِنْ", "idgham-shafawi"]] as const) {
      expect(annotate(text, opts).some(a => a.rule === rule && a.range[0] === 0)).toBe(true);
      expect(annotate(text, { ...opts, startFresh: true }).some(a => a.rule === rule && a.range[0] === 0)).toBe(false);
      expect(annotate(text, { ...opts, precedingText: "لَهُمُ" }).some(a => a.rule === rule && a.range[0] === 0)).toBe(false);
    }
  });
  it("makes the divine name heavy after the opening mīm's connecting fatḥah", () => {
    const joined = annotateVerse(3, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ });
    const divineName = tokenize(joined.text, { profile: "kfgqpc" }).words[1]!;
    const heavy = joined.annotations.find(a => a.rule === "lam-jalalah-tafkhim" && a.range[0] >= divineName.start && a.range[1] <= divineName.end);
    expect(heavy?.trigger.description).toBe(heavy?.name.english);
    expect(heavy).toBeDefined();
    expect(joined.annotations.some(a => a.rule === "lam-jalalah-tarqiq" && a.range[0] >= divineName.start && a.range[1] <= divineName.end)).toBe(false);
  });
  it("retains both lengths when Āl ʿImrān's opening and the divine name are in separate records", () => {
    const verses = new Map([["3:1", "أَلَٓمِّٓ"], ["3:2", "اَ۬للَّهُ"], ["2:1", "أَلَٓمِّٓ"], ["2:2", "اَ۬للَّهُ"]]);
    const split = { size: verses.size, get: (surah: number, ayah: number) => verses.get(`${surah}:${ayah}`) };
    // The public function asks for the whole text; this division is no edition's.
    const read = (surah: number, ayah: number, opts: AnnotateVerseOptions) =>
      annotateWarshVerse(surah, ayah, split.get(surah, ayah)!, WARSH_AZRAQ, { ...opts, corpus: split }, new Map());
    for (const count of [2, 6] as const) {
      const joined = read(3, 1, { openingMimAllah: count });
      expect(joined.annotations.find(a => a.derivation.includes("final mīm of the opening"))?.counts).toBe(count);
    }
    const next = read(3, 2, {});
    expect(next.annotations.some(a => a.rule === "lam-jalalah-tafkhim")).toBe(true);
    expect(next.annotations.some(a => a.rule === "lam-jalalah-tarqiq")).toBe(false);
    const stopped = read(3, 1, { mode: "stop", openingMimAllah: 2 });
    expect(stopped.annotations.some(a => a.derivation.includes("final mīm of the opening"))).toBe(false);
    const nearMiss = read(2, 1, { openingMimAllah: 2 });
    expect(nearMiss.annotations.some(a => a.derivation.includes("final mīm of the opening"))).toBe(false);
  });
  it("selects both lengths of the opening mīm before Allāh independently", () => {
    for (const count of [2, 6] as const) {
      const v = annotateVerse(3, 1, { corpus: corpus!, riwayah: WARSH_AZRAQ, openingMimAllah: count });
      const mim = v.annotations.find(a => a.derivation.includes("final mīm of the opening"));
      expect(mim?.counts).toBe(count);
      expect(mim?.trigger.description).toBe(mim?.name.english);
    }
  });
});
