import type { RiwayahParams } from "../../riwayah.js";
import type { HaKinayahPolicy } from "../common/ha-kinayah.js";
import { isPronominalHa } from "../common/pronominal-ha.js";
import { isKnownRootHa } from "../common/root-ha.js";

/** The pronoun ha of Abu Amr (158 to 167). The words he reads with a still ha
 * have it from the tables, so what is left follows the general rule: a link
 * between two moving letters, and none after a still one, so none in arji'hu
 * and in fihi muhanan. */
export const abuAmrHaPolicy = (params: RiwayahParams): HaKinayahPolicy => ({
  stopApproach: params.stopHaKinayah ?? "restricted",
  isKinayah: isPronominalHa, isRootHa: isKnownRootHa,
});
