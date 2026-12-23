import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAH, HAMZAT_WASL, HAMZA_FAMILY, HEH, JEEM, KAF, LAM, MEEM, NOON, REH, SEEN, SHEEN, SMALL_WAW, TEH, THAL, THEH, WAW, WAW_HAMZA, YEH, YEH_HAMZA, ZAH } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Independently identified Ḥafṣ spelling carriers. This is deliberately
 * partial; unclassified positions still use the adapter's current source
 * information until the remaining lexical families have been established. */
export function hafsSilentCarrier(word: readonly ReadingPosition[], index: number,
  context?: { readonly words: readonly (readonly ReadingPosition[])[]; readonly wordIndex: number }): "always" | "wasl" | undefined {
  const p = word[index], before = word[index - 1], previous = word[index - 2], next = word[index + 1], after = word[index + 2];
  if (!p) return undefined;
  if (p.base === ALEF && index === word.length - 1 && !p.vowel && !p.tanwin && !p.shadda) {
    // Salāsilā: the preferred Ḥafṣ way omits the alif, including at a stop.
    if (word.length === 6 && [SEEN, LAM, DAGGER_ALIF, SEEN, LAM, ALEF].every((base, i) => word[i]?.base === base) &&
        word[3]?.vowel === "kasra" && before?.vowel === "fatha") return "always";
    // The consecutive qawārīr words have the same spelling without the
    // printed zeros. Their independent textual contexts identify the first
    // (alif at stop) and second (no alif) occurrences.
    if (word.length === 7 && [0x0642, WAW, ALEF, REH, YEH, REH, ALEF].every((base, i) => word[i]?.base === base) && before?.vowel === "fatha") {
      const prior = context?.words[(context?.wordIndex ?? 0) - 1];
      const nextWord = context?.words[(context?.wordIndex ?? 0) + 1];
      if (prior?.length === 4 && [KAF, ALEF, NOON, TEH].every((base, i) => prior[i]?.base === base)) return "wasl";
      if (nextWord?.length === 2 && [MEEM, NOON].every((base, i) => nextWord[i]?.base === base)) return "always";
    }
    // The written alif separates a final plural wāw; its wāw may be a long
    // vowel or a consonantal diphthong. A waw-seat hamzah with ḍammah has
    // the same separator, but one with fatḥah can be followed by sounded ā.
    if (before?.base === WAW && !before.vowel && !before.tanwin && !before.shadda &&
        (previous?.vowel === "damma" || previous?.vowel === "fatha")) return "always";
    // The plural wāw can acquire a helping ḍammah before a connecting
    // hamzah, as in ishtarawū; the following alif is still a separator.
    if (before?.base === WAW && before.vowel === "damma" && previous?.vowel === "fatha") return "always";
    if (before?.base === WAW_HAMZA && (before.vowel === "damma" || before.tanwin === "damm")) return "always";
    if (before?.base === SMALL_WAW && previous?.base === WAW && previous.vowel === "damma") return "always";
    if (before?.base === DAGGER_ALIF && previous?.base === WAW && !previous.vowel && word[index - 3]?.vowel === "fatha") return "always";
    // Thamūda without tanwīn: the written final alif is not ʿiwaḍ.
    if (before?.base === DAL && before.vowel === "fatha" && !before.tanwin && previous?.base === WAW &&
        word[index - 3]?.base === MEEM && word[index - 4]?.base === THEH) return "always";
    if (before?.base === WAW && before.vowel === "fatha" && previous?.vowel === "damma") return "always";
    const prefix = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
    if (word.length === prefix + 3 && index === prefix + 2 && before?.base === NOON && before.vowel === "fatha" && !before.shadda &&
        previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "fatha") return "wasl";
    // Lākinnā is the merged lākin/anā form at al-Kahf 18:38.
    if (word.length === 5 && before?.base === NOON && before.shadda && before.vowel === "fatha" && previous?.base === KAF &&
        word[1]?.base === DAGGER_ALIF && word[0]?.base === LAM) return "wasl";
    // The three al-Aḥzāb alifs are omitted in connection and kept at a stop
    // for Ḥafṣ (al-Wāfī on Shāṭibiyyah 969).
    if (word.length === 7 && word[0]?.base === HAMZAT_WASL && word[1]?.base === LAM &&
        [[ZAH, NOON, WAW, NOON], [REH, SEEN, WAW, LAM], [SEEN, BEH, YEH, LAM]].some((stem) =>
          stem.every((base, i) => word[i + 2]?.base === base))) return "wasl";
  }
  if (p.base === ALEF && before?.base === MEEM && before.vowel === "kasra" && next?.base === YEH_HAMZA) return "always";
  if (p.base === ALEF && before?.base === JEEM && before.vowel === "kasra" && next?.base === ALEF_MAKSURA &&
      !!after && HAMZA_FAMILY.has(after.base)) return "always";
  if (p.base === ALEF && before?.base === SHEEN && before.vowel === "fatha" && next?.base === ALEF_MAKSURA && next.sukun &&
      !!after && HAMZA_FAMILY.has(after.base)) return "always";
  if (p.base === ALEF && before && HAMZA_FAMILY.has(before.base) && before.vowel === "fatha" && next?.base === THAL &&
      after?.base === BEH && word[index + 3]?.base === HAH) return "always";
  if (p.base === ALEF && before && [YEH, TEH].includes(before.base) && before.vowel === "fatha" && next?.base === YEH &&
      !next.vowel && !!after && HAMZA_FAMILY.has(after.base) && word[index + 3]?.base === SEEN) return "always";
  // In malaʾihi this is an extra written yāʾ after a sounded hamzah. It is
  // the yāʾ, never the hamzah seat, that can receive a silent annotation.
  if (p.base === YEH && before && HAMZA_FAMILY.has(before.base) && before.vowel === "kasra" && previous?.base === LAM &&
      previous.vowel === "fatha" && word[index - 3]?.base === MEEM && word[index - 3]?.vowel === "fatha" && next?.base === HEH) return "always";
  // Bi-ayd: the second yāʾ is a spelling carrier, not another consonant.
  if (p.base === YEH && index === 3 && word.length === 5 && word[0]?.base === BEH && word[0]?.vowel === "kasra" &&
      word[1] && HAMZA_FAMILY.has(word[1]!.base) && word[1]?.vowel === "fatha" && before?.base === YEH && before.sukun &&
      next?.base === DAL && next.tanwin === "kasr") return "always";
  if ((p.base === YEH || p.base === ALEF_MAKSURA) && before && HAMZA_FAMILY.has(before.base) && before.vowel === "kasra" &&
      previous?.base === BEH && previous.vowel === "fatha" && word[index - 3]?.base === NOON && !next) return "always";
  if (p.base === YEH && before && HAMZA_FAMILY.has(before.base) && before.vowel === "kasra" && previous?.base === FEH &&
      word[index - 3] && HAMZA_FAMILY.has(word[index - 3]!.base) && next?.base === NOON && index + 2 === word.length) return "always";
  if (p.base === WAW && before && HAMZA_FAMILY.has(before.base) && before.vowel === "damma" && next?.base === LAM &&
      (index === 1 || index === 2 && [WAW, FEH, LAM].includes(word[0]?.base ?? -1) ||
       index === 3 && word[0]?.base === YEH && word[0]?.vowel === "fatha" && word[1]?.base === DAGGER_ALIF)) {
    if ((next.vowel === "damma" && after?.base === WAW && !after.vowel && !after.tanwin && !after.shadda) ||
        (next.vowel === "kasra" && after && (after.base === YEH || after.base === ALEF_MAKSURA) && !after.vowel && !after.tanwin && !after.shadda) ||
        (next.vowel === "fatha" && after?.base === DAGGER_ALIF &&
          (word[index + 3]?.base === TEH || HAMZA_FAMILY.has(word[index + 3]?.base ?? -1))) ||
        (next.vowel === "fatha" && after?.base === ALEF && HAMZA_FAMILY.has(word[index + 3]?.base ?? -1))) return "always";
  }
  if (p.base === WAW && before && HAMZA_FAMILY.has(before.base) && before.vowel === "damma" && previous?.base === SEEN &&
      next?.base === REH && next.vowel === "kasra" && after?.base === YEH) return "always";
  return undefined;
}
