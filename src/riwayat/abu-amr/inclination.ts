import type { Transmitter } from "./great-idgham.js";

/** These categories are lexical/morphological analyses, not printed signs.
 * The caller must establish the conditions in al-Wāfī (including an original
 * final kasra where required), and must not classify an unknown word as one. */
export type InclinationCase =
  | "ama-isra-first" | "ama-isra-second" | "bushraya" | "adra"
  | "eligible-final-alif-after-ra" | "feminine-fula" | "eleven-surah-verse-end"
  | "alif-before-final-kasra-ra" | "kafirina" | "harin" | "genitive-al-nas"
  | "duri-four-words" | "tawrat" | "kilta" | "tatra" | "naa" | "raa" | "jussive-ra-deleted-alif";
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
  /** A moving attached pronoun immediately follows the eligible alif within
   * the same word, as in suqyāhā. `following` then describes what comes
   * after the whole word, not the sound immediately after the alif. */
  alifFollowedByAttachedPronoun?: boolean;
  /** An original eligible alif is followed by tanwīn within the same word.
   * This is not an alif introduced only when stopping on fatḥ tanwīn. */
  alifFollowedByTanwin?: boolean;
}
export type InclinationOption = {
  alif: "present" | "elided" | "not-modeled";
  quality: "fath" | "taqlil" | "imala" | "not-applicable";
  ra: "fath" | "imala" | "taqlil" | "sukun" | "not-applicable";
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
  if (c === "ama-isra-first" || c === "ama-isra-second") return {
    kind:"reading", options:[option({alif:"present", quality:c==="ama-isra-first" ? "imala" : "fath"})],
    lines:[309,310], disagreements:[],
  };
  if (c === "bushraya") return {
    // Three ways for both transmitters. Fath is preferred (776).
    kind:"reading", options:(["fath", "imala", "taqlil"] as const).map(quality =>
      option({alif:"present", quality, ra:quality})), lines:[775,776], disagreements:[],
  };
  if (c === "adra") return {
    kind:"reading", options:[option({alif:"present", quality:"imala", ra:"imala"})],
    lines:[738,739,740,741], disagreements:[],
  };
  if (c === "tatra") {
    const disagreements = [{ sources: ["al-Shatibiyyah 337–338", "al-Wafi on 337–338", "al-Nashr vol. 2 pp. 79–80", "al-Taysir as quoted by al-Nashr"],
      detail: "Al-Nashr describes the poem's implied inclined analysis and the opposite tanwin-replacement analysis; it reports that most authorities read fath for Abu Amr." }];
    return { kind: "reading", options: input.connected ? [option({ alif: "elided" })] : [option({ alif: "present", quality: "fath" }), option({ alif: "present", quality: "imala", ra: "imala" })],
      lines: [337, 338, 905, 906], disagreements };
  }
  if (input.alifIsTanwinReplacement) return { kind: "not-covered", lines: [306, 307, 308] };
  // Al-Budūr al-Zāhirah, vol. 1 p. 33: a jussive-deleted alif is not restored or inclined.
  if (c === "jussive-ra-deleted-alif") return {
    kind: "reading", options: [option({ alif: "elided", ra: input.connected ? "fath" : "sukun" })],
    lines: [335, 336], disagreements: [],
  };
  if (c === "raa") {
    const following = input.alifFollowedByAttachedPronoun ? "moving" : input.following;
    if (input.connected && following === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines: [646, 647, 648, 649] };
    const beforeSakin = input.connected && following === "sakin";
    const disagreements = t === "susi" ? [{
      sources: ["al-Shatibiyyah 646–649", "al-Wafi on 646–649", "al-Nashr II 44–47"],
      detail: beforeSakin ? "The poem indicates alternatives in ra and hamza; al-Wafi rejects those alternatives for this route." : "The poem mentions a Susi ra inclination; al-Wafi rejects it for this route.",
    }] : [];
    return { kind: "reading", options: [option({ alif: beforeSakin ? "elided" : "present", quality: beforeSakin ? "not-applicable" : "imala", ra: "fath", hamza: beforeSakin ? "fath" : "imala" })],
      lines: [646, 647, 648, 649], disagreements };
  }
  if (c === "genitive-al-nas") return { kind: "reading", options: [option({ alif: "present", quality: t === "duri" ? "imala" : "fath" })], lines: [327, 328, 329, 330, 331, 332, 333], disagreements: [] };
  if (c === "tawrat") return { kind: "reading", options: [option({ alif: "present", quality: "imala", ra: "imala" })], lines: [546], disagreements: [] };
  if (c === "kilta") {
    const lines = [316, 317, 335, 336];
    if (input.connected && input.following === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines };
    const disagreements = [{
      sources: ["al-Wafi on 316–317", "al-Budur al-Zahira on al-Kahf 18:33", "al-Nashr vol. 2 p. 79"],
      detail: "Al-Wafi reports the majority view as fath. Al-Nashr accepts both fath and taqlil for Abu Amr at a stop, preferring fath; al-Budur reports the two analyses.",
    }];
    if (input.connected && input.following === "sakin") return { kind: "reading", options: [option({ alif: "elided" })], lines, disagreements };
    if (input.connected) return { kind: "undecided", reason: "the cited kilta junction is before a sakin", lines };
    return { kind: "reading", options: [option({ alif: "present", quality: "fath" }), option({ alif: "present", quality: "taqlil" })], lines, disagreements };
  }
  if (c === "naa") return { kind: "reading", options: [option({ alif: "present", quality: "fath", hamza: "fath" })], lines: [312, 313], disagreements: t === "susi" ? [{
    sources: ["al-Shatibiyyah 312", "al-Wafi on 312–313"],
    detail: "The poem attributes an optional inclination to al-Susi; al-Wafi rejects it for the route it adopts.",
  }] : [] };
  if (c === "alif-before-final-kasra-ra" || c === "kafirina" || c === "harin")
    return { kind: "reading", options: [option({ alif: "present", quality: "imala", ra: c === "alif-before-final-kasra-ra" && input.alifAfterRa ? "imala" : "not-applicable" })], lines: [321, 322, 323, 324, 325, 326], disagreements: [] };
  const finalAfterRa = c === "eligible-final-alif-after-ra" || input.alifAfterRa;
  const lines = c === "eligible-final-alif-after-ra" ? [309, 310, 311] : c === "duri-four-words" ? [316, 317] : [306, 307, 308, 316, 317];
  if (input.alifFollowedByTanwin && input.alifFollowedByAttachedPronoun)
    return { kind: "undecided", reason: "tanwin and an attached pronoun require a resolved morphological analysis", lines: [...lines, 337, 338] };
  if (input.connected && input.alifFollowedByTanwin) return {
    kind: "reading", options: [option({ alif: "elided", ra: finalAfterRa ? "fath" : "not-applicable" })],
    lines: [...lines, 337, 338], disagreements: [],
  };
  const followingAlif = input.alifFollowedByAttachedPronoun ? "moving" : input.following;
  if (input.connected && followingAlif === "unknown") return { kind: "undecided", reason: "following sound is not supplied", lines };
  if (input.connected && followingAlif === "sakin") {
    const straight = option({ alif: "elided", ra: finalAfterRa ? "fath" : "not-applicable", jalala: input.followingIsJalala ? "tafkhim" : "not-applicable" });
    if (!(finalAfterRa && t === "susi")) return { kind: "reading", options: [straight], lines: [...lines, 335, 336], disagreements: [] };
    // 335 gives al-Susi two ways in the ra. The inclined one stands first: by
    // al-Nashr II 77 al-Dani read it so and gives no other in al-Taysir.
    const opts: InclinationOption[] = [];
    opts.push(option({ alif: "elided", ra: "imala", jalala: input.followingIsJalala ? "tafkhim" : "not-applicable" }));
    if (input.followingIsJalala) opts.push(option({ alif: "elided", ra: "imala", jalala: "tarqiq" }));
    return { kind: "reading", options: [...opts, straight], lines: [...lines, 335, 336], disagreements: [] };
  }
  const quality = finalAfterRa ? "imala" : c === "duri-four-words" && t === "susi" ? "fath" : "taqlil";
  return { kind: "reading", options: [option({ alif: "present", quality, ra: finalAfterRa ? "imala" : "not-applicable" })], lines, disagreements: [] };
}
