import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize, type Word } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { haKinayahRules, withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN_HA_WORDS, QALUN_YARAHU, qalunHaPolicy } from "../src/riwayat/qalun/ha-kinayah.js";
import { stopRules } from "../src/riwayat/common/stops.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);

describe("Qālūn's cited hāʾ exceptions", () => {
  it("resolves every indexed word in the recitation's own verse count", () => {
    for (const site of QALUN_HA_WORDS) {
      const text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
      for (const stop of [false, true]) {
        const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: site.word } : {}, "continue")),
          { verseRef: { surah: site.surah, ayah: site.ayah }, riwayah: QALUN });
        expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
        expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sourceVowel: site.vowel,
          origin: expect.objectContaining({ word: site.word, letter: site.bases.length - 1 }) }));
      }
    }
  });
  it("offers qaṣr and ṣilah in yaʾtihi, but not across a stop", () => {
    const site = QALUN_HA_WORDS.find((entry) => entry.parameter === "yatihiHa")!;
    const text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
    const aligned: (Word | undefined)[] = [];
    aligned[site.word + 1] = tokenize("مُؤْمِنًا").words[0];
    for (const selected of ["qasr", "sila"] as const) {
      const params = { ...QALUN, yatihiHa: selected }, ref = { surah: site.surah, ayah: site.ayah };
      const read = (stop = false) => withHaKinayah({ ...qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: site.word } : {}, "continue")),
        { verseRef: ref, riwayah: params, alignedSourceWords: aligned }), verseRef: ref }, qalunHaPolicy(params));
      expect(haKinayahRules(read())).toContainEqual(expect.objectContaining({ rule: selected === "sila" ? "sila-ha-kinayah" : "qasr-ha-kinayah",
        wajh: { selected, options: ["qasr", "sila"] } }));
      expect(haKinayahRules(read(true)).some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
    }
  });
  it("does not resolve an unaligned homograph at another location", () => {
    const site = QALUN_HA_WORDS[0]!, text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
    const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, {}, "continue")), { verseRef: { surah: 5, ayah: site.ayah } });
    expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(true);
    const different = tokenize("مَا يَعْلَهُ أَحَدٌ");
    const base = resolveReading(different.text, readingInput(different, boundariesFor(different, {}, "continue")));
    const atSameLocation = withHaKinayah({ ...base, verseRef: { surah: 20, ayah: 74 } }, qalunHaPolicy(QALUN));
    expect(haKinayahRules(atSameLocation).some((a) => a.rule === "qasr-ha-kinayah")).toBe(false);
  });
  it("honors both sourced approaches to rawm on pronominal hāʾ", () => {
    const site = QALUN_HA_WORDS.find((entry) => entry.parameter === "yatihiHa")!;
    const text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
    const read = (stopHaKinayah: "restricted" | "allow-all") => {
      const params = { ...QALUN, stopHaKinayah }, verseRef = { surah: site.surah, ayah: site.ayah };
      const reading = qalunReading(text, readingInput(tokens, boundariesFor(tokens, { stopAt: site.word }, "continue")), { verseRef, riwayah: params });
      return withHaKinayah({ ...reading, verseRef }, qalunHaPolicy(params));
    };
    expect(stopRules(read("restricted")).some((a) => a.rule === "rawm" && a.range[0] === tokens.words[site.word]!.letters.at(-1)!.start)).toBe(false);
    expect(stopRules(read("allow-all")).some((a) => a.rule === "rawm" && a.range[0] === tokens.words[site.word]!.letters.at(-1)!.start)).toBe(true);
  });
  it("links yarahu in al-Balad and both Zilzāl verses, but not at a stop", () => {
    for (const site of QALUN_YARAHU) {
      const text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
      const aligned: (Word | undefined)[] = [];
      if (site.surah === 90) aligned[site.word + 1] = tokenize("أَحَدٌ").words[0];
      const nextText = "وَمَنْ", nextTokens = tokenize(nextText);
      const following = resolveReading(nextText, readingInput(nextTokens, boundariesFor(nextTokens, {}, "continue")));
      const verseRef = { surah: site.surah, ayah: site.ayah };
      const read = (stop = false) => withHaKinayah({ ...qalunReading(text, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: site.word } : {}, "continue")),
        { verseRef, alignedSourceWords: aligned }), verseRef, following }, qalunHaPolicy(QALUN));
      expect(haKinayahRules(read())).toContainEqual(expect.objectContaining({ rule: "sila-ha-kinayah", citation: { text: "shatibiyyah", lines: [164, 165] } }));
      expect(haKinayahRules(read(true)).some((a) => a.rule === "sila-ha-kinayah")).toBe(false);
      expect(stopRules(read(true)).some((a) => a.rule === "rawm")).toBe(true);
    }
  });
});
