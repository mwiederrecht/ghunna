import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";

it("distinguishes the preposition min from man before an article", () => {
  const followingText = "اَللَّهُ";
  const alignedNextWord = tokenize("ٱللَّهُ").words[0]!;
  const common = { riwayah: WARSH_AZRAQ, followingText, alignedNextWord };
  const min = annotate("مِنْ", { ...common, alignedSourceWords: [tokenize("مِنْ").words[0]!] });
  const man = annotate("مَنْ", { ...common, alignedSourceWords: [tokenize("مَنْ").words[0]!] });
  expect(min.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("fatḥah"))).toBe(true);
  expect(man.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("kasrah"))).toBe(true);
  expect(annotate("مِنْ", { ...common, mode: "stop" }).some(a => a.rule === "hamzat-wasl")).toBe(false);
});
