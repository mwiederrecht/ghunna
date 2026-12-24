/** Source-named Dūrī–Ḥafṣ weak pairs. References are edition-specific
 * [surah, ayah, zero-based word index]; they are checked against Sūsī and
 * the neighboring words before the provisional ledger is changed. */
export type WeakFamily = "rauf" | "zakariyya" | "huzuan" | "aimma";
export type WeakFamilyRef = readonly [number, number, number];
export interface ReviewedWeakFamilySite {
  id: string;
  family: WeakFamily;
  lines: readonly number[];
  duri: WeakFamilyRef;
  susi: WeakFamilyRef;
  hafs: WeakFamilyRef;
}
const familyLines: Record<WeakFamily, readonly number[]> = { rauf: [487], zakariyya: [553], huzuan: [460,461], aimma: [199] };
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
];
