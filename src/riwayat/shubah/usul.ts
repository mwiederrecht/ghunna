/** Source-checked subset of Shuʿbah's uṣūl. Durations are in ḥarakāt. */
export const SHUBAH_MADD = {
  muttasil: { line: 168, durations: [4] },
  munfasil: { line: 169, durations: [4] },
  badal: { line: 171, durations: [2] },
  lazim: { line: 176, durations: [6] },
  arid: { line: 176, durations: [6, 4, 2], note: "Al-Wāfī identifies six and four as the better-established choices and also permits two." },
  openingAyn: { line: 177, durations: [6, 4], note: "The poem prefers six." },
} as const;

/** Sakt is specified only for continuation; ordinary stopping is separate. */
export const HAFS_SAKT_WITHOUT_SHUBAH = [
  { surah: 18, ayah: 1, line: 830 },
  { surah: 36, ayah: 52, line: 831 },
  { surah: 75, ayah: 27, line: 831 },
  { surah: 83, ayah: 14, line: 831 },
] as const;

/** Adjacent qaṭʿ hamzahs in two words, as opposed to hamzat al-waṣl.
 * Al-Shāṭibiyyah 202–207 (same vowels), 209–212 (different vowels), and
 * al-Wāfī on those lines assign the changes to readers other than ʿĀṣim. */
export const SHUBAH_CROSS_WORD_HAMZAS = {
  equalVowels: { line: 202, readings: ["realize-both"] },
  unequalVowels: { line: 209, readings: ["realize-both"] },
  stopBetween: { line: 202, readings: ["realize-both"] },
} as const;
