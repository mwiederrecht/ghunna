import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";

it("does not pronounce qalqalah on a consonant moved by cross-verse naql", () => {
  const source = tokenize("قَدْ").words[0]!;
  const next = tokenize("أَفْلَحَ").words[0]!;
  const opts = { riwayah: WARSH_AZRAQ, followingText: "أَفْلَحَ", alignedSourceWords: [source], alignedNextWord: next };
  const joined = annotate("قَدْ", opts);
  expect(joined.some(a => a.rule === "naql")).toBe(true);
  expect(joined.some(a => a.rule === "qalqalah-sughra")).toBe(false);
  expect(annotate("قَدْ", { ...opts, mode: "stop" }).some(a => a.rule === "qalqalah-kubra")).toBe(true);
  const nearOptions = { ...opts, followingText: "وَقَعَ", alignedNextWord: tokenize("وَقَعَ").words[0]! };
  const near = annotate("قَدْ", nearOptions);
  expect(near.some(a => a.rule === "naql")).toBe(false);
  expect(near.some(a => a.rule === "qalqalah-sughra")).toBe(true);
});
