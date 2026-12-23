import { DAGGER_ALIF, HAMZA_FAMILY, LAM, TEH, WAW, YEH } from "../../chars.js";
import type { ReadingPosition } from "../common/reading-input.js";

/** The first wāw in ulāʾika and the ulū/ulī/ulāt families is an
 * orthographic carrier; in ordinary ʾū words the wāw is sounded. */
export function qalunHamzaWaw(word: readonly ReadingPosition[], index: number): ReadingPosition | undefined {
  const p = word[index], previous = word[index - 1], lam = word[index + 1], after = word[index + 2], next = word[index + 3];
  if (!p || p.base !== WAW || p.vowel || p.tanwin || p.shadda || !previous || !HAMZA_FAMILY.has(previous.base) || previous.vowel !== "damma") return undefined;
  const silent = lam?.base === LAM && !!after && (
    lam.vowel === "damma" && after.base === WAW && !after.vowel && !after.tanwin && !after.shadda ||
    lam.vowel === "kasra" && after.base === YEH && !after.vowel && !after.tanwin && !after.shadda ||
    lam.vowel === "fatha" && after.base === DAGGER_ALIF && !!next && (next.base === TEH || HAMZA_FAMILY.has(next.base)));
  return silent ? { ...p, silent: "always", sukun: false } : { ...p, silent: null, sukun: false };
}
