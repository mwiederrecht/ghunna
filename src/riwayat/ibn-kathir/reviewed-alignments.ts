/** Source-identified lexical differences between the supplied two editions.
 * References use each edition's own verse count and zero-based word index.
 * These explain the cited word only, not its surrounding words, and are not
 * an engine classifier. Source: Shatibiyyah and al-Wafi at the listed lines. */
export const REVIEWED_BAZZI_QUNBUL = [
  { surah: 30, bazzi: { ayah: 40, word: 9 }, qunbul: { ayah: 40, word: 9 }, entry: "liyudhiqahum-rum", lines: [958] },
  { surah: 46, bazzi: { ayah: 11, word: 11 }, qunbul: { ayah: 11, word: 11 }, entry: "li-tundhira-ahqaf", lines: [992] },
] as const;

/** Connected first hamzas in the same-fath chapter. The coordinates are
 * edition-specific; the next word must be read as part of the junction.
 * Shatibiyyah 202–208 and al-Wafi: Bazzi drops the first hamza, Qunbul
 * retains it while changing the second. This does not assert which Qunbul
 * alternative the print represents. The second word of jaa ala remains a
 * separate residual until its segmentation and carrier are checked. */
export const REVIEWED_SAME_FATH_FIRST_WORDS = [
  [4, 43, 26], [5, 7, 28], [6, 62, 9], [7, 32, 4], [10, 49, 15],
  [11, 40, 2], [11, 57, 1], [11, 65, 1], [11, 75, 6], [11, 81, 1], [11, 94, 1], [11, 101, 17],
  [15, 61, 1], [15, 67, 0], [16, 61, 16], [23, 27, 8], [23, 100, 2], [25, 57, 8], [33, 24, 7],
  [35, 45, 18], [40, 77, 24], [47, 19, 8], [54, 41, 1], [57, 13, 41], [63, 11, 5], [80, 22, 2],
].map(([surah, ayah, word]) => ({
  surah: surah!, bazzi: { ayah: ayah!, word: word! }, qunbul: { ayah: ayah!, word: word! },
  entry: "same-fath", lines: [202, 203, 204, 205, 206, 207, 208],
}));

/** Al-Qiyama's first oath is split into two printed Qunbul words but one
 * Bazzi word. The source reading is recorded under la-adraakum-and-la-uqsim;
 * this observation does not determine whether an intervening alif is sounded.
 * A span-aware encoding analysis is needed before declaring a print slip. */
export const SEGMENTATION_QUESTIONS = [
  { surah: 75, bazzi: [{ ayah: 1, word: 0 }], qunbul: [{ ayah: 1, word: 0 }, { ayah: 1, word: 1 }],
    entry: "la-adraakum-and-la-uqsim", lines: [744], question: "Qunbul word split and written alif need encoding and sound review" },
] as const;

export interface GapReference { readonly ayah: number; readonly word: number }
export interface ResidualReference {
  readonly surah: number;
  readonly strength: "target-only" | "source-only" | "weak-skeleton";
  readonly target?: GapReference;
  readonly source?: GapReference;
}
/** Remove only the cited independently sourced lexical and first-hamza pairs. Fail closed if
 * the baseline changes or a reference is duplicated; weak and unrelated rows
 * remain visible. Target is Bazzi and source is Qunbul. */
export function remainingBazziQunbul(rows: readonly ResidualReference[]): ResidualReference[] {
  const reviewed = new Set<number>();
  for (const site of [...REVIEWED_BAZZI_QUNBUL, ...REVIEWED_SAME_FATH_FIRST_WORDS]) {
    for (const [side, ref] of [["target", site.bazzi], ["source", site.qunbul]] as const) {
      const matches = rows.flatMap((row, i) => row.surah === site.surah && row.strength === `${side}-only` &&
        row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
      if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error(`Missing or duplicate reviewed ${side} at ${site.surah}:${ref.ayah}:${ref.word}`);
      reviewed.add(matches[0]!);
    }
  }
  return rows.filter((_, i) => !reviewed.has(i));
}
