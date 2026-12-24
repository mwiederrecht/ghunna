import type { RiwayahParams } from "../../riwayah.js";
import type { MergerChoice, Reading, ReadingItem } from "./phonology.js";
import { nextConsonant } from "./reading-rules.js";
import type { FarshEntry } from "./farsh.js";

/** Positions are in the selected recitation's verse and word count. */
export type SpecialMergerSite = Extract<FarshEntry<"izhar" | "idgham">, { readonly surah: number }> & {
  readonly first: number;
  readonly second: number;
  readonly parameter: keyof RiwayahParams;
};

/** The table establishes that the target's written shaddah reflects this
 * particular merger, rather than an independently doubled consonant. */
export function withSpecialMergers(reading: Reading, params: RiwayahParams, sites: readonly SpecialMergerSite[]): Reading {
  const matching = sites.filter((site) => site.surah === reading.verseRef?.surah && site.ayah === reading.verseRef.ayah);
  const changes = new Map<number, ReadingItem>(), choices: MergerChoice[] = [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || !item.sakin) return;
    const site = matching.find((x) => x.word === item.origin.word && x.first === item.base);
    if (!site) return;
    const next = nextConsonant(reading, index);
    if (!next || next.external || next.crossedSakt || next.crossedWasl || next.sound.kind !== "consonant" ||
        next.sound.origin.word !== item.origin.word + 1 || next.sound.base !== site.second) return;
    const options = site.readings.map((reading) => reading.option);
    const raw = params[site.parameter] ?? site.readings[0].option;
    if ((raw !== "izhar" && raw !== "idgham") || !options.includes(raw)) throw new RangeError(`Unsupported ${site.parameter} reading`);
    const selected = raw;
    changes.set(next.index, { ...next.sound, geminated: selected === "idgham", sakin: false });
    choices.push({ first: item.origin, second: next.sound.origin, selected, options, poemLines: site.poemLines });
  });
  return { ...reading, items: reading.items.map((item, i) => changes.get(i) ?? item), mergerChoices: [...(reading.mergerChoices ?? []), ...choices] };
}
