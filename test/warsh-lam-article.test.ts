import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

it("identifies the article lām in interrogative al-dhakarayn, al-lahw and al-lahab", () => {
  for (const text of ["اٰلذَّكَرَيْنِ", "اَ۬للَّهْوِ", "اَ۬للَّهَبِ"]) {
    const annotations = annotate(text, { riwayah: WARSH_AZRAQ });
    expect(annotations.filter(a => a.rule === "lam-shamsiyyah"), text).toHaveLength(1);
  }
  expect(annotate("اَ۬للَّهُ", { riwayah: WARSH_AZRAQ }).some(a => a.rule === "lam-shamsiyyah")).toBe(false);
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("labels the three cited corpus sites in connection and at a stop", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  for (const [s, a, offset] of [[6,144,94],[62,11,128],[77,31,35]] as const) for (const mode of ["continue", "stop"] as const) {
    const labels = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus, mode }).annotations.filter(x => x.rule === "lam-shamsiyyah" && x.range[0] === offset);
    expect(labels, `${s}:${a} ${mode}`).toHaveLength(1);
    expect(labels[0]?.confidence).toBe("certain");
  }
});
