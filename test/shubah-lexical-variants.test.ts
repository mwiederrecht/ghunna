import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_TADHAKKARUN_GENDER, shubahMakanat, shubahTadhakkarun } from "../src/riwayat/shubah/lexical-variants.js";

it("distinguishes the two cited lexical forms from near misses", () => {
  const word = (text: string) => tokenizeKfgqpcUthmani(text).words[0]!;
  expect(SHUBAH_TADHAKKARUN_GENDER.line).toBe(681);
  expect(shubahTadhakkarun(word("تَذَّكَّرُونَ"))?.line).toBe(677);
  expect(shubahTadhakkarun(word("يَتَذَكَّرُونَ"))).toBeUndefined();
  expect(shubahTadhakkarun(word("وَيَتَذَكَّرُونَ"))).toBeUndefined();
  expect(shubahMakanat(word("مَكَانَٰتِكُمۡ"))?.line).toBe(669);
  expect(shubahMakanat(word("مَكَانَٰتِهِمۡ"))?.line).toBe(669);
  expect(shubahMakanat(word("مَكَانَهُۥ"))).toBeUndefined();
});

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((path) => !existsSync(path)))("checks each family against an independent raw-spelling census in both texts", () => {
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  expect([shubah.length, hafs.length]).toEqual([6236, 6236]);
  for (const [rows, isShubah] of [[shubah, true], [hafs, false]] as const) {
    const found = [0, 0], raw = [0, 0], mistakes: string[] = [];
    for (const row of rows) {
      const ref = `${"sura_no" in row ? row.sura_no : row.sora}:${row.aya_no}`;
      // Start at a word boundary: y-atadhakkarūn is a different verb form.
      raw[0]! += [...row.aya_text.matchAll(/(?:^|[ \u00a0])(?:[وف]َ)?تَذّ?َكَّرُونَ/gu)].length;
      raw[1]! += [...row.aya_text.matchAll(/مَكَانَٰ?تِ(?:كُم|هِم)/gu)].length;
      for (const word of tokenizeKfgqpcUthmani(row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words) {
        const t = shubahTadhakkarun(word), m = shubahMakanat(word);
        if (t) { found[0]!++; if (word.letters[t.dhalIndex]?.shadda !== isShubah) mistakes.push(ref); }
        if (m) { found[1]!++; const source = [...row.aya_text].slice(word.start, word.end).join("");
          if (source.includes("نَٰ") !== isShubah) mistakes.push(ref); }
      }
    }
    expect(found).toEqual(raw);
    expect(found[0]).toBeGreaterThan(10);
    expect(found[1]).toBeGreaterThan(1);
    expect(mistakes).toEqual([]);
  }
}, 120_000);
