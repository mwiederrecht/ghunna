import type { Transmitter } from "./great-idgham.js";

/** These categories are lexical/morphological analyses, not printed signs.
 * The caller must establish the conditions in al-Wāfī (including an original
 * final kasra where required), and must not classify an unknown word as one. */
export type InclinationCase =
  | "eligible-final-alif-after-ra" | "feminine-fula" | "eleven-surah-verse-end"
  | "alif-before-final-kasra-ra" | "kafirina" | "harin" | "genitive-al-nas"
  | "duri-four-words" | "tawrat" | "naa" | "raa" | "jussive-ra-deleted-alif";
export interface InclinationInput {
  transmitter: Transmitter;
  lexicalCase: InclinationCase;
  connected: boolean;
  following: "moving" | "sakin" | "unknown";
  /** The eligible alif itself is immediately after rāʾ. */
  alifAfterRa: boolean;
  /** The alif is the replacement of tanwīn at a stop. */
  alifIsTanwinReplacement: boolean;
  /** Relevant only to an elided alif after rāʾ. */
  followingIsJalala: boolean;
}
export type InclinationOption = {
  alif: "present" | "elided" | "not-modeled";
  quality: "fath" | "taqlil" | "imala" | "not-applicable";
  ra: "fath" | "imala" | "sukun" | "not-applicable";
  hamza: "fath" | "imala" | "not-applicable";
  jalala: "tafkhim" | "tarqiq" | "not-applicable";
};
export type InclinationResult =
  | { kind: "not-covered"; lines: readonly number[] }
  | { kind: "undecided"; reason: string; lines: readonly number[] }
  | { kind: "reading"; options: readonly InclinationOption[]; lines: readonly number[];
      disagreements: readonly { sources: readonly string[]; detail: string }[] };
const option = (values: Partial<InclinationOption>): InclinationOption => ({
  alif: "not-modeled", quality: "not-applicable", ra: "not-applicable",
  hamza: "not-applicable", jalala: "not-applicable", ...values,
});

/** Source-backed selected inclination cases, not a complete lexical resolver. */
export function inclination(input: InclinationInput): InclinationResult {
  const { lexicalCase: c, transmitter: t } = input;
  if (input.alifIsTanwinReplacement) return { kind: "not-covered", lines: [306, 307, 308] };
  // Al-Budūr al-Zāhirah, vol. 1 p. 33: a jussive-deleted alif is not restored or inclined.
  if (c === "jussive-ra-deleted-alif") return {
    kind: "reading", options: [option({ alif: "elided", ra: input.connected ? "fath" : "sukun" })],
    lines: [335, 336], disagreements: [],
  };
  if (c === "raa") {
    if (input.connected && input.following === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines: [646, 647, 648, 649] };
    const beforeSakin = input.connected && input.following === "sakin";
    const disagreements = t === "susi" ? [{
      sources: ["al-Shatibiyyah 646–649", "al-Wafi on 646–649"],
      detail: beforeSakin ? "The poem indicates alternatives in ra and hamza; al-Wafi rejects those alternatives for this route." : "The poem mentions a Susi ra inclination; al-Wafi rejects it for this route.",
    }] : [];
    return { kind: "reading", options: [option({ alif: beforeSakin ? "elided" : "present", quality: beforeSakin ? "not-applicable" : "imala", ra: "fath", hamza: beforeSakin ? "fath" : "imala" })],
      lines: [646, 647, 648, 649], disagreements };
  }
  if (c === "genitive-al-nas") return { kind: "reading", options: [option({ alif: "present", quality: t === "duri" ? "imala" : "fath" })], lines: [327, 328, 329, 330, 331, 332, 333], disagreements: [] };
  if (c === "tawrat") return { kind: "reading", options: [option({ alif: "present", quality: "imala", ra: "imala" })], lines: [546], disagreements: [] };
  if (c === "naa") return { kind: "reading", options: [option({ alif: "present", quality: "fath", hamza: "fath" })], lines: [312, 313], disagreements: t === "susi" ? [{
    sources: ["al-Shatibiyyah 312", "al-Wafi on 312–313"],
    detail: "The poem attributes an optional inclination to al-Susi; al-Wafi rejects it for the route it adopts.",
  }] : [] };
  if (c === "alif-before-final-kasra-ra" || c === "kafirina" || c === "harin")
    return { kind: "reading", options: [option({ alif: "present", quality: "imala", ra: c === "alif-before-final-kasra-ra" && input.alifAfterRa ? "imala" : "not-applicable" })], lines: [321, 322, 323, 324, 325, 326], disagreements: [] };
  const finalAfterRa = c === "eligible-final-alif-after-ra" || input.alifAfterRa;
  const lines = c === "eligible-final-alif-after-ra" ? [309, 310, 311] : c === "duri-four-words" ? [316, 317] : [306, 307, 308, 316, 317];
  if (input.connected && input.following === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines };
  if (input.connected && input.following === "sakin") {
    const opts = [option({ alif: "elided", ra: finalAfterRa ? "fath" : "not-applicable", jalala: input.followingIsJalala ? "tafkhim" : "not-applicable" })];
    if (finalAfterRa && t === "susi") {
      opts.push(option({ alif: "elided", ra: "imala", jalala: input.followingIsJalala ? "tafkhim" : "not-applicable" }));
      if (input.followingIsJalala) opts.push(option({ alif: "elided", ra: "imala", jalala: "tarqiq" }));
    }
    return { kind: "reading", options: opts, lines: [...lines, 335, 336], disagreements: [] };
  }
  const quality = finalAfterRa ? "imala" : c === "duri-four-words" && t === "susi" ? "fath" : "taqlil";
  return { kind: "reading", options: [option({ alif: "present", quality, ra: finalAfterRa ? "imala" : "not-applicable" })], lines, disagreements: [] };
}
