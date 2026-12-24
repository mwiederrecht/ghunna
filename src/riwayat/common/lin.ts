import type { Annotation } from "../../annotation.js";
import { WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading } from "./phonology.js";
import { consonantBase, emitRule, nextConsonant } from "./reading-rules.js";

/** Līn before a consonant whose sukūn arises at a stop. */
export function linRules(reading: Reading, params: RiwayahParams): Annotation[] {
  const out: Annotation[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || item.opening || !item.sakin || (item.base !== WAW && item.base !== YEH)) return;
    // A silent seat of the spelling (bi-aydin, 51:47) does not come between.
    let at = index - 1;
    while (reading.items[at]?.kind === "omitted") at--;
    const prev = reading.items[at];
    if (!prev || prev.kind !== "vowel" || prev.vowel !== "fatha" || prev.origin.word !== item.origin.word) return;
    const next = nextConsonant(reading, index);
    if (!next || next.external || next.sound.origin.word !== item.origin.word ||
        !(next.sound.stopTail || next.sound.kind === "consonant" && next.sound.greatMerger && next.sound.greatMerger !== "rawm") || next.sound.kind === "consonant" && (next.sound.geminated || next.sound.originalSakin) || next.sound.kind === "hamzah" && !next.sound.sourceVowel && !next.sound.sourceTanwin || next.sound.stopMethod === "rawm") return;
    const annotation = emitRule(reading, "madd-lin", item.origin, next.sound.origin.range[1], consonantBase(next.sound));
    const choice = params.maddLinStop ?? "qasr";
    const counts = choice === "qasr" ? 2 : choice;
    annotation.counts = counts;
    annotation.wajh = { selected: String(counts), options: ["2", "4", "6"] };
    out.push(annotation);
  });
  return out;
}
