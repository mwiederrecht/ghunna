/** Named hāʾ al-kināyah cases from al-Shāṭibiyyah 160–162 and al-Wāfī.
 * Word indices are zero-based in the supplied Shuʿbah text. */
export const SHUBAH_HA_KINAYAH = [
  { word: "yuaddihi", locations: [{ surah: 3, ayah: 75, wordIndices: [7, 15] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "nuwallihi", locations: [{ surah: 4, ayah: 115, wordIndices: [13] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "nuslihi", locations: [{ surah: 4, ayah: 115, wordIndices: [16] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "nutihi-minha", locations: [{ surah: 3, ayah: 145, wordIndices: [14, 20] }, { surah: 42, ayah: 20, wordIndices: [14] }], line: 160, shubah: "sākin hāʾ", hafs: "kasra with yāʾ ṣilah" },
  { word: "alqihi", locations: [{ surah: 27, ayah: 28, wordIndices: [3] }], line: 161, shubah: "sākin hāʾ", hafs: "sākin hāʾ" },
  { word: "yattaqhi", locations: [{ surah: 24, ayah: 52, wordIndices: [6] }], line: 161, shubah: "qāf with kasra and sākin hāʾ", hafs: "sākin qāf and short kasra on hāʾ" },
] as const;
