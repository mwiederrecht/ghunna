import type { Annotation } from "../../annotation.js";
import { TEH } from "../../chars.js";
import type { Reading } from "../common/phonology.js";
import { emitRule } from "../common/reading-rules.js";

/** Ghayābat (12:10, 12:15), āyatun (29:50) and thamaratin (41:47): singulars
 * in his reading and plurals in another, so all copies write them with an open
 * tāʾ (al-Jazariyyah 99; al-Nashr II, 129–130). Kalimat, the fifth of the
 * kind, is known to the core. Words by sūrah:āyah:word, from 0. */
const SINGULARS = new Set(["12:10:8", "12:15:7", "29:50:4", "41:47:7"]);

/** ʿĀṣim stops by the script (376), so the tāʾ of these stays a tāʾ (378). */
export function openTaSingulars(reading: Reading): Annotation[] {
  const ref = reading.verseRef;
  return !ref ? [] : reading.items.flatMap((item): Annotation[] => {
    if (item.kind !== "consonant" || item.base !== TEH || !item.stopTail || !SINGULARS.has(`${ref.surah}:${ref.ayah}:${item.origin.word}`)) return [];
    const annotation = emitRule(reading, "waqf-ta-maftuha", item.origin, item.origin.range[1]);
    annotation.citation = { text: "shatibiyyah", lines: [376, 378] };
    return [annotation];
  });
}
