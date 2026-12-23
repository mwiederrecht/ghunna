/**
 * Al-Shāṭibiyyah 794, al-Wāfī ad loc.: Ibn Kathīr alone retains
 * these unwritten yāʾs at a stop; the other readers, including both
 * transmitters of ʿĀṣim, omit them both in continuation and at a stop.
 * These are distinct from the additions in the earlier yāʾāt chapter.
 */
export const SHUBAH_STOP_YA_794 = [
  { surah: 13, ayah: 7, wordIndex: 14, word: "hadin", line: 794 },
  { surah: 13, ayah: 11, wordIndex: 34, word: "walin", line: 794 },
  { surah: 13, ayah: 33, wordIndex: 38, word: "hadin", line: 794 },
  { surah: 13, ayah: 34, wordIndex: 13, word: "waqin", line: 794 },
  { surah: 13, ayah: 37, wordIndex: 19, word: "waqin", line: 794 },
  { surah: 16, ayah: 96, wordIndex: 6, word: "baqin", line: 794 },
  { surah: 40, ayah: 21, wordIndex: 29, word: "waqin", line: 794 },
  { surah: 40, ayah: 33, wordIndex: 15, word: "hadin", line: 794 },
] as const;

export function shubahStopYa794(surah: number, ayah: number, wordIndex: number):
  { line: 794; shubah: "omit"; hafs: "omit" } | undefined {
  return SHUBAH_STOP_YA_794.some((site) => site.surah === surah && site.ayah === ayah && site.wordIndex === wordIndex)
    ? { line: 794, shubah: "omit", hafs: "omit" } : undefined;
}

/** Al-Shāṭibiyyah 1045 and al-Wāfī: the optional stop-yāʾ in yunād
 * belongs only to Ibn Kathīr; ʿĀṣim omits it at a stop and in continuation. */
export const SHUBAH_YUNADI_STOP = {
  surah: 50, ayah: 41, wordIndex: 2, line: 1045,
  shubah: { stop: "omit", continuation: "omit" },
  hafs: { stop: "omit", continuation: "omit" },
} as const;
