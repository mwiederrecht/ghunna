import { LAM, MEEM } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Reading, ReadingItem } from "./phonology.js";
import { nextConsonant } from "./reading-rules.js";

/** Al-Wāfī on Shāṭibiyyah 177: the final mīm of the opening at Āl ʿImrān
 * takes a helping fatḥah in connection with the divine name. */
export function openingMimJunction(reading: Reading, params: RiwayahParams): Reading {
  if (reading.verseRef?.surah !== 3 || reading.verseRef.ayah !== 1) return reading;
  let final = -1;
  reading.items.forEach((item, index) => {
    if (item.kind === "consonant" && item.opening && item.base === MEEM && item.sakin) final = index;
  });
  if (final < 0) return reading;
  const m = reading.items[final];
  if (!m || m.kind !== "consonant") return reading;
  const next = nextConsonant(reading, final);
  if (!next || !next.crossedWasl || next.crossedSakt || next.sound.kind !== "consonant" || next.sound.base !== LAM || !next.sound.geminated) return reading;
  const selected = params.openingMimNaql ?? 6;
  if (selected !== 2 && selected !== 6) throw new RangeError("Opening mīm length must be 2 or 6");
  const items: ReadingItem[] = [...reading.items];
  items[final] = { ...m, sakin: false, originalSakin: true };
  items.splice(final + 1, 0, { kind: "vowel", origin: m.origin, vowel: "fatha", length: "short", opening: true, cause: "wasl-surface" });
  return { ...reading, items, openingJunctions: [...(reading.openingJunctions ?? []), { origin: m.origin, selected, options: [6, 2] }] };
}
