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
