import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { ALEF_MAKSURA, DAGGER_ALIF, LAM, TEH, YEH } from "../src/chars.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

it.skipIf(!corpus)("identifies the aligned plural al-lātī and its two-count vowel", () => {
  // Wāfī 387–388 names al-lātī; 965–966 lists the four distinct al-lāʾī sites.
  for (const [s, a, count] of [[4, 15, 1], [4, 23, 3], [4, 34, 1], [4, 126, 1],
    [12, 50, 1], [24, 58, 1], [33, 50, 2]] as const) {
    const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
    const readings = v.annotations.filter(x => x.rule === "madd-tabii" && x.citation.lines.includes(387));
    expect(readings, `${s}:${a}`).toHaveLength(count);
    for (const reading of readings) {
      expect(reading.confidence).toBe("certain");
      expect(reading.counts).toBe(2);
      expect(reading.citation.lines).toContain(965);
      const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => w.start <= reading.range[0] && reading.range[1] <= w.end);
      expect(word).toBeDefined();
    }
  }
  for (const [s, a] of [[2, 23], [33, 4], [58, 2], [65, 4]] as const) {
    const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus! });
    expect(v.annotations.some(x => x.rule === "madd-tabii" && x.citation.lines.includes(387))).toBe(false);
  }
});

it("does not infer a plural from a mismatched aligned prefix", async () => {
  const { alignedPluralRelativeMadd } = await import("../src/riwayat/warsh/tabii.js");
  const target = tokenize("وَالتِے", { profile: "kfgqpc" });
  const matching = tokenize("وَٱلَّٰتِي", { profile: "kfgqpc" });
  const mismatched = tokenize("فَٱلَّٰتِي", { profile: "kfgqpc" });
  expect(alignedPluralRelativeMadd(target, { alignedSourceWords: matching.words })).toHaveLength(1);
  expect(alignedPluralRelativeMadd(target, { alignedSourceWords: mismatched.words })).toHaveLength(0);
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json"))("cross-checks the plural relative against the other Nāfiʿ transmission", () => {
  const qaloon = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
  for (const [s, a, count] of [[4, 15, 1], [4, 23, 3], [4, 34, 1], [4, 126, 1],
    [12, 50, 1], [24, 58, 1], [33, 50, 2]] as const) {
    const words = tokenize(qaloon.get(s, a)!, { profile: "kfgqpc" }).words;
    const plural = words.filter(w => w.letters.some((l, i) => l.base === LAM && l.shadda &&
      w.letters[i + 1]?.base === DAGGER_ALIF && w.letters[i + 2]?.base === TEH &&
      [YEH, ALEF_MAKSURA].includes(w.letters[i + 3]?.base ?? -1) && i + 4 === w.letters.length));
    expect(plural, `${s}:${a}`).toHaveLength(count);
  }
});
