import { ALEF, LAM, SEEN } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { FarshReading } from "./farsh.js";
import type { Reading, ReadingItem } from "./phonology.js";

const readings: readonly FarshReading<"qasr" | "madd">[] = [
  { name: "qasr", option: "qasr" }, { name: "madd", option: "madd" },
];

/** The silent alif of salāsilā has two independently transmitted stop ways. */
export function hafsSalasilStop(reading: Reading, params: RiwayahParams): Reading {
  const selected = params.salsilaStop ?? "qasr";
  if (selected !== "qasr" && selected !== "madd") throw new RangeError("Unsupported salāsilā stop reading");
  const items: ReadingItem[] = [];
  let outcome: NonNullable<Reading["farshReadings"]>[number] | undefined;
  reading.items.forEach((item, index) => {
    if (item.kind !== "omitted" || item.base !== ALEF || item.reason !== "silent-always") { items.push(item); return; }
    const prior = reading.items[index - 1];
    if (prior?.kind !== "consonant" || prior.base !== LAM || !prior.stopTail || prior.origin.word !== item.origin.word ||
        prior.sourceVowel !== "fatha") { items.push(item); return; }
    const consonants = reading.items.filter((sound) => sound.kind === "consonant" && sound.origin.word === item.origin.word);
    if (consonants.length !== 4 || ![SEEN, LAM, SEEN, LAM].every((base, i) => consonants[i]?.kind === "consonant" && consonants[i].base === base)) {
      items.push(item); return;
    }
    const first = consonants[0]!;
    if (!("origin" in first)) { items.push(item); return; }
    outcome = { origin: first.origin, end: item.origin.range[1], parameter: "salsilaStop",
      selected: readings[selected === "qasr" ? 0 : 1]!, readings, poemLines: [1093, 1094, 1095] };
    if (selected === "madd") {
      items[items.length - 1] = { ...prior, sakin: false, stopTail: false };
      items.push({ kind: "vowel", origin: prior.origin, vowel: "fatha", length: "short" },
        { kind: "vowel", origin: item.origin, vowel: "fatha", length: "long", carrier: "alif", cause: "wasl-surface" });
    } else items.push(item);
  });
  return outcome ? { ...reading, items, farshReadings: [...(reading.farshReadings ?? []), outcome] } : reading;
}
