/**
 * The input policy as behaviour (SPEC §0): the outcome-hint marks may not
 * influence derivation. Remove them from every verse and the engine must emit
 * the same rules on the same letters, in continuation and with a stop.
 */
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { HAFS_SAKT_SITES } from "../src/riwayah.js";
import { loadTanzilText } from "../tools/compare/corpus.js";

/** maddah, and the small mīm written above or below at iqlāb sites */
const HINT_MARKS = new Set([0x0653, 0x06e2, 0x06ed]);
const stripHints = (t: string) => [...t].filter((c) => !HINT_MARKS.has(c.codePointAt(0)!)).join("");

describe("input policy", () => {
  it("output is unchanged when the hint marks are removed from the whole text", () => {
    const corpus = loadTanzilText("vendor/quran-uthmani-current.txt");
    const changed: string[] = [];
    for (const [key, text] of corpus) {
      const [surah, ayah] = key.split(":").map(Number);
      const saktAfterWord = HAFS_SAKT_SITES.filter((s) => s.surah === surah && s.ayah === ayah).map((s) => s.afterWord);
      for (const mode of ["continue", "stop"] as const) {
        const signature = (t: string) =>
          annotate(t, { saktAfterWord, mode }).map((a) => `${a.rule}:${stripHints(a.trigger.letters)}`).join("|");
        if (signature(text) !== signature(stripHints(text))) changed.push(`${key} (${mode})`);
      }
    }
    expect(changed).toEqual([]);
  }, 60_000);
});
