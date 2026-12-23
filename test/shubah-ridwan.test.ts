import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { shubahRidwan } from "../src/riwayat/shubah/ridwan.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { tokenize } from "../src/tokenizer.js";
import { getVerseText } from "../src/verse.js";

describe("Shuʿbah's riḍwān", () => {
  it("makes the al-Māʾidah exception without reading printed outcome hints", () => {
    const word = tokenizeKfgqpcUthmani("رِضۡوَٰن").words[0]!;
    expect(shubahRidwan(word, 3, 15)).toEqual({ line: 548, raIndex: 0, readings: ["damma"], hafs: "kasra" });
    expect(shubahRidwan(word, 5, 16)).toEqual({ line: 548, raIndex: 0, readings: ["kasra"], hafs: "kasra" });
    expect(shubahRidwan(tokenizeKfgqpcUthmani("رَضُونَ").words[0]!, 3, 15)).toBeUndefined();
  });
  const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
  it.skipIf(!existsSync(path))("checks the source-derived rule against both complete supplied texts", () => {
    const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
    const foundShubah: string[] = [], foundHafs: string[] = [], independentShubah: string[] = [], independentHafs: string[] = [], mismatches: string[] = [];
    for (const row of rows) {
      const ref = `${row.sura_no}:${row.aya_no}`;
      const shubahText = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
      const hafsText = getVerseText(row.sura_no, row.aya_no);
      const shubah = tokenizeKfgqpcUthmani(shubahText);
      const hafs = tokenize(hafsText);
      // This independent raw-spelling census is test evidence, not a rule input.
      const spelling = /ر[ُِ]ض[ْۡ]?وَ[ٰا]ن/gu;
      for (const _match of shubahText.matchAll(spelling)) independentShubah.push(ref);
      for (const _match of hafsText.matchAll(spelling)) independentHafs.push(ref);
      for (const word of shubah.words) {
        const rule = shubahRidwan(word, row.sura_no, row.aya_no);
        if (!rule) continue;
        foundShubah.push(ref);
        if (word.letters[rule.raIndex]!.vowel !== rule.readings[0]) mismatches.push(`${ref}:shubah`);
      }
      for (const word of hafs.words) {
        const rule = shubahRidwan(word, row.sura_no, row.aya_no);
        if (!rule) continue;
        foundHafs.push(ref);
        if (word.letters[rule.raIndex]!.vowel !== rule.hafs) mismatches.push(`${ref}:hafs`);
      }
    }
    expect(foundShubah).toContain("5:16");
    expect(foundShubah).toHaveLength(13);
    expect(foundShubah).toEqual(independentShubah);
    expect(foundHafs).toEqual(independentHafs);
    expect(foundShubah).toEqual(foundHafs);
    expect(mismatches).toEqual([]);
  }, 120_000);
});
