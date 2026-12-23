import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";

it("merges tanwīn into the moving lām of al-ism rather than the ordinary sākin article", () => {
  const opts = { riwayah: WARSH_AZRAQ, followingText: "اَلِاسْمُ", alignedNextWord: tokenize("ٱلِٱسْمُ").words[0]! };
  const joined = annotate("عَلِيمٌ", opts);
  expect(joined.some(a => a.rule === "idgham-bila-ghunnah")).toBe(true);
  expect(joined.some(a => a.rule === "hamzat-wasl" && a.derivation.includes("tanwīn"))).toBe(false);
  expect(annotate("عَلِيمٌ", { ...opts, mode: "stop" }).some(a => a.rule === "idgham-bila-ghunnah")).toBe(false);
});
