/** Source-identified readings hidden inside exact-skeleton print matches.
 * These coordinates are evidence, not predicates for selecting the reading. */
export const REVIEWED_EXACT_LEXICAL_SITES = [
  { surah: 2, qunbul: { ayah: 8, word: 5 }, hafs: { ayah: 9, word: 5 }, entry: "wa-ma-yukhadiuna", lines: [445] },
  { surah: 2, qunbul: { ayah: 9, word: 11 }, hafs: { ayah: 10, word: 11 }, entry: "bima-kanu-yukadhdhibun", lines: [446] },
  { surah: 2, qunbul: { ayah: 84, word: 10 }, hafs: { ayah: 85, word: 10 }, entry: "tazzaharuna-tazzahara", lines: [465] },
  { surah: 2, qunbul: { ayah: 96, word: 4 }, hafs: { ayah: 97, word: 4 }, entry: "jibril", lines: [471, 472] },
  { surah: 2, qunbul: { ayah: 97, word: 6 }, hafs: { ayah: 98, word: 6 }, entry: "jibril", lines: [471, 472] },
  { surah: 2, qunbul: { ayah: 105, word: 5 }, hafs: { ayah: 106, word: 5 }, entry: "nansaha", lines: [475] },
  { surah: 8, qunbul: { ayah: 11, word: 1 }, hafs: { ayah: 11, word: 1 }, entry: "yaghshakumu-al-nuas", lines: [715] },
  { surah: 8, qunbul: { ayah: 11, word: 2 }, hafs: { ayah: 11, word: 2 }, entry: "yaghshakumu-al-nuas", lines: [715] },
  { surah: 11, qunbul: { ayah: 80, word: 18 }, hafs: { ayah: 81, word: 18 }, entry: "illa-imraatuka-hud", lines: [765] },
  { surah: 66, qunbul: { ayah: 4, word: 8 }, hafs: { ayah: 4, word: 8 }, entry: "tazzaharuna-tazzahara", lines: [465] },
  { surah: 66, qunbul: { ayah: 4, word: 14 }, hafs: { ayah: 4, word: 14 }, entry: "jibril", lines: [471, 472] },
] as const;

/** Strip only fully cited coordinate pairs; flag a changed baseline instead
 * of silently treating a different word as reviewed. */
export function remainingExactHafs(rows: Readonly<Record<string, readonly (readonly number[])[]>>,
  additionalSites: readonly (readonly number[])[] = []) {
  const result: Record<string, number[][]> = {};
  for (const [surah, group] of Object.entries(rows)) result[surah] = group.map(row => [...row]);
  const cited = REVIEWED_EXACT_LEXICAL_SITES.map(site => [site.surah, site.qunbul.ayah, site.qunbul.word, site.hafs.ayah, site.hafs.word]);
  for (const [surah, targetAyah, targetWord, hafsAyah, hafsWord] of [...cited, ...additionalSites]) {
    const group = result[String(surah)] ?? [];
    const matches = group.flatMap((r, i) => r[0] === targetAyah && r[1] === targetWord &&
      r[2] === hafsAyah && r[3] === hafsWord ? [i] : []);
    if (matches.length !== 1) throw new Error(`Missing or duplicate exact pair at ${surah}:${targetAyah}:${targetWord}`);
    group.splice(matches[0]!, 1);
  }
  return result;
}
