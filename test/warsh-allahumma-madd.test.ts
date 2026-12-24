import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { LAM } from "../src/chars.js";

it("marks the implicit long alif of Allāhumma in connection and at a stop", () => {
  const text = "اَ۬للَّهُمَّ";
  const lam = tokenize(text, { profile: "kfgqpc" }).words[0]!.letters.find(l => l.base === LAM && l.shadda)!;
  for (const mode of ["continue", "stop"] as const) for (const startFresh of [false, true]) {
    const annotations = annotate(text, { riwayah: WARSH_AZRAQ, mode, startFresh });
    const a = annotations.filter(x => x.rule === "madd-tabii" && x.range[0] === lam.start);
    expect(a, `${mode} ${startFresh}`).toHaveLength(1);
    expect(a[0]?.counts).toBe(2);
    expect(a[0]?.confidence).toBe("certain");
  }
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("finds all five Allāhumma words in connection, stopping and a fresh start", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  for (const [s, a] of [[3,26],[5,116],[8,32],[10,10],[39,43]] as const) {
    const text = corpus.get(s, a)!;
    const word = tokenize(text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "اللهم")!;
    const lam = word.letters.find(l => l.base === LAM && l.shadda)!;
    for (const extra of [{}, { stopAt: word.index }, word.index ? { stopAt: word.index - 1 } : { startFresh: true }]) {
      const annotations = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus, ...extra }).annotations;
      const labels = annotations.filter(x => x.rule === "madd-tabii" && x.range[0] === lam.start);
      expect(labels, `${s}:${a}`).toHaveLength(1);
      expect(labels[0]?.counts).toBe(2);
    }
  }
});
