/** Al-Shāṭibiyyah 934–936 and al-Wāfī: the special spelling at 27:25.
 * These are positions for an examined or necessary interruption, not a
 * recommendation to make an ordinary semantic stop. Shuʿbah and Ḥafṣ read
 * the geminated conjunction and the third-person verb, not al-Kisāʾī's
 * separate vocative and imperative. */
export const SHUBAH_NAML_EXAMINED_STOPS = {
  line: 936,
  surah: 27,
  ayah: 25,
  readings: ["conjunction-and-third-person-verb"],
  hafs: "conjunction-and-third-person-verb",
  allowed: ["after-alla", "after-yasjudu"],
  unavailable: ["after-ya-inside-yasjudu"],
} as const;

export function shubahNamlExaminedStop(position: "after-alla" | "after-yasjudu" | "after-ya-inside-yasjudu"): boolean {
  return position !== "after-ya-inside-yasjudu";
}

export type ShubahStopMethod = "sukun" | "rawm" | "ishmam";
/** Al-Shāṭibiyyah 365–375 and al-Wāfī. The caller identifies the original
 * lexical vowel and whether the ending is one of the excluded classes. */
export function shubahStopMethods(context: {
  readonly vowel: "fatha" | "kasra" | "damma" | null;
  readonly ending: "ordinary" | "feminine-ha" | "mim-jam" | "epenthetic" | "pronoun-ha";
  readonly beforePronounHa?: "damma-or-waw" | "kasra-or-ya" | "other" | "unknown";
}): { readonly line: number; readonly readings: readonly ShubahStopMethod[];
      readonly pronounHaOpinions?: readonly ["restrict-after-damma-waw-kasra-ya", "allow-in-all-contexts"] } | undefined {
  if (context.ending === "pronoun-ha" && (!context.beforePronounHa || context.beforePronounHa === "unknown")) return undefined;
  if (context.ending === "feminine-ha" || context.ending === "mim-jam" || context.ending === "epenthetic") return { line: 373, readings: ["sukun"] };
  const readings: readonly ShubahStopMethod[] = context.vowel === "damma" ? ["sukun", "rawm", "ishmam"]
    : context.vowel === "kasra" ? ["sukun", "rawm"] : ["sukun"];
  if (context.ending === "pronoun-ha" && context.beforePronounHa !== "other" && readings.length > 1) {
    return { line: 374, readings, pronounHaOpinions: ["restrict-after-damma-waw-kasra-ya", "allow-in-all-contexts"] };
  }
  return { line: 370, readings };
}

/** Stops on written forms, al-Shāṭibiyyah 376–386 and al-Wāfī. The two
 * wider permissions attributed to Ibn al-Jazarī concern an examined or
 * necessary interruption; they do not prescribe an ordinary stop. */
export const SHUBAH_WRITTEN_STOPS = {
  feminineOpenTa: { line: 378, shubah: ["ta"], hafs: ["ta"] },
  feminineWrittenHa: { line: 378, shubah: ["ha"], hafs: ["ha"] },
  yaAbati: { line: 380, shubah: ["ta"], hafs: ["ta"] },
  kaayyin: { line: 380, shubah: ["nun"], hafs: ["nun"] },
  maLi: {
    line: 381, shubah: ["on-lam", "on-ma"], hafs: ["on-lam", "on-ma"],
    locations: [{ surah: 4, ayah: 78 }, { surah: 18, ayah: 49 }, { surah: 25, ayah: 7 }, { surah: 70, ayah: 36 }],
    note: "The poem assigns the lām stop to Shuʿbah; al-Nashr, as cited by al-Wāfī, also permits stopping on mā for all.",
  },
  ayyuh: {
    line: 382, shubah: ["ha-without-alif"], hafs: ["ha-without-alif"],
    locations: [{ surah: 24, ayah: 31 }, { surah: 43, ayah: 49 }, { surah: 55, ayah: 31 }],
  },
  waykaanna: { line: 384, shubah: ["whole-word"], hafs: ["whole-word"], surah: 28, ayah: 82 },
  ayyanMa: {
    line: 385, shubah: ["on-ma", "on-ayyan"], hafs: ["on-ma", "on-ayyan"], surah: 17, ayah: 110,
    note: "The poem gives mā for Shuʿbah; al-Nashr, as cited by al-Wāfī, permits both stops for all.",
  },
  interrogativeMa: { line: 386, shubah: ["without-sakt-ha"], hafs: ["without-sakt-ha"] },
} as const;
