import { reads, type WordReading } from "./word-readings.js";

/** Single words of the general chapters: the pronoun hāʾ (159 to 162), two
 * hamzahs in one word (185 to 190), the single hamzah (223), and the two
 * words whose spelling differs by a yāʾ (418, 429). */
export const GENERAL_WORDS: readonly WordReading[] = [
  reads("159", "فِيهِۦ", "فِيهِ", "25:69:6"),
  reads("160", "يُؤَدِّهِۦ", "يُؤَدِّهۡ", "3:75:7 3:75:15"),
  reads("160", "نُؤۡتِهِۦ", "نُؤۡتِهۡ", "3:145:14 3:145:20 42:20:14"),
  reads("160", "نُوَلِّهِۦ", "نُوَلِّهۡ", "4:115:13"),
  reads("160", "وَنُصۡلِهِۦ", "وَنُصۡلِهۡ", "4:115:16"),
  reads("161,162", "وَيَتَّقۡهِ", "وَيَتَّقِهۡ", "24:52:6"),
  reads("185", "ءَا۬عۡجَمِيٌّ", "ءَأَعۡجَمِيٌّ", "41:44:8"),
  reads("186,187", "أَن", "ءَأَن", "68:14:0"),
  reads("189,190", "ءَامَنتُم", "ءَأَٰمَنتُم", "7:123:2 20:71:1 26:49:1"),
  reads("223", "وَلُؤۡلُؤًا", "وَلُولُؤًا", "22:23:18 35:33:9"),
  reads("223", "لُؤۡلُؤٌ", "لُولُؤٌ", "52:24:5"),
  reads("223", "ٱللُّؤۡلُؤُ", "ٱللُّولُؤُ", "55:22:2"),
  reads("223", "ٱللُّؤۡلُوِٕ", "ٱللُّولُوِٕ", "56:23:1"),
  reads("223", "لُؤۡلُؤًا", "لُولُؤًا", "76:19:7"),
  reads("418", "يَٰعِبَادِ", "يَٰعِبَادِيَ", "43:68:0", { note: "Joined the yāʾ is open, at a stop it is a long vowel (al-Taysīr, on the extra yāʾs)." }),
  reads("429", "ءَاتَىٰنِۦَ", "ءَاتَىٰنِ", "27:36:7", { note: "Without yāʾ, joined and stopped (al-Taysīr, al-Wāfī)." }),
];
