import { HEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading } from "./phonology.js";
import { nextConsonant } from "./reading-rules.js";

/** The hāʾ of silence before another hāʾ: māliyah halaka, the only place.
 * Al-Wāfī on 276 gives every reader two ways, merging it, or keeping it
 * clear, which only a short breathless pause makes possible. */
export function silenceHaJunction(reading: Reading, params: RiwayahParams): Reading {
  const boundary = [...reading.items].reverse().find((item) => item.kind === "word-boundary");
  if (!reading.following || boundary?.kind !== "word-boundary" || boundary.stop) return reading;
  const index = reading.items.reduce((found, item, i) => item.kind === "consonant" ? i : found, -1), ha = reading.items[index];
  if (ha?.kind !== "consonant" || ha.base !== HEH || !ha.sakin || !ha.originalSakin || ha.sourceVowel) return reading;
  const next = nextConsonant(reading, index);
  if (!next?.external || next.crossedWasl || next.sound.kind !== "consonant" || next.sound.base !== HEH) return reading;
  const selected = params.maliyahHa ?? "sakt";
  return { ...reading, ...(selected === "sakt" ? { saktAfterWord: new Set([...reading.saktAfterWord ?? [], boundary.afterWord]) } : {}),
    mergerChoices: [...(reading.mergerChoices ?? []), { first: ha.origin, second: next.sound.origin, selected, options: ["sakt", "idgham"], poemLines: [276] }] };
}
