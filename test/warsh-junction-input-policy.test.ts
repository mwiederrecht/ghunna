import { expect, it } from "vitest";
import { IMALA, TASHIL } from "../src/chars.js";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";

it("does not select a junction from outcome marks on either aligned word", () => {
  const source = tokenize("عَادًا").words[0]!;
  const next = tokenize("ٱلْأُولَىٰ").words[0]!;
  const poison = (word: typeof source) => ({ ...word, letters: word.letters.map(letter => ({
    ...letter, silent: "always" as const, ortho: [IMALA, TASHIL], hints: [0x0653, 0x06df, 0x06e2],
  })) });
  const common = { riwayah: WARSH_AZRAQ, followingText: "اَلُولَىٰ" };
  const originalOpts = { ...common, alignedSourceWords: [source], alignedNextWord: next };
  const alteredOpts = { ...common, alignedSourceWords: [poison(source)], alignedNextWord: poison(next) };
  const original = annotate("عَادًا", originalOpts);
  const altered = annotate("عَادًا", alteredOpts);
  expect(altered).toEqual(original);
  expect(original.some(a => a.rule === "idgham-bila-ghunnah")).toBe(true);
});
