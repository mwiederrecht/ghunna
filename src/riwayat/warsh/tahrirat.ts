import type { RiwayahParams } from "../../riwayah.js";

export type Badal = 2 | 4 | 6;
export type Lin = 4 | 6;
export type Dhawat = "fath" | "taqlil";
export type Choices = { badal: Badal; lin: Lin; dhawat: Dhawat; sawat: "qasr" | "tawassut" };

/** Pairwise taḥrīrāt supplied from al-Mutawallī, al-Rawḍ al-Naḍīr. */
export const TAHRIRAT_SOURCE = "taḥrīrāt (al-Mutawallī, al-Rawḍ al-Naḍīr)";

const badalDhawat = (badal: Badal, dhawat: Dhawat) =>
  (badal === 2 && dhawat === "fath") || (badal === 4 && dhawat === "taqlil") || badal === 6;
const badalLin = (badal: Badal, lin: Lin) => lin === 4 || badal === 6;

export function warshChoices(params: RiwayahParams | undefined): Choices {
  const badal = params?.maddBadal ?? 4;
  const lin = params?.maddLinMahmuz ?? 4;
  const dhawat = params?.dhawatAlYa ?? "taqlil";
  const sawat = params?.sawatLin ?? "qasr";
  if (badal !== 2 && badal !== 4 && badal !== 6) throw new RangeError("maddBadal must be 2, 4 or 6");
  if (lin !== 4 && lin !== 6) throw new RangeError("maddLinMahmuz must be 4 or 6");
  if (dhawat !== "fath" && dhawat !== "taqlil") throw new RangeError("dhawatAlYa must be fath or taqlil");
  if (sawat !== "qasr" && sawat !== "tawassut") throw new RangeError("sawatLin must be qasr or tawassut");
  if (!badalDhawat(badal, dhawat)) throw new RangeError("taḥrīrāt: forbidden madd al-badal × dhawāt al-yāʾ combination");
  if (!badalLin(badal, lin)) throw new RangeError("taḥrīrāt: forbidden madd al-badal × līn mahmūz combination");
  if (sawat === "tawassut" && badal !== 4) throw new RangeError("taḥrīrāt: sawʾāt tawassuṭ requires badal tawassuṭ (4)");
  return { badal, lin, dhawat, sawat };
}

/** Available alternatives with the other two selections held fixed. */
export function availableBadal(c: Choices): Badal[] {
  return ([2, 4, 6] as const).filter((n) => badalDhawat(n, c.dhawat) && badalLin(n, c.lin) && (c.sawat === "qasr" || n === 4));
}
export function availableLin(c: Choices): Lin[] {
  return ([4, 6] as const).filter((n) => badalLin(c.badal, n));
}
export function availableDhawat(c: Choices): Dhawat[] {
  return (["fath", "taqlil"] as const).filter((n) => badalDhawat(c.badal, n));
}
