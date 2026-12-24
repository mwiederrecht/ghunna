/** Shatibiyyah 202–212 with al-Wafi. These are ordered alternatives for
 * adjacent qat hamzas in two words, in connected recitation only. They are
 * descriptions, not a classifier: callers must establish vowel and context. */
export type Vowel = "fath" | "kasr" | "damm";
export interface CrossHamzaWay {
  readonly first: "realized" | "dropped" | "softened" | "waw-merged";
  readonly second: "realized" | "softened" | "alif" | "ya" | "waw";
  /** Counts of a long vowel preceding the first hamza, when present. */
  readonly precedingCounts?: readonly number[];
  /** Counts of the vowel replacing the second hamza, if relevant. */
  readonly replacementCounts?: readonly number[];
  readonly condition?: string;
}
export interface CrossHamzaCase {
  readonly id: string;
  readonly lines: readonly number[];
  readonly first: Vowel;
  readonly second: Vowel;
  readonly bazzi: readonly CrossHamzaWay[];
  readonly qunbul: readonly CrossHamzaWay[];
}

export const CROSS_HAMZAS: readonly CrossHamzaCase[] = [
  { id: "same-fath", lines: [202, 203, 204, 205, 206, 207, 208], first: "fath", second: "fath", bazzi: [
    { first: "dropped", second: "realized", precedingCounts: [2, 4] },
  ], qunbul: [
    { first: "realized", second: "softened", precedingCounts: [4] },
    { first: "realized", second: "alif", precedingCounts: [4], replacementCounts: [2], condition: "following sound moves" },
    { first: "realized", second: "alif", precedingCounts: [4], replacementCounts: [6], condition: "following sound is inherently sakin" },
  ] },
  { id: "same-kasr", lines: [202, 203, 204, 205, 206, 207, 208], first: "kasr", second: "kasr", bazzi: [
    { first: "softened", second: "realized", precedingCounts: [4, 2] },
  ], qunbul: [
    { first: "realized", second: "softened", precedingCounts: [4] },
    { first: "realized", second: "ya", precedingCounts: [4], replacementCounts: [2], condition: "following sound moves" },
    { first: "realized", second: "ya", precedingCounts: [4], replacementCounts: [6], condition: "following sound is inherently sakin" },
  ] },
  { id: "same-damm", lines: [202, 203, 204, 205, 206, 207, 208], first: "damm", second: "damm", bazzi: [
    { first: "softened", second: "realized", precedingCounts: [4, 2] },
  ], qunbul: [
    { first: "realized", second: "softened", precedingCounts: [4] },
    { first: "realized", second: "waw", precedingCounts: [4], replacementCounts: [2], condition: "following sound moves" },
    { first: "realized", second: "waw", precedingCounts: [4], replacementCounts: [6], condition: "following sound is inherently sakin" },
  ] },
  { id: "fath-kasr", lines: [209, 210, 211, 212], first: "fath", second: "kasr", bazzi: [{ first: "realized", second: "softened" }], qunbul: [{ first: "realized", second: "softened" }] },
  { id: "fath-damm", lines: [209, 210, 211, 212], first: "fath", second: "damm", bazzi: [{ first: "realized", second: "softened" }], qunbul: [{ first: "realized", second: "softened" }] },
  { id: "damm-fath", lines: [209, 210, 211, 212], first: "damm", second: "fath", bazzi: [{ first: "realized", second: "waw" }], qunbul: [{ first: "realized", second: "waw" }] },
  { id: "kasr-fath", lines: [209, 210, 211, 212], first: "kasr", second: "fath", bazzi: [{ first: "realized", second: "ya" }], qunbul: [{ first: "realized", second: "ya" }] },
  { id: "damm-kasr", lines: [209, 210, 211, 212], first: "damm", second: "kasr", bazzi: [{ first: "realized", second: "softened" }, { first: "realized", second: "waw" }], qunbul: [{ first: "realized", second: "softened" }, { first: "realized", second: "waw" }] },
] as const;

/** Overrides or refinements, not additional independent options to multiply. */
export const CROSS_HAMZA_SPECIALS = [
  { id: "bi-s-sui-illa", lines: [202, 203, 204, 205], transmitter: "bazzi", ways: ["first-waw-merged-with-preceding-waw; second-realized", "first-softened; second-realized"] },
  { id: "min-al-nisai-in-ittaqaytunna", lines: [206, 207], transmitter: "qunbul", ways: ["second-softened", "second-ibdal-with-6-or-2"] },
  { id: "jaa-ala", lines: [206, 207], transmitter: "qunbul", ways: ["second-softened", "second-ibdal-with-2", "second-ibdal-with-6"] },
] as const;

/** Al-Wafi 208: al-Bazzi always has two-count munfasil, while the long
 * vowel before the changed first hamza can take the paired choices below. */
export const BAZZI_LENGTH_PAIRS = [
  { lines: [168, 169, 170, 202, 203, 204, 205, 208], firstHamza: "dropped", munfasil: 2, preceding: [2, 4] },
  { lines: [168, 169, 170, 202, 203, 204, 205, 208], firstHamza: "softened", munfasil: 2, preceding: [4, 2] },
] as const;

/** Al-Wafi on 202–205 reports a dispute about which of two identical
 * fath hamzas is omitted. The table above uses the majority attribution;
 * the minority attributes the omission to the second hamza. This is a
 * distinction in analysis of the same transmitted junction, not a third
 * independently selectable length. */
export const SAME_FATH_OMISSION_ATTRIBUTION = {
  lines: [202, 203, 204, 205],
  preferred: "first-hamza-omitted",
  alternativeAnalysis: "second-hamza-omitted",
  source: "al-Wafi on 202–205",
} as const;

export type Transmitter = "bazzi" | "qunbul";
type Following = "moving" | "sakin" | "in-ittaqaytunna" | "aal" | "bi-s-sui-illa";

/** Pass the original vowels and the sound after the second hamza, before
 * either change. On separation the first word takes ordinary stop rules
 * and the second begins with a realized hamza. There is no cross-word madd. */
export function crossHamzaWays(
  reader: Transmitter, first: Vowel, second: Vowel, following: Following, connected: boolean,
): readonly CrossHamzaWay[] {
  if (!connected) return [{ first: "realized", second: "realized" }];
  const pair = CROSS_HAMZAS.find(pair => pair.first === first && pair.second === second);
  if (!pair) return []; // kasr–damm is absent (Wāfī 209–213).
  if (first !== second) return pair[reader].map(way => ({ ...way, precedingCounts: [4] }));
  if (reader === "bazzi") {
    if (following === "bi-s-sui-illa" && first === "kasr") return [
      { first: "waw-merged", second: "realized" }, ...pair.bazzi,
    ];
    return pair.bazzi;
  }
  const [soft, short, long] = pair.qunbul;
  if (following === "in-ittaqaytunna" && first === "kasr") return [soft!, long!, short!];
  if (following === "aal" && first === "fath") return [soft!, short!, long!];
  return [soft!, following === "sakin" ? long! : short!];
}
