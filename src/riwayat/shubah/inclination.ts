/**
 * Source-specific decisions for the explicitly enumerated cases below.
 * Lexical identification is the caller's responsibility; this is not a
 * complete classifier for Shuʿbah's imālah.
 */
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
  return { line, alif };
}
