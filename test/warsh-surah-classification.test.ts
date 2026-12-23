import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import type { RuleId } from "../src/annotation.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
// A number names the sūrah ending; the next beginning is sūrah + 1.
// Classes distinguish the spoken meeting, including letter-name openings.
const classes: Record<string, readonly number[]> = {
  "tanwin to ghunnah": [4, 35, 48, 65, 67, 72, 73, 76, 78, 84, 85, 90],
  "tanwin to ikhfa": [18, 19, 24, 25, 38, 71, 86, 110, 111, 112],
  "tanwin to idgham without ghunnah": [105],
  "tanwin to iqlab": [8],
  "tanwin to izhar": [41],
  "tanwin to qaṭʿ and naql": [6, 31, 101, 104, 106],
  "tanwin to connecting article": [5, 17, 33, 34, 54, 100],
  "mim sakin to consonant": [88],
  "plural mim to qaṭʿ": [47],
  "pronominal ha to qaṭʿ": [98],
  "pronominal ha to consonant": [99],
  "added ya to consonant": [50],
  "long vowel to consonant": [75, 79, 87, 89, 91, 92],
  "long vowel to connecting hamzah": [20, 53],
  "sakin ba to qaṭʿ": [96],
  "sakin tha to qaṭʿ": [93],
  "sakin ba to consonant": [94],
  "divine name ha to consonant": [82],
  "moving ending to consonant": [3, 7, 16, 21, 22, 23, 32, 36, 51, 52, 56, 57, 58, 59, 60, 61, 63, 64, 66, 69, 74, 77, 97, 102, 103, 108, 113],
  "moving ending to opening letters": [1, 2, 9, 10, 11, 12, 13, 14, 26, 27, 28, 29, 30, 37, 39, 40, 42, 43, 44, 45, 49],
  "moving ending to qaṭʿ": [15, 55, 62, 70, 80, 81, 83, 107, 109],
  "moving ending to connecting hamzah": [46, 68, 95],
};
const expectedRules: Record<string, readonly RuleId[]> = {
  "tanwin to ghunnah": ["idgham-bighunnah"], "tanwin to ikhfa": ["ikhfa-haqiqi"],
  "tanwin to idgham without ghunnah": ["idgham-bila-ghunnah"], "tanwin to iqlab": ["iqlab"],
  "tanwin to izhar": ["izhar-halqi"], "tanwin to qaṭʿ and naql": ["naql"],
  "tanwin to connecting article": ["hamzat-wasl"], "mim sakin to consonant": ["izhar-shafawi"],
  "plural mim to qaṭʿ": ["sila-mim-jam", "madd-munfasil"],
  "pronominal ha to qaṭʿ": ["sila-ha-kinayah", "madd-munfasil"],
  "pronominal ha to consonant": ["sila-ha-kinayah"],
  "long vowel to connecting hamzah": ["silent"], "sakin ba to qaṭʿ": ["naql"], "sakin tha to qaṭʿ": ["naql"],
  "sakin ba to consonant": ["qalqalah-sughra"],
};
const initialRules: Record<string, RuleId> = {
  "tanwin to ghunnah": "idgham-bighunnah", "tanwin to ikhfa": "ikhfa-haqiqi",
  "tanwin to idgham without ghunnah": "idgham-bila-ghunnah", "tanwin to iqlab": "iqlab",
  "tanwin to izhar": "izhar-halqi", "tanwin to qaṭʿ and naql": "naql",
  "tanwin to connecting article": "hamzat-wasl", "mim sakin to consonant": "izhar-shafawi",
  "sakin ba to qaṭʿ": "naql", "sakin tha to qaṭʿ": "naql", "long vowel to connecting hamzah": "hamzat-wasl",
};

describe.skipIf(!corpus)("classification of consecutive sūrah boundaries", () => {
  it("covers each of the 113 boundaries exactly once", () => {
    expect(Object.values(classes).flat().sort((a, b) => a - b)).toEqual(Array.from({ length: 113 }, (_, i) => i + 1));
  });
  it("distinguishes a joined first word from a start after a pause, including letter-name openings", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    for (const nextSurah of [2, 3]) {
      const first = annotateVerse(nextSurah, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
      expect(first.annotations.some(a => a.rule === "madd-lazim-harfi-muthaqqal" && a.counts === 6)).toBe(true);
      expect(first.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === 0)).toBe(false);
    }
    const joined = annotateVerse(101, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
    const fresh = annotateVerse(101, 1, { corpus: corpus!, riwayah, startFresh: true });
    const initial = (result: typeof joined) => result.annotations.find(a => a.rule === "hamzat-wasl" && a.range[0] === 0);
    expect(initial(joined)?.derivation).toContain("omitted");
    expect(initial(fresh)?.derivation).toContain("starting");
  });
  it("does not invent a nūn, mīm, or naql junction after a moving ending", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    const family = new Set(["naql", "hamzat-wasl", "idgham-bighunnah", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi", "izhar-halqi", "idgham-shafawi", "ikhfa-shafawi", "izhar-shafawi"]);
    for (const kind of ["moving ending to consonant", "moving ending to opening letters", "moving ending to qaṭʿ", "moving ending to connecting hamzah"]) {
      for (const surah of classes[kind]!) {
        let ayah = 1; while (corpus!.get(surah, ayah + 1)) ayah++;
        const verse = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
        const word = tokenize(verse.text, { profile: "kfgqpc" }).words.at(-1)!;
        const tail = word.letters.at(-2)?.start ?? word.start;
        expect(verse.annotations.filter(a => a.waqfDependent && a.range[0] >= tail && family.has(a.rule)), `${surah} ${kind}`).toEqual([]);
      }
    }
  }, 120000);
  it("derives each listed contact rule and removes its joining effect at a stop", () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    for (const [kind, rules] of Object.entries(expectedRules)) for (const surah of classes[kind]!) {
      let ayah = 1;
      while (corpus!.get(surah, ayah + 1)) ayah++;
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      const word = tokenize(joined.text, { profile: "kfgqpc" }).words.at(-1)!;
      const tail = word.letters.at(-2)?.start ?? word.start;
      for (const rule of rules) {
        expect(joined.annotations.some(a => a.rule === rule && a.range[0] >= tail), `${surah} ${kind} ${rule}`).toBe(true);
        expect(stopped.annotations.some(a => a.rule === rule && a.range[0] >= tail && a.waqfDependent), `${surah} stop ${rule}`).toBe(false);
      }
      const firstRule = initialRules[kind];
      if (firstRule) {
        const first = annotateVerse(surah + 1, 1, { corpus: corpus!, riwayah, previousSurahWasl: true });
        const fresh = annotateVerse(surah + 1, 1, { corpus: corpus!, riwayah, startFresh: true });
        const firstLetter = tokenize(first.text, { profile: "kfgqpc" }).words[0]!.letters[0]!;
        const connected = first.annotations.filter(a => a.rule === firstRule && a.range[0] === firstLetter.start);
        const restarted = fresh.annotations.filter(a => a.rule === firstRule && a.range[0] === firstLetter.start);
        expect(connected.length, `${surah} next ${firstRule}`).toBeGreaterThan(0);
        if (firstRule === "hamzat-wasl") {
          expect(connected.some(a => a.derivation.includes("omitted"))).toBe(true);
          expect(restarted.some(a => a.derivation.includes("starting"))).toBe(true);
        } else expect(connected.length, `${surah} fresh ${firstRule}`).toBeGreaterThan(restarted.length);
      }
    }
  }, 120000);
});
