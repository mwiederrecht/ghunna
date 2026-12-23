import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse, getVerseText } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { BEH, HAMZA_FAMILY, WAW } from "../src/chars.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";

it("identifies the special naql in al-ṣābūn against its original hamzah", () => {
  // al-Shāṭibiyyah 460; Ghayth al-Nafʿ, al-Māʾidah on al-ṣābūn.
  const text = "وَالصَّٰبُونَ";
  const source = tokenize(getVerseText(5, 69)).words.find(w => w.letters.some((l, i) =>
    l.base === BEH && l.vowel === "kasra" && HAMZA_FAMILY.has(w.letters[i + 1]?.base ?? -1) && w.letters[i + 1]?.vowel === "damma" && w.letters[i + 2]?.base === WAW))!;
  expect(source).toBeDefined();
  const target = tokenize(text, { profile: "kfgqpc" }).words[0]!;
  const ba = target.letters.find(l => l.base === BEH)!;
  const uncertain = annotate(text, { riwayah: WARSH_AZRAQ });
  expect(uncertain.find(a => a.rule === "naql" && a.range[0] === ba.start)?.confidence).toBe("flagged");
  const sourced = annotate(text, { riwayah: WARSH_AZRAQ, alignedSourceWords: [source] });
  const naql = sourced.find(a => a.rule === "naql" && a.range[0] === ba.start)!;
  expect(naql.confidence).toBe("certain");
  expect(naql.citation.lines).toContain(460);
  expect(naql.derivation).toContain("ḍammah");
  expect(annotate("وَالصَّٰبِينَ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "naql" && a.citation.lines.includes(460))).toBe(false);
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("labels the sourced al-ṣābūn occurrence in the Warsh corpus", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  // The Warsh corpus numbers this standard 5:69 verse as 5:71.
  const verse = annotateVerse(5, 71, { riwayah: WARSH_AZRAQ, corpus });
  const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => /^(?:و|ف)?الص(?:ا)?بون$/u.test(tanwinSkeleton(w)))!;
  expect(word).toBeDefined();
  const ba = word.letters.find(l => l.base === BEH)!;
  expect(verse.annotations.find(a => a.rule === "naql" && a.range[0] === ba.start && a.citation.lines.includes(460))?.confidence).toBe("certain");
});
