import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";

it("transfers qaṭʿ to final wāw al-līn before a written separator, but not to a long wāw", () => {
  const next = tokenize("إِلَىٰ").words[0]!;
  for (const [word, expected] of [["خَلَوْا", true], ["قَالُوا", false], ["مُوسَىٰ", false]] as const) {
    const source = tokenize(word).words[0]!;
    const opts = { riwayah: WARSH_AZRAQ, followingText: "إِلَىٰ", alignedSourceWords: [source], alignedNextWord: next };
    expect(annotate(word, opts).some(a => a.rule === "naql")).toBe(expected);
    expect(annotate(word, { ...opts, mode: "stop" }).some(a => a.rule === "naql" && a.waqfDependent)).toBe(false);
  }
});
