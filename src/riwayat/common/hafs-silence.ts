import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, TEH, WAW, WAW_HAMZA, YEH, YEH_HAMZA } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Independently identified Ḥafṣ spelling carriers. This is deliberately
 * partial; unclassified positions still use the adapter's current source
 * information until the remaining lexical families have been established. */
export function hafsSilentCarrier(word: readonly ReadingPosition[], index: number): "always" | "wasl" | undefined {
  const p = word[index], before = word[index - 1], previous = word[index - 2], next = word[index + 1], after = word[index + 2];
  if (!p) return undefined;
  if (p.base === ALEF && index === word.length - 1 && !p.vowel && !p.tanwin && !p.shadda) {
    // The written alif separates a final plural wāw; its wāw may be a long
    // vowel or a consonantal diphthong. A waw-seat hamzah with ḍammah has
    // the same separator, but one with fatḥah can be followed by sounded ā.
    if (before?.base === WAW && !before.vowel && !before.tanwin && !before.shadda &&
        (previous?.vowel === "damma" || previous?.vowel === "fatha")) return "always";
    if (before?.base === WAW_HAMZA && before.vowel === "damma") return "always";
    if (before?.base === DAGGER_ALIF && previous?.base === WAW && !previous.vowel && word[index - 3]?.vowel === "fatha") return "always";
    if (before?.base === NOON && before.vowel === "fatha" && previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "fatha") return "wasl";
  }
  if (p.base === ALEF && before?.base === MEEM && before.vowel === "kasra" && next?.base === YEH_HAMZA) return "always";
  // In malaʾihi this is an extra written yāʾ after a sounded hamzah. It is
  // the yāʾ, never the hamzah seat, that can receive a silent annotation.
  if (p.base === YEH && before && HAMZA_FAMILY.has(before.base) && before.vowel === "kasra" && previous?.base === LAM &&
      previous.vowel === "fatha" && word[index - 3]?.base === MEEM && word[index - 3]?.vowel === "fatha" && next?.base === HEH) return "always";
  if (p.base === WAW && before && HAMZA_FAMILY.has(before.base) && before.vowel === "damma" && next?.base === LAM) {
    if ((next.vowel === "damma" && after?.base === WAW) || (next.vowel === "kasra" && (after?.base === YEH || after?.base === ALEF_MAKSURA)) ||
        (next.vowel === "fatha" && after?.base === DAGGER_ALIF &&
          (word[index + 3]?.base === TEH || HAMZA_FAMILY.has(word[index + 3]?.base ?? -1))) ||
        (next.vowel === "fatha" && after?.base === ALEF_MAKSURA && word[index + 3]?.base === DAGGER_ALIF)) return "always";
  }
  return undefined;
}
