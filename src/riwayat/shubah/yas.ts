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

/** The 30 disputed possessive-yāʾ sites followed by neither kind of
 * hamzah: al-Shāṭibiyyah 413–419, with al-Wāfī. Word indices use Shuʿbah's
 * text; only 36:22 needs a different Ḥafṣ index because the words are joined. */
export const SHUBAH_POSSESSIVE_YA_OTHER_SITES = [
  [6, 162, 4, 413, "mahyaya", "fatha", "fatha"],
  [3, 20, 4, 414, "wajhi", "sukun", "fatha"], [6, 79, 2, 414, "wajhi", "sukun", "fatha"],
  [2, 125, 17, 414, "bayti", "sukun", "fatha"], [22, 26, 11, 414, "bayti", "sukun", "fatha"], [71, 28, 6, 414, "bayti", "sukun", "fatha"],
  [41, 47, 21, 415, "shurakai", "sukun", "sukun"], [19, 5, 4, 415, "warai", "sukun", "sukun"], [109, 6, 2, 415, "wali", "sukun", "fatha"],
  [6, 162, 5, 416, "mamati", "sukun", "sukun"], [29, 56, 4, 416, "ardi", "sukun", "sukun"], [6, 153, 2, 416, "sirati", "sukun", "sukun"],
  [27, 20, 3, 416, "mali", "fatha", "fatha"], [38, 23, 7, 417, "wali", "sukun", "fatha"], [14, 22, 14, 417, "li", "sukun", "fatha"], [38, 69, 2, 417, "li", "sukun", "fatha"],
  [7, 105, 15, 417, "mai", "sukun", "fatha"], [9, 83, 15, 417, "mai", "sukun", "fatha"],
  [18, 67, 4, 417, "mai", "sukun", "fatha"], [18, 72, 6, 417, "mai", "sukun", "fatha"], [18, 75, 7, 417, "mai", "sukun", "fatha"],
  [21, 24, 11, 417, "mai", "sukun", "fatha"], [26, 62, 3, 417, "mai", "sukun", "fatha"], [28, 34, 7, 417, "mai", "sukun", "fatha"], [26, 118, 6, 417, "mai", "sukun", "fatha"],
  [44, 21, 3, 418, "li", "sukun", "sukun"], [2, 186, 14, 418, "bi", "sukun", "sukun"], [43, 68, 0, 418, "ibadi", "fatha", "omit"],
  [20, 18, 9, 419, "wali", "sukun", "fatha"], [36, 22, 1, 419, "mali", "fatha", "fatha"],
].map(([surah, ayah, wordIndex, line, lexeme, shubah, hafs]) => ({
  surah: surah as number, ayah: ayah as number, wordIndex: wordIndex as number, line: line as number,
  lexeme: lexeme as string, shubah: shubah as "fatha" | "sukun", hafs: hafs as "fatha" | "sukun" | "omit",
  hafsWordIndex: surah === 36 && ayah === 22 ? 0 : wordIndex as number,
}));

export function shubahPossessiveOtherAt(surah: number, ayah: number, wordIndex: number, continues: boolean):
  { readonly line: number; readonly vowel: "fatha" | "sukun" } | undefined {
  const site = SHUBAH_POSSESSIVE_YA_OTHER_SITES.find((entry) => entry.surah === surah && entry.ayah === ayah && entry.wordIndex === wordIndex);
  return site && { line: site.line, vowel: continues ? site.shubah : "sukun" };
}

/** General omission in the source's 62 additional-yāʾ cases: al-Wāfī on
 * 421–422 and 423–438 attributes their added yāʾs to other transmitters.
 * The expressly cited 27:36 exception and 43:68 are in the farsh table;
 * 18:70 tasʾalanī and 28:22 yahdiyanī are explicitly retained by all at
 * lines 440 and 441. */
export const SHUBAH_ADDITIONAL_YA = {
  sourceLines: [421, 438],
  inListedCases: "omit-unless-an-explicit-entry-says-otherwise",
  ataniNaml: { line: 427, surah: 27, ayah: 36, wordIndex: 7, continued: "omit", stopped: "omit" },
  ibadiZukhruf: { line: 418, surah: 43, ayah: 68, wordIndex: 0, continued: "fatha", stopped: "sukun" },
  tasalniKahf: { line: 440, surah: 18, ayah: 70, wordIndex: 4, continued: "retain", stopped: "retain" },
  yahdiyaniQasas: { line: 441, surah: 28, ayah: 22, wordIndex: 8, continued: "retain", stopped: "retain" },
} as const;

/** The 62 cases enumerated by the poem, 423–440. An index names the word in
 * the supplied Shuʿbah verse. All but the explicitly retained 18:70 yāʾ are
 * omitted by Shuʿbah in both modes. Ḥafṣ agrees except at 27:36, for which
 * the source records a connected yāʾ and two stops (see the farsh entry).
 * At 17:97 the poem says al-Isrāʾ; al-Wāfī's digital transcription says
 * al-Aʿrāf, whose 7:178 word retains a written yāʾ and is a different site. */
export const SHUBAH_ADDITIONAL_YA_SITES = ([
  [89, 4, 2, 423, "yasri"], [54, 8, 2, 423, "dai"], [42, 32, 2, 423, "jawari"], [50, 41, 3, 423, "munadi"],
  [18, 24, 11, 423, "yahdini"], [18, 40, 3, 423, "yutini"], [18, 66, 7, 423, "tuallimani"],
  [17, 62, 7, 424, "akhkhartani"], [20, 93, 1, 424, "tattabiani"], [18, 64, 4, 424, "nabghi"], [11, 105, 1, 424, "yati"],
  [14, 40, 8, 425, "duai"], [40, 38, 4, 425, "ittabiuni"], [18, 39, 13, 426, "tarani"], [27, 36, 4, 426, "tumiddunani"], [54, 6, 4, 426, "dai"],
  [89, 9, 4, 427, "wadi"], [89, 15, 10, 428, "akramani"], [89, 16, 9, 428, "ahanani"], [27, 36, 7, 429, "atani"],
  [34, 13, 8, 430, "jawabi"], [22, 25, 15, 430, "badi"], [17, 97, 4, 430, "muhtadi"], [18, 17, 26, 430, "muhtadi"],
  [3, 20, 7, 431, "ittabaani"], [7, 195, 23, 431, "kiduni"], [12, 66, 5, 432, "tutuni"], [11, 46, 11, 432, "tasalni"],
  [11, 78, 19, 433, "tukhzuni"], [14, 22, 36, 433, "ashraktumuni"], [6, 80, 7, 433, "hadani"], [2, 197, 26, 433, "ittaquni"], [5, 44, 26, 433, "ikhshawni"],
  [3, 175, 7, 434, "khafuni"], [12, 90, 15, 434, "yattaqi"], [13, 9, 4, 435, "mutaali"], [40, 15, 15, 435, "talaqi"], [40, 32, 5, 435, "tanadi"],
  [2, 186, 8, 436, "dai"], [2, 186, 10, 436, "daani"], [67, 17, 11, 437, "nadhiri"], [37, 56, 4, 437, "tardini"], [44, 20, 5, 437, "tarjumuni"], [44, 21, 4, 437, "itaziluni"],
  [54, 16, 3, 437, "nudhuri"], [54, 18, 5, 437, "nudhuri"], [54, 21, 3, 437, "nudhuri"], [54, 30, 3, 437, "nudhuri"], [54, 37, 8, 437, "nudhuri"], [54, 39, 2, 437, "nudhuri"],
  [14, 14, 9, 438, "waidi"], [50, 14, 8, 438, "waidi"], [50, 45, 12, 438, "waidi"], [36, 23, 14, 438, "yunqidhuni"], [28, 34, 13, 438, "yukadhdhibuni"],
  [22, 44, 10, 438, "nakiri"], [34, 45, 13, 438, "nakiri"], [35, 26, 6, 438, "nakiri"], [67, 18, 7, 438, "nakiri"],
  [39, 17, 11, 439, "ibadi"], [43, 61, 6, 439, "ittabiuni"], [18, 70, 4, 440, "tasalni"],
] as const).map(([surah, ayah, wordIndex, line, lexeme]) => ({
  surah, ayah, wordIndex, line, lexeme,
  shubah: surah === 18 && ayah === 70 ? "retain" as const : "omit" as const,
  hafs: surah === 27 && ayah === 36 && wordIndex === 7 ? "retain-connected-two-stops" as const
    : surah === 18 && ayah === 70 ? "retain" as const : "omit" as const,
}));

/** A location-based decision does not consult the printed outcome marks. */
export function shubahAdditionalYaAt(surah: number, ayah: number, wordIndex: number):
  { readonly surah: number; readonly ayah: number; readonly wordIndex: number; readonly line: number; readonly lexeme: string;
    readonly shubah: "omit" | "retain"; readonly hafs: "omit" | "retain" | "retain-connected-two-stops" } | undefined {
  const site = SHUBAH_ADDITIONAL_YA_SITES.find((entry) => entry.surah === surah && entry.ayah === ayah && entry.wordIndex === wordIndex);
  if (site) return site;
  if (surah === 28 && ayah === 22 && wordIndex === 8) {
    return { surah, ayah, wordIndex, line: 441, lexeme: "yahdiyani", shubah: "retain", hafs: "retain" };
  }
  return undefined;
}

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
