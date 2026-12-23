/**
 * Named, source-identified cases. This table is intentionally not a general
 * small-idghām classifier; a caller must identify the lexical case first.
 * Al-Shāṭibiyyah 259–285, 602 and 993–994, with al-Wāfī.
 */
import { DAD, DAL, HEH, JEEM, KHAH, LAM, NOON, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, THEH, ZAH, ZAIN } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

export interface UniversalMergerContext {
  readonly family: "idh" | "qad" | "dal-ta" | "feminine-ta" | "qul-bal-hal" | "bal-hal" | "identical";
  readonly first: number;
  readonly second: number;
  /** These are resolved sound and boundary facts, not printed outcome marks. */
  readonly firstIsSakin: boolean;
  readonly stopAfterFirst: boolean;
  readonly firstIsMadd?: boolean;
  readonly firstIsHaSakt?: boolean;
}

/** Universally agreed cases from lines 274–276; undefined means not decided. */
export function shubahUniversalMerger(context: UniversalMergerContext):
  { line: number; readings: readonly ("merge" | "clear-with-sakt")[] } | undefined {
  const { family, first, second } = context;
  if (!context.firstIsSakin || context.stopAfterFirst) return undefined;
  if (family === "identical") {
    if (first !== second || context.firstIsMadd) return undefined;
    if (context.firstIsHaSakt) return first === HEH
      ? { line: 276, readings: ["merge", "clear-with-sakt"] } : undefined;
    return { line: 276, readings: ["merge"] };
  }
  if (family === "idh" && first === THAL && (second === THAL || second === ZAH)) return { line: 274, readings: ["merge"] };
  if (family === "qad" && first === DAL && (second === TEH || second === DAL)) return { line: 274, readings: ["merge"] };
  if (family === "dal-ta" && first === DAL && second === TEH) return { line: 274, readings: ["merge"] };
  if (family === "feminine-ta" && first === TEH && (second === TEH || second === DAL || second === TAH)) return { line: 275, readings: ["merge"] };
  if ((family === "qul-bal-hal" || family === "bal-hal") && first === LAM && (second === LAM || second === REH)) return { line: 275, readings: ["merge"] };
  return undefined;
}

/** The four explicitly delimited izhār/idghām chapters, lines 259–276. */
export function shubahSmallMerger(context: UniversalMergerContext):
  { line: number; readings: readonly ("merge" | "clear" | "clear-with-sakt")[] } | undefined {
  const universal = shubahUniversalMerger(context);
  if (universal) return universal;
  if (!context.firstIsSakin || context.stopAfterFirst) return undefined;
  const { family, first, second } = context;
  if (family === "idh" && first === THAL && [TEH, ZAIN, SAD, DAL, SEEN, JEEM].includes(second)) return { line: 260, readings: ["clear"] };
  if (family === "qad" && first === DAL && [SEEN, THAL, DAD, ZAH, ZAIN, JEEM, SAD, SHEEN].includes(second)) return { line: 263, readings: ["clear"] };
  if (family === "feminine-ta" && first === TEH && [SEEN, THEH, SAD, ZAIN, ZAH, JEEM].includes(second)) return { line: 267, readings: ["clear"] };
  if (family === "bal-hal" && first === LAM && [TEH, THEH, ZAH, ZAIN, SEEN, NOON, TAH, DAD].includes(second)) return { line: 273, readings: ["clear"] };
  return undefined;
}

/** The lexical akhadhtu/ittakhadhtu family of line 283. A moving dhāl,
 * such as before a feminine tāʾ, is excluded. No outcome hint is consulted. */
export function shubahAkhadhMerger(word: Word):
  { readonly line: 283; readonly thalIndex: number; readonly readings: readonly ["merge"]; readonly hafs: "clear" } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 2 < letters.length; i++) {
    const thal = letters[i + 1]!;
    if (letters[i]?.base === KHAH && thal.base === THAL && thal.vowel === null && thal.tanwin === null &&
        letters[i + 2]?.base === TEH) return { line: 283, thalIndex: i + 1, readings: ["merge"], hafs: "clear" };
  }
  return undefined;
}

export const SHUBAH_MERGERS = {
  "jazm-ba-before-fa": { line: 277, readings: ["clear"] },
  "yafal-dhalik": { line: 278, readings: ["clear"] },
  "nakhsif-bihim": { line: 278, readings: ["clear"] },
  "udhtu": { line: 279, readings: ["clear"] },
  "nabadh-tuha": { line: 279, readings: ["clear"] },
  "urithtumuha": { line: 279, readings: ["clear"] },
  "jazm-ra-before-lam": { line: 280, readings: ["clear"] },
  "yasin-wal-quran": { line: 281, readings: ["merge"] },
  "nun-wal-qalam": { line: 281, readings: ["merge"] },
  "sad-maryam": { line: 282, readings: ["clear"] },
  "yurid-thawab": { line: 282, readings: ["clear"] },
  "labithtu": { line: 282, readings: ["clear"] },
  "ta-sin-mim": { line: 283, readings: ["merge"] },
  "akhadhtu": { line: 283, readings: ["merge"] },
  "ittakhadhtu": { line: 283, readings: ["merge"] },
  "irkab-maana": { line: 284, readings: ["merge"] },
  "yalhath-dhalik": { line: 284, readings: ["merge"] },
  "maliyah-halak": { line: 276, readings: ["merge", "clear-with-sakt"] },
  "bayyata-taifatun": { line: 602, readings: ["clear"], hafs: "clear" },
  "saffat-saffan": { line: 993, readings: ["clear"], hafs: "clear" },
  "zajirat-zajran": { line: 993, readings: ["clear"], hafs: "clear" },
  "taliyat-dhikran": { line: 993, readings: ["clear"], hafs: "clear" },
  "dhariyat-dharwan": { line: 993, readings: ["clear"], hafs: "clear" },
  "mulqiyat-dhikran": { line: 994, readings: ["clear"], hafs: "clear" },
  "mughirat-subhan": { line: 994, readings: ["clear"], hafs: "clear" },
} as const;
export type ShubahMergerCase = keyof typeof SHUBAH_MERGERS;
export function shubahMerger(kind: ShubahMergerCase): (typeof SHUBAH_MERGERS)[ShubahMergerCase] {
  return SHUBAH_MERGERS[kind];
}

/** Named meeting in connected recitation; a full stop prevents the meeting.
 * Sakt, where listed, remains a distinct connected alternative. */
export function decideShubahMerger(kind: ShubahMergerCase, context: { readonly stopAfterFirst: boolean }):
  (typeof SHUBAH_MERGERS)[ShubahMergerCase] | undefined {
  return context.stopAfterFirst ? undefined : shubahMerger(kind);
}
