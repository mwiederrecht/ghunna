import type { RiwayahParams } from "../../riwayah.js";

export type Badal = 2 | 4 | 6;
export type Lin = 4 | 6;
export type Dhawat = "fath" | "taqlil";
export type Choices = { badal: Badal; lin: Lin; dhawat: Dhawat; sawat: "qasr" | "tawassut"; stricter: boolean };

/** Source for the underlying readings; the optional pairwise table is later practice. */
export const TAHRIRAT_SOURCE = "al-Shāṭibiyyah 171–182, 291–315; al-Wāfī c114–118, c180; optional stricter practice";

/** Optional stricter practice: the pairwise table supplied in the project
 * documentation, not a restriction stated in the Shāṭibiyyah or al-Wāfī.
 * Badal 2 pairs with fatḥ, 4 with taqlīl, and 6 with either; līn 6
 * pairs with badal 6, while līn 4 pairs with all three. The later book
 * attributed in the project documentation is not available here to verify
 * its attribution or any order-dependent refinement. This table does not
 * constrain the independently selectable exception arākahum. */
const badalDhawat = (badal: Badal, dhawat: Dhawat) =>
  (badal === 2 && dhawat === "fath") || (badal === 4 && dhawat === "taqlil") || badal === 6;
const badalLin = (badal: Badal, lin: Lin) => lin === 4 || badal === 6;

export function warshChoices(params: RiwayahParams | undefined): Choices {
  const badal = params?.maddBadal ?? 4;
  const lin = params?.maddLinMahmuz ?? 4;
  const dhawat = params?.dhawatAlYa ?? "taqlil";
  const sawat = params?.sawatLin ?? "qasr";
  const stricter = params?.stricterTahrirat ?? false;
  const arakahum = params?.arakahum;
  if (badal !== 2 && badal !== 4 && badal !== 6) throw new RangeError("maddBadal must be 2, 4 or 6");
  if (lin !== 4 && lin !== 6) throw new RangeError("maddLinMahmuz must be 4 or 6");
  if (dhawat !== "fath" && dhawat !== "taqlil") throw new RangeError("dhawatAlYa must be fath or taqlil");
  if (sawat !== "qasr" && sawat !== "tawassut") throw new RangeError("sawatLin must be qasr or tawassut");
  if (typeof stricter !== "boolean") throw new RangeError("stricterTahrirat must be a boolean");
  if (arakahum !== undefined && arakahum !== "fath" && arakahum !== "taqlil") throw new RangeError("arakahum must be fath or taqlil");
  if (stricter && !badalDhawat(badal, dhawat)) throw new RangeError("stricter practice: forbidden madd al-badal × dhawāt al-yāʾ combination");
  if (stricter && !badalLin(badal, lin)) throw new RangeError("stricter practice: forbidden madd al-badal × līn mahmūz combination");
  // Al-Wāfī c118 explicitly relates the two vowels within sawʾāt itself.
  if (sawat === "tawassut" && badal !== 4) throw new RangeError("al-Wāfī c118: sawʾāt tawassuṭ requires badal tawassuṭ (4)");
  return { badal, lin, dhawat, sawat, stricter };
}

/** Available alternatives with the other two selections held fixed. */
export function availableBadal(c: Choices): Badal[] {
  return ([2, 4, 6] as const).filter((n) => (!c.stricter || (badalDhawat(n, c.dhawat) && badalLin(n, c.lin))) && (c.sawat === "qasr" || n === 4));
}
export function availableLin(c: Choices): Lin[] {
  return ([4, 6] as const).filter((n) => !c.stricter || badalLin(c.badal, n));
}
export function availableDhawat(c: Choices): Dhawat[] {
  return (["fath", "taqlil"] as const).filter((n) => !c.stricter || badalDhawat(c.badal, n));
}
