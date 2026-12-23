/**
 * Source-specific decisions for the explicitly enumerated cases below.
 * Apart from the raʾā helper, lexical identification is the caller's
 * responsibility; this is not a complete classifier for Shuʿbah's imālah.
 */
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAGGER_ALIF, DAL, FEH, HAMZA_FAMILY, REH, WAW } from "../../chars.js";
import type { Word } from "../../tokenizer.js";

/** Identify the past-tense raʾā stem, excluding raʾaytu and raʾat.
 * Only lexical letters are inspected; the imālah dots are not inputs. */
export function shubahRaaStem(word: Word):
  { readonly line: 646; readonly raIndex: number; readonly hamzaIndex: number; readonly alifIndex: number } | undefined {
  for (let i = 0; i + 2 < word.letters.length; i++) {
    const ra = word.letters[i]!;
    if (!word.letters.slice(0, i).every((letter) => letter.base === WAW || letter.base === FEH)) continue;
    if (ra.base === REH && (ra.vowel === null || ra.vowel === "fatha") && HAMZA_FAMILY.has(word.letters[i + 1]!.base) &&
        [ALEF, ALEF_MAKSURA, DAGGER_ALIF].includes(word.letters[i + 2]!.base)) {
      return { line: 646, raIndex: i, hamzaIndex: i + 1, alifIndex: i + 2 };
    }
  }
  return undefined;
}

/** Identify adra wherever it occurs, by letters rather than printed dots. */
export function shubahAdraStem(word: Word):
  { readonly line: 740; readonly raIndex: number; readonly alifIndex: number } | undefined {
  const letters = word.letters;
  for (let i = 0; i + 3 < letters.length; i++) {
    if (letters[i]?.base !== ALEF_HAMZA_ABOVE || letters[i + 1]?.base !== DAL || letters[i + 2]?.base !== REH) continue;
    if (letters[i + 3]?.base === ALEF) return { line: 740, raIndex: i + 2, alifIndex: i + 3 };
    if (letters[i + 3]?.base === ALEF_MAKSURA && letters[i + 4]?.base === DAGGER_ALIF) {
      return { line: 740, raIndex: i + 2, alifIndex: i + 4 };
    }
  }
  return undefined;
}

export type InclinationCase = "raa" | "rama" | "isra-first-ama" | "isra-second-ama" |
  "isra-naa" | "suwa" | "suda" | "har" | "ran" | "adra" |
  "opening-ra" | "opening-ta" | "opening-ya-maryam" | "opening-ha-maryam" |
  "opening-ha-taha" | "opening-ya-yasin" | "opening-ha-hamim";
export interface InclinationContext { stop: boolean; nextIsSakin: boolean }
export interface InclinationDecision {
  line: number;
  alif: "inclined" | "elided";
  ra?: "inclined";
  /** Readings accepted by al-Wāfī, preferred first. */
  hamza?: readonly ("open" | "inclined")[];
  /** A reading described in the poem but rejected by al-Wāfī's verifiers. */
  disputedHamza?: readonly ("open" | "inclined")[];
}

/** Al-Shāṭibiyyah 309–310, 312, 320, 323, 334–335, 646–649, 738–740; al-Wāfī on those lines. */
export function shubahInclination(kind: InclinationCase, context: InclinationContext): InclinationDecision | undefined {
  if (kind === "raa") {
    if (!context.stop && context.nextIsSakin) {
      return { line: 648, alif: "elided", ra: "inclined", hamza: ["open"], disputedHamza: ["inclined"] };
    }
    return { line: 646, alif: "inclined", ra: "inclined", hamza: ["inclined"] };
  }
  if ((kind === "suwa" || kind === "suda") && !context.stop) return undefined;
  if (kind.startsWith("opening-")) {
    const line = kind === "opening-ra" || kind === "opening-ta" || kind === "opening-ya-yasin" ? 738
      : kind === "opening-ha-hamim" ? 740 : 739;
    return { line, alif: "inclined" };
  }
  const line = kind === "isra-naa" ? 312 : kind === "har" ? 323 : kind === "ran" ? 320
    : kind === "adra" ? 740 : kind === "isra-first-ama" ? 310 : 309;
  const alif = kind !== "har" && kind !== "ran" && !context.stop && context.nextIsSakin ? "elided" : "inclined";
  if (kind === "isra-naa" && alif === "inclined") return { line, alif, hamza: ["inclined"] };
  if ((kind === "adra" || kind === "ran") && alif === "inclined") return { line, alif, ra: "inclined" };
  return { line, alif };
}
