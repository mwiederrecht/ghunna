/** Al-Shāṭibiyyah 390–412 and al-Wāfī divide the disputed possessive yāʾs
 * by the following sound. These are source-defined classes, not a rule for
 * every word ending in yāʾ. In particular, the caller must identify a
 * possessive yāʾ and the relevant listed class before applying them. */
export const SHUBAH_POSSESSIVE_YA_CLASSES = {
  disputedBeforeQatFatha: { line: 390, shubah: "sukun", hafs: "see-listed-exceptions" },
  disputedBeforeQatKasra: { line: 400, shubah: "sukun", hafs: "see-listed-exceptions" },
  disputedBeforeQatDamma: { line: 406, shubah: "sukun", hafs: "sukun" },
  disputedBeforeWaslArticle: { line: 407, shubah: "fatha", hafs: "fatha-except-ahdi" },
  disputedBeforeBareWasl: { line: 411, shubah: "sukun-except-badi", hafs: "sukun" },
} as const;

/** The fourteenth article case, ʿahdī al-ẓālimīn, stays open for Shuʿbah;
 * the seven bare-waṣl cases instead include the single exception baʿdī.
 * At a stop the written possessive yāʾ is sākin. A sākin yāʾ drops before
 * the following sākin in continuation. */
export function shubahPossessiveYa(context: {
  readonly sourceClass: keyof typeof SHUBAH_POSSESSIVE_YA_CLASSES;
  readonly isBadiBeforeIsmuhu?: boolean;
  readonly continues: boolean;
}): { readonly line: number; readonly vowel: "fatha" | "sukun"; readonly elided: boolean } {
  const entry = SHUBAH_POSSESSIVE_YA_CLASSES[context.sourceClass];
  const open = context.sourceClass === "disputedBeforeWaslArticle" ||
    (context.sourceClass === "disputedBeforeBareWasl" && context.isBadiBeforeIsmuhu === true);
  const vowel = context.continues && open ? "fatha" : "sukun";
  const beforeWasl = context.sourceClass === "disputedBeforeWaslArticle" || context.sourceClass === "disputedBeforeBareWasl";
  return { line: entry.line, vowel, elided: context.continues && beforeWasl && vowel === "sukun" };
}

/** General omission in the source's 62 additional-yāʾ cases: al-Wāfī on
 * 421–422 and 423–438 attributes their added yāʾs to other transmitters.
 * The expressly cited 27:36 exception and 43:68 are in the farsh table;
 * 28:22 yahdiyanī is explicitly retained by all at line 441. */
export const SHUBAH_ADDITIONAL_YA = {
  sourceLines: [421, 438],
  inListedCases: "omit-unless-an-explicit-entry-says-otherwise",
  ataniNaml: { line: 427, surah: 27, ayah: 36, wordIndex: 7, continued: "omit", stopped: "omit" },
  ibadiZukhruf: { line: 418, surah: 43, ayah: 68, wordIndex: 0, continued: "fatha", stopped: "sukun" },
  yahdiyaniQasas: { line: 441, surah: 28, ayah: 22, wordIndex: 8, continued: "retain", stopped: "retain" },
} as const;

/** Complete lists in al-Wāfī on 407–412. Cross-verse continuations name the
 * next āyah explicitly; wordIndex is zero-based in the printed source verse. */
export const SHUBAH_POSSESSIVE_YA_SITES = [
  ...[
    { surah: 14, ayah: 31, wordIndex: 1 }, { surah: 29, ayah: 56, wordIndex: 0 },
    { surah: 39, ayah: 53, wordIndex: 1 }, { surah: 21, ayah: 105, wordIndex: 10 },
    { surah: 34, ayah: 13, wordIndex: 17 }, { surah: 2, ayah: 124, wordIndex: 17 },
    { surah: 39, ayah: 38, wordIndex: 16 }, { surah: 2, ayah: 258, wordIndex: 15 },
    { surah: 19, ayah: 30, wordIndex: 4 }, { surah: 7, ayah: 146, wordIndex: 2 },
    { surah: 67, ayah: 28, wordIndex: 3 }, { surah: 38, ayah: 41, wordIndex: 7 },
    { surah: 21, ayah: 83, wordIndex: 5 }, { surah: 7, ayah: 33, wordIndex: 3 },
  ].map((location) => ({ ...location, line: 407, sourceClass: "disputedBeforeWaslArticle" as const,
    shubah: "fatha" as const, hafs: location.surah === 2 && location.ayah === 124 ? "sukun" as const : "fatha" as const })),
  ...[
    { surah: 20, ayah: 30, wordIndex: 1, nextAyah: 31 }, { surah: 7, ayah: 144, wordIndex: 2 },
    { surah: 25, ayah: 27, wordIndex: 6 }, { surah: 20, ayah: 41, wordIndex: 1, nextAyah: 42 },
    { surah: 20, ayah: 42, wordIndex: 7, nextAyah: 43 }, { surah: 25, ayah: 30, wordIndex: 4 },
    { surah: 61, ayah: 6, wordIndex: 21 },
  ].map((location) => ({ ...location, line: 411, sourceClass: "disputedBeforeBareWasl" as const,
    shubah: location.surah === 61 ? "fatha" as const : "sukun" as const, hafs: "sukun" as const })),
] as const;
