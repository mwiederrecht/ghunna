import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/index.js";
import { tokenize } from "../src/tokenizer.js";
import { corpora, corpusPresent, PARAMS } from "./abu-amr-harness.js";

/** Twelve words whose lam after hamzat al-wasl is the first letter of a verb's
 * root: iltaqa, iltaqata, iltaqama, iltamasa, iltaffa, laʿana, lagha. The verse
 * and word numbers are those of the two printed editions, words from 0. */
const BARE = [[3, 13, 6], [3, 155, 5], [3, 166, 3], [8, 41, 26], [8, 45, 3]] as const;
const PREFIXED = [[28, 7, 0], [33, 68, 5], [37, 142, 0], [41, 25, 7], [54, 12, 3], [57, 13, 13], [75, 28, 0]] as const;

describe.skipIf(!corpusPresent)("a lam of the root after hamzat al-wasl", () => {
  const entries = (who: "duri" | "susi", [surah, ayah, word]: readonly [number, number, number], opts = {}) => {
    const corpus = corpora![who], at = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }).words[word]!;
    return annotateVerse(surah, ayah, { corpus, riwayah: PARAMS[who], ...opts }).annotations.filter((x) => x.range[0] >= at.start && x.range[0] < at.end);
  };
  const start = (word: number) => word ? { stopAt: word - 1 } : { startFresh: true };

  it("has no label of the article's lam in any of the twelve, joined, stopped on or started on", () => {
    for (const who of ["duri", "susi"] as const) for (const place of [...BARE, ...PREFIXED]) for (const opts of [{}, { stopAt: place[2] }, start(place[2])])
      expect(entries(who, place, opts).filter((x) => /^lam-/.test(x.rule)).map((x) => x.rule), `${who} ${place} ${JSON.stringify(opts)}`).toEqual([]);
  });
  // Al-Jazariyyah 101: a verb whose third letter has fathah or kasrah starts with kasrah.
  it("starts the five without a prefix with kasrah", () => {
    for (const who of ["duri", "susi"] as const) for (const place of BARE)
      expect(entries(who, place, start(place[2])).find((x) => x.rule === "hamzat-wasl")?.derivation, `${who} ${place}`).toMatch(/kasrah/);
  });
  it("keeps the article beside them: al-ankabut, al-anata, al-laghw, al-taqwa", () => {
    for (const who of ["duri", "susi"] as const) for (const [place, rule] of [[[29, 41, 8], "lam-qamariyyah"], [[4, 25, 49], "lam-qamariyyah"], [[23, 3, 3], "lam-shamsiyyah"], [[2, 196, 25], "lam-shamsiyyah"]] as const)
      expect(entries(who, place).filter((x) => /^lam-/.test(x.rule)).map((x) => x.rule), `${who} ${place}`).toEqual([rule]);
  });
});
