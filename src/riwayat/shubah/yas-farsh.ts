/** Surah-specific possessive-yāʾ lists in al-Shāṭibiyyah 545–1037,
 * read together with the governing chapters 390–419 and al-Wāfī.
 * A location names a word in Shuʿbah's text; these listed sites have the
 * same word position in the supplied Ḥafṣ text. */
type YaVowel = "fatha" | "sukun";
const group = (surah: number, line: number, shubah: YaVowel, hafs: YaVowel, locations: ReadonlyArray<readonly [number, number]>) =>
  locations.map(([ayah, wordIndex]) => ({ surah, ayah, wordIndex, line, shubah, hafs }));

export const SHUBAH_YA_FARSH_SITES = [
  ...group(2, 545, "sukun", "fatha", [[125, 17]]),
  ...group(2, 545, "fatha", "sukun", [[124, 17]]),
  ...group(2, 545, "fatha", "fatha", [[258, 15]]),
  ...group(2, 545, "sukun", "sukun", [[152, 0], [186, 14], [249, 18], [30, 23], [33, 11]]),
  ...group(3, 586, "sukun", "fatha", [[20, 4]]),
  ...group(3, 586, "sukun", "sukun", [[36, 17], [49, 10], [35, 13], [41, 3], [52, 7]]),
  ...group(11, 770, "sukun", "sukun", [[10, 9], [31, 27], [3, 19], [26, 5], [84, 20], [46, 17], [47, 2], [84, 17], [54, 8], [78, 21], [29, 18], [34, 2]]),
  ...group(11, 771, "sukun", "sukun", [[89, 3], [88, 28], [92, 2], [51, 10]]),
  ...group(11, 771, "sukun", "fatha", [[29, 6], [51, 6]]),
  ...group(12, 785, "sukun", "sukun", [[59, 11], [36, 6], [36, 12], [43, 2], [69, 8], [96, 13], [23, 16], [37, 14], [53, 10], [98, 4], [36, 7], [36, 13], [53, 2], [13, 2]]),
  ...group(12, 786, "sukun", "sukun", [[100, 36], [86, 4], [108, 2], [100, 20], [80, 28], [46, 16], [38, 2], [80, 29]]),
  ...group(19, 870, "sukun", "sukun", [[5, 4], [10, 3], [18, 1], [45, 1], [47, 5]]),
  ...group(19, 870, "fatha", "fatha", [[30, 4]]),
  ...group(26, 931, "sukun", "fatha", [[109, 6], [127, 6], [145, 6], [164, 6], [180, 6], [62, 3], [118, 6]]),
  ...group(26, 931, "sukun", "sukun", [[52, 5], [77, 2], [86, 1], [12, 2], [135, 0], [188, 1]]),
  ...group(27, 944, "fatha", "fatha", [[20, 3]]),
  ...group(27, 944, "sukun", "sukun", [[19, 6], [7, 4], [29, 3], [40, 23]]),
  ...group(28, 951, "sukun", "fatha", [[34, 7]]),
  ...group(28, 951, "sukun", "sukun", [[78, 5], [27, 23], [29, 14], [30, 14], [34, 10], [27, 1], [29, 17], [38, 18], [22, 6], [37, 2], [85, 9]]),
  ...group(34, 983, "sukun", "fatha", [[47, 8]]),
  ...group(34, 983, "fatha", "fatha", [[13, 17]]),
  ...group(34, 983, "sukun", "sukun", [[50, 12]]),
  ...group(46, 1037, "sukun", "sukun", [[23, 9], [17, 5], [21, 19], [15, 22]]),
] as const;

export function shubahFarshYaAt(surah: number, ayah: number, wordIndex: number, continues: boolean):
  { readonly line: number; readonly vowel: YaVowel } | undefined {
  const site = SHUBAH_YA_FARSH_SITES.find((entry) => entry.surah === surah && entry.ayah === ayah && entry.wordIndex === wordIndex);
  return site && { line: site.line, vowel: continues ? site.shubah : "sukun" };
}
