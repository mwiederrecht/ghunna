import { KAF, KHAH, LAM, MEEM, NOON, QAF } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading } from "../common/phonology.js";

/** Al-Wāfī on 139–140 names complete and incomplete qāf–kāf merging;
 * the complete reading is preferred. */
export function withQalunNakhluqkum(reading: Reading, params: RiwayahParams): Reading {
  if (reading.verseRef?.surah !== 77 || reading.verseRef.ayah !== 20) return reading;
  const selected = params.nakhluqkum ?? "complete";
  if (selected !== "complete" && selected !== "partial") throw new RangeError("nakhluqkum must be complete or partial");
  const sounds = reading.items.filter((item) => item.kind === "consonant" && item.origin.word === 1);
  if (sounds.length !== 6 || ![NOON, KHAH, LAM, QAF, KAF, MEEM].every((base, i) => sounds[i]?.kind === "consonant" && sounds[i].base === base)) return reading;
  const first = sounds[3]!, second = sounds[4]!;
  if (first.kind !== "consonant" || !first.sakin || second.kind !== "consonant") return reading;
  return { ...reading, mergerChoices: [...(reading.mergerChoices ?? []), { first: first.origin, second: second.origin,
    selected, options: ["complete", "partial"], poemLines: [139, 140] }] };
}
