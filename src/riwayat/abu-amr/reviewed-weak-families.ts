/** Source-named Dūrī–Ḥafṣ weak pairs. References are edition-specific
 * [surah, ayah, zero-based word index]; they are checked against Sūsī and
 * the neighboring words before the provisional ledger is changed. */
export type WeakFamily = "rauf" | "zakariyya" | "huzuan" | "aimma" | "interrogative-i-equal" | "interrogative-i-lost" | "interrogative-u-lost" | "two-hamzas-a" | "two-hamzas-i";
export type WeakFamilyRef = readonly [number, number, number];
export interface ReviewedWeakFamilySite {
  id: string;
  family: WeakFamily;
  lines: readonly number[];
  duri: WeakFamilyRef;
  susi: WeakFamilyRef;
  hafs: WeakFamilyRef;
}
const familyLines: Record<WeakFamily, readonly number[]> = { rauf: [487], zakariyya: [553], huzuan: [460,461], aimma: [199],
  "interrogative-i-equal": [196,197,198], "interrogative-i-lost": [196,197,198], "interrogative-u-lost": [200,201],
  "two-hamzas-a": [202,203,204,205,208], "two-hamzas-i": [202,203,204,205,208] };
const site = (family: WeakFamily, duri: WeakFamilyRef, hafs: WeakFamilyRef): ReviewedWeakFamilySite => ({
  id: `${family}-${duri[0]}-${duri[1]}-${duri[2]}`, family, lines: familyLines[family], duri, susi: duri, hafs,
});
export const REVIEWED_WEAK_FAMILY_SITES: readonly ReviewedWeakFamilySite[] = [
  site("rauf", [9,118,25], [9,117,25]), site("rauf", [9,129,12], [9,128,12]),
  site("rauf", [16,7,12], [16,7,12]), site("rauf", [16,47,6], [16,47,6]),
  site("rauf", [22,63,25], [22,65,25]), site("rauf", [24,20,7], [24,20,7]),
  site("rauf", [57,9,15], [57,9,15]), site("rauf", [59,10,21], [59,10,21]),
  site("zakariyya", [19,1,5], [19,2,4]), site("zakariyya", [19,6,0], [19,7,0]),
  site("zakariyya", [21,88,0], [21,89,0]),
  site("huzuan", [18,55,17], [18,56,17]), site("huzuan", [18,101,8], [18,106,8]),
  site("huzuan", [21,36,7], [21,36,7]), site("huzuan", [25,41,5], [25,41,5]),
  site("huzuan", [31,5,13], [31,6,13]), site("huzuan", [45,8,6], [45,9,6]),
  site("huzuan", [45,34,5], [45,35,5]),
  site("aimma", [9,12,10], [9,12,10]), site("aimma", [21,72,1], [21,73,1]),
  site("aimma", [28,4,9], [28,5,9]), site("aimma", [28,41,1], [28,41,1]),
  site("aimma", [32,24,2], [32,24,2]),
  site("interrogative-i-lost", [12,90,1], [12,90,1]), site("interrogative-i-lost", [37,52,1], [37,52,1]),
  site("interrogative-i-equal", [27,57,0], [27,55,0]), site("interrogative-i-equal", [41,8,1], [41,9,1]),
  site("interrogative-i-equal", [37,86,0], [37,86,0]),
  site("interrogative-i-lost", [27,62,20], [27,60,20]), site("interrogative-i-lost", [27,63,14], [27,61,14]),
  site("interrogative-i-lost", [27,64,10], [27,62,10]), site("interrogative-i-lost", [27,65,13], [27,63,13]),
  site("interrogative-i-lost", [27,66,10], [27,64,10]),
  site("interrogative-u-lost", [38,7,0], [38,8,0]), site("interrogative-u-lost", [54,25,0], [54,25,0]),
  site("two-hamzas-i", [12,53,6], [12,53,6]), site("two-hamzas-a", [22,63,15], [22,65,15]),
  site("two-hamzas-i", [24,33,31], [24,33,31]), site("two-hamzas-i", [26,187,4], [26,187,4]),
  site("two-hamzas-i", [32,4,3], [32,5,3]), site("two-hamzas-i", [33,32,5], [33,32,5]),
  site("two-hamzas-i", [33,55,10], [33,55,10]), site("two-hamzas-i", [34,9,21], [34,9,21]),
  site("two-hamzas-i", [34,40,6], [34,40,6]), site("two-hamzas-i", [38,14,2], [38,15,2]),
  site("two-hamzas-i", [43,84,3], [43,84,3]),
];

/** Connected readings for the remaining lexical contrasts. These are
 * occurrence anchors for existing rules, not a second copy of those rules.
 * The three redundant alifs concern spelling only (no claim of a variant
 * reading). Verse numbers follow the two different counting traditions. */
export const WORD_CONTRASTS = [
  ["dakkan-araf-kahf", 18,94,10,98],
  ["qul-rabbi-anbiya-two", 21,4,0,4],
  ["haulai-alihatan", 21,98,3,99],
  ["lu-luin-hajj-fatir", 22,21,18,23],
  ["sayaquluna-allahu-two", 23,88,1,87],
  ["sayaquluna-allahu-two", 23,90,1,89],
  ["dirriun-nur", 24,35,15,35],
  ["wa-kullun-atuhu", 27,89,16,87],
  ["al-nashaa-three", 29,19,11,20],
  ["athari-rahmati-allah", 30,49,2,50],
  ["al-tanaush", 34,52,5,52],
  ["lu-luin-hajj-fatir", 35,33,9,33],
  ["sayyi-nominative", 35,43,8,43],
  ["wa-ukharu-min-shaklihi", 38,57,0,58],
  ["ibadi-la-khawf-zukhruf", 43,68,0,68],
  ["husnan-ahqaf", 46,14,3,15],
  ["al-nashaa-three", 53,46,2,47],
  ["al-nashaa-three", 56,65,2,62],
  ["ataakum-hadid", 57,22,8,23],
  ["ansaran-lillah-saff", 61,14,4,14],
  ["ansaran-lillah-saff", 61,14,5,14],
  ["qala-innama-adu-jinn", 72,20,0,20],
  ["idha-dabara-muddaththir", 74,33,2,33],
  ["huzuan-kufuan", 112,4,3,4],
] as const;

export const SPELLING_ALIFS = [[9,47,7], [37,68,3], [59,13,0]] as const;
