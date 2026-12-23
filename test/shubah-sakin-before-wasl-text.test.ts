import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { shubahFirstSakinBeforeDammWasl } from "../src/riwayat/shubah/usul.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(path))("checks the source's ordinary-sākin examples before ḍamma waṣl", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
  const cases = [{ ref: "17:110", indices: [0, 3] }, { ref: "73:3", indices: [1] },
    { ref: "12:31", indices: [13] }, { ref: "71:3", indices: [0] }, { ref: "6:10", indices: [0] }];
  const reading = shubahFirstSakinBeforeDammWasl({ continues: true, first: "ordinary-consonant", nextBeginsWithWasl: true, nextInitialVowel: "damma" });
  for (const c of cases) {
    const words = tokenizeKfgqpcUthmani(verses.get(c.ref)!.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words;
    for (const index of c.indices) expect(words[index]!.letters.at(-1)?.vowel, `${c.ref}:${index}`).toBe(reading?.vowel);
  }
});
