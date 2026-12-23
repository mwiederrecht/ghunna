import type { ResidualReference } from "./reviewed-alignments.js";

/** Qunbul–Hafs lexical pairs in al-Baqara. Edition-specific references use
 * zero-based word indices; the editions do not have the same verse divisions.
 * Reading identities are from al-Shatibiyyah and al-Wafi, not the prints. */
export const REVIEWED_QUNBUL_HAFS = [
  { surah: 2, qunbul: { ayah: 47, word: 9 }, hafs: { ayah: 48, word: 9 }, entry: "la-tuqbalu-shafaa", lines: [453] },
  { surah: 2, qunbul: { ayah: 73, word: 36 }, hafs: { ayah: 74, word: 36 }, entry: "amma-yamalun-baqara", lines: [462] },
  { surah: 2, qunbul: { ayah: 82, word: 6 }, hafs: { ayah: 83, word: 6 }, entry: "wa-ma-yabuduna-illa-allah", lines: [463] },
  { surah: 2, qunbul: { ayah: 84, word: 48 }, hafs: { ayah: 85, word: 48 }, entry: "amma-yamalun-baqara-second", lines: [462] },
  { surah: 2, qunbul: { ayah: 139, word: 1 }, hafs: { ayah: 140, word: 1 }, entry: "am-yaquluna-ibrahim", lines: [487] },
  { surah: 2, qunbul: { ayah: 258, word: 52 }, hafs: { ayah: 259, word: 52 }, entry: "nunshiruha", lines: [522] },
  { surah: 2, qunbul: { ayah: 270, word: 12 }, hafs: { ayah: 271, word: 12 }, entry: "wa-nukaffiru-ankum", lines: [537] },
] as const;


/** The source names Ibn Kathir and Hafs among those who retain the ya of
 * Ibrahim. These weak pairs use a full ya in Qunbul and the KFGQPC small
 * high ya spelling in Hafs; a match does not certify unrelated diacritics. */
export const REVIEWED_QUNBUL_HAFS_IBRAHIM = [
  [123, 2], [124, 9], [124, 13], [125, 2], [126, 2], [129, 4],
  [131, 2], [132, 19], [134, 9], [135, 9], [139, 3],
  [257, 5], [257, 14], [257, 24], [259, 2],
].map(([ayah, word]) => ({ surah: 2, qunbul: { ayah: ayah!, word: word! },
  hafs: { ayah: ayah! + 1, word: word! }, entry: "ibrahim", lines: [480, 481, 482, 483, 484] }));

/** Three additional weak pairs: plural-mim sila, Quran naql and the
 * short initial vowel in ataytum. */
export const REVIEWED_QUNBUL_HAFS_BAQARA_WEAK = [
  { surah: 2, qunbul: { ayah: 71, word: 3 }, hafs: { ayah: 72, word: 3 }, entry: "mim-jam-moving", lines: [111], note: "The written hamza seat also differs; see wt-s1 encoding notes on the small-alif hamza seat at Hafs 2:72." },
  { surah: 2, qunbul: { ayah: 184, word: 5 }, hafs: { ayah: 185, word: 5 }, entry: "quran", lines: [502] },
  { surah: 2, qunbul: { ayah: 231, word: 54 }, hafs: { ayah: 233, word: 54 }, entry: "ataytum-no-alif", lines: [512] },
] as const;

/** Remove only the seven lexical gaps and eighteen sourced weak pairs; reject a stale ledger. */
export function remainingQunbulHafs(rows: readonly ResidualReference[]): ResidualReference[] {
  const reviewed = new Set<number>();
  for (const site of REVIEWED_QUNBUL_HAFS) {
    for (const [side, ref] of [["target", site.qunbul], ["source", site.hafs]] as const) {
      const found = rows.flatMap((row, i) => row.surah === site.surah && row.strength === `${side}-only` &&
        row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
      if (found.length !== 1 || reviewed.has(found[0]!)) throw new Error(`Missing or duplicate ${side} at ${site.surah}:${ref.ayah}:${ref.word}`);
      reviewed.add(found[0]!);
    }
  }
  for (const site of [...REVIEWED_QUNBUL_HAFS_IBRAHIM, ...REVIEWED_QUNBUL_HAFS_BAQARA_WEAK]) {
    const found = rows.flatMap((row, i) => row.surah === site.surah && row.strength === "weak-skeleton" &&
      row.target?.ayah === site.qunbul.ayah && row.target.word === site.qunbul.word &&
      row.source?.ayah === site.hafs.ayah && row.source.word === site.hafs.word ? [i] : []);
    if (found.length !== 1 || reviewed.has(found[0]!)) throw new Error(`Missing or duplicate reviewed weak pair at ${site.qunbul.ayah}:${site.qunbul.word}`);
    reviewed.add(found[0]!);
  }
  return rows.filter((_, i) => !reviewed.has(i));
}
