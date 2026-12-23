/** Named hāʾ al-kināyah cases from al-Shāṭibiyyah 160–162 and al-Wāfī.
 * Word indices are zero-based in the supplied Shuʿbah text. */
export interface HaKinayahContext {
  readonly previous: "moving" | "sakin" | "unknown";
  readonly next: "moving" | "sakin" | "unknown";
  readonly haVowel: "damma" | "kasra" | null;
  readonly stop: boolean;
}

/** The general rule in lines 158–159. The caller identifies hāʾ al-kināyah
 * and applies the cited lexical exceptions separately. */
export function shubahHaSila(context: HaKinayahContext):
  { readonly line: 158 | 159; readonly readings: readonly ["none" | "waw" | "ya"] } | undefined {
  if (context.stop || context.next === "sakin") return { line: 158, readings: ["none"] };
  if (context.next === "unknown" || context.previous === "unknown") return undefined;
  if (context.previous === "sakin") return { line: 159, readings: ["none"] };
  if (context.haVowel === null) return undefined;
  return { line: 158, readings: [context.haVowel === "damma" ? "waw" : "ya"] };
}

export const SHUBAH_HA_KINAYAH = [
  { word: "yuaddihi", locations: [{ surah: 3, ayah: 75, wordIndices: [7, 15] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "nuwallihi", locations: [{ surah: 4, ayah: 115, wordIndices: [13] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "nuslihi", locations: [{ surah: 4, ayah: 115, wordIndices: [16] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "nutihi-minha", locations: [{ surah: 3, ayah: 145, wordIndices: [14, 20] }, { surah: 42, ayah: 20, wordIndices: [14] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "alqihi", locations: [{ surah: 27, ayah: 28, wordIndices: [3] }], line: 161, shubah: "sākin hāʾ", hafs: "sākin hāʾ" },
  { word: "yattaqhi", locations: [{ surah: 24, ayah: 52, wordIndices: [6] }], line: 161, shubah: "qāf with kasra and sākin hāʾ", hafs: "sākin qāf and short kasra on hāʾ" },
  { word: "fihi-muhanan", locations: [{ surah: 25, ayah: 69, wordIndices: [6] }], line: 159, shubah: "short kasra on hāʾ, without ṣilah", hafs: "kasra with yāʾ ṣilah in continuation; no ṣilah at a stop" },
  { word: "yardahu", locations: [{ surah: 39, ayah: 7, wordIndices: [12] }], line: 164, shubah: "short ḍamma on hāʾ, without ṣilah", hafs: "short ḍamma on hāʾ, without ṣilah" },
  { word: "yarahu", locations: [{ surah: 99, ayah: 7, wordIndices: [5] }, { surah: 99, ayah: 8, wordIndices: [5] }], line: 165, shubah: "ḍamma with wāw ṣilah in continuation; no ṣilah at a stop", hafs: "ḍamma with wāw ṣilah in continuation; no ṣilah at a stop" },
  { word: "arjih", locations: [{ surah: 7, ayah: 111, wordIndices: [1] }, { surah: 26, ayah: 36, wordIndices: [1] }], line: 167, shubah: "no added hamzah and sākin hāʾ", hafs: "no added hamzah and sākin hāʾ" },
] as const;
