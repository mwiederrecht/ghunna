import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";

it("separates final sākin consonants from a following connecting hamzah", () => {
  const followingText = "اَلْكِتَابُ";
  const alignedNextWord = tokenize("ٱلْكِتَابُ").words[0]!;
  for (const [word, vowel] of [["عَلَيْهِمْ", "ḍammah"], ["قُلْ", "kasrah"]] as const) {
    const opts = { riwayah: WARSH_AZRAQ, followingText, alignedNextWord, alignedSourceWords: [tokenize(word).words[0]!] };
    const joined = annotate(word, opts);
    expect(joined.some(a => a.rule === "hamzat-wasl" && a.derivation.includes(vowel)), word).toBe(true);
    expect(joined.some(a => a.rule === "sila-mim-jam"), word).toBe(false);
    expect(annotate(word, { ...opts, mode: "stop" }).some(a => a.rule === "hamzat-wasl"), word).toBe(false);
  }
});
