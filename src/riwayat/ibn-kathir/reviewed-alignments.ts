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
 * alternative the print represents. */
export const REVIEWED_SAME_FATH_FIRST_WORDS = [
  [4, 43, 26], [5, 7, 28], [6, 62, 9], [7, 32, 4], [10, 49, 15],
  [11, 40, 2], [11, 57, 1], [11, 65, 1], [11, 75, 6], [11, 81, 1], [11, 94, 1], [11, 101, 17],
  [15, 61, 1], [15, 67, 0], [16, 61, 16], [23, 27, 8], [23, 100, 2], [25, 57, 8], [33, 24, 7],
  [35, 45, 18], [40, 77, 24], [47, 19, 8], [54, 41, 1], [57, 13, 41], [63, 11, 5], [80, 22, 2],
].map(([surah, ayah, word]) => ({
  surah: surah!, bazzi: { ayah: ayah!, word: word! }, qunbul: { ayah: ayah!, word: word! },
  entry: "same-fath", lines: [202, 203, 204, 205, 206, 207, 208],
}));

/** The two remaining unpaired first-hamza gaps have matching kasras or
 * dammas. Their first hamza is softened for Bazzi and realized for Qunbul;
 * al-Wafi 202–208 supplies the general and length rules. */
export const REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS = [
  { surah: 11, bazzi: { ayah: 70, word: 6 }, qunbul: { ayah: 70, word: 6 }, entry: "same-kasr", lines: [202, 203, 204, 205, 206, 207, 208] },
  { surah: 46, bazzi: { ayah: 31, word: 13 }, qunbul: { ayah: 31, word: 13 }, entry: "same-damm", lines: [202, 203, 204, 205, 206, 207, 208] },
] as const;

/** The second word of the two jaa ala junctions. Al-Wafi 206–207 gives
 * Qunbul tashil, or substitution with two or six counts; the alignment
 * records word identity without choosing which alternative the print encodes. */
export const REVIEWED_JAA_ALA_SECOND_WORDS = [
  { surah: 15, bazzi: { ayah: 61, word: 2 }, qunbul: { ayah: 61, word: 2 }, entry: "jaa-ala", lines: [206, 207] },
  { surah: 54, bazzi: { ayah: 41, word: 2 }, qunbul: { ayah: 41, word: 2 }, entry: "jaa-ala", lines: [206, 207] },
] as const;

/** Independently identified weak matches. These remain separate from gap
 * pairs because the underlying matcher already paired the words. */
export const REVIEWED_BAZZI_QUNBUL_WEAK = [
  { surah: 7, bazzi: { ayah: 122, word: 2 }, qunbul: { ayah: 122, word: 2 }, entry: "aamantum-araf-and-nushur-aamintum", lines: [189, 190, 191] },
  { surah: 67, bazzi: { ayah: 17, word: 0 }, qunbul: { ayah: 17, word: 0 }, entry: "aamantum-araf-and-nushur-aamintum", lines: [189, 190, 191], note: "The connected context begins at the preceding verse ending." },
  { surah: 96, bazzi: { ayah: 7, word: 1 }, qunbul: { ayah: 7, word: 1 }, entry: "raahu-istaghna", lines: [1115] },
] as const;

/** Weakly matched first words at adjacent, equally vowelled hamzas.
 * The final hamza is dropped (fath) or softened/merged (kasr) for Bazzi;
 * Qunbul realizes it and changes the second hamza. These source references
 * do not decide which Qunbul option is shown by an individual print. */
export const REVIEWED_SAME_VOWEL_WEAK = [
  [2, 30, 11, "same-kasr"], [4, 5, 2, "same-fath"], [4, 22, 6, "same-kasr"], [4, 24, 2, "same-kasr"],
  [7, 46, 3, "same-fath"], [12, 53, 6, "bi-s-sui-illa"], [17, 102, 5, "same-kasr"],
  [22, 63, 15, "same-fath"], [24, 33, 31, "same-kasr"], [26, 187, 4, "same-kasr"],
  [32, 4, 3, "same-kasr"], [33, 32, 5, "min-al-nisai-in-ittaqaytunna"], [33, 55, 10, "same-kasr"],
  [34, 9, 21, "same-kasr"], [34, 40, 6, "same-kasr"], [38, 14, 2, "same-kasr"], [43, 84, 3, "same-kasr"],
].map(([surah, ayah, word, entry]) => ({
  surah: surah as number, bazzi: { ayah: ayah as number, word: word as number },
  qunbul: { ayah: ayah as number, word: word as number }, entry: entry as string,
  lines: [202, 203, 204, 205, 206, 207, 208],
}));

/** Al-Qiyama's first oath is split into two printed Qunbul words but one
 * Bazzi word. The source reading is recorded under la-adraakum-and-la-uqsim;
 * this observation does not determine whether an intervening alif is sounded.
 * The alif in Qunbul's print carries U+0652, while wt-s1's encoding notes
 * identify that code point as sukun and U+06DF/U+06E0 as silence signs.
 * This is a possible print/source discrepancy, not yet a proven slip: a
 * span-aware encoding and sound analysis is needed. */
export const SEGMENTATION_QUESTIONS = [
  { surah: 75, bazzi: [{ ayah: 1, word: 0 }], qunbul: [{ ayah: 1, word: 0 }, { ayah: 1, word: 1 }],
    entry: "la-adraakum-and-la-uqsim", lines: [744], question: "Qunbul 75:1 writes a split alif with U+0652; source 744 gives no alif after lam. Verify encoding and sound before calling it a slip." },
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
  for (const site of [...REVIEWED_BAZZI_QUNBUL, ...REVIEWED_SAME_FATH_FIRST_WORDS, ...REVIEWED_SAME_VOWEL_OTHER_FIRST_WORDS, ...REVIEWED_JAA_ALA_SECOND_WORDS]) {
    for (const [side, ref] of [["target", site.bazzi], ["source", site.qunbul]] as const) {
      const matches = rows.flatMap((row, i) => row.surah === site.surah && row.strength === `${side}-only` &&
        row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
      if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error(`Missing or duplicate reviewed ${side} at ${site.surah}:${ref.ayah}:${ref.word}`);
      reviewed.add(matches[0]!);
    }
  }
  for (const site of [...REVIEWED_BAZZI_QUNBUL_WEAK, ...REVIEWED_SAME_VOWEL_WEAK]) {
    const matches = rows.flatMap((row, i) => row.surah === site.surah && row.strength === "weak-skeleton" &&
      row.target?.ayah === site.bazzi.ayah && row.target.word === site.bazzi.word &&
      row.source?.ayah === site.qunbul.ayah && row.source.word === site.qunbul.word ? [i] : []);
    if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error(`Missing or duplicate reviewed weak pair at ${site.surah}:${site.bazzi.ayah}:${site.bazzi.word}`);
    reviewed.add(matches[0]!);
  }
  return rows.filter((_, i) => !reviewed.has(i));
}
