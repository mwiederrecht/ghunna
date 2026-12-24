import { GENERAL_WORDS } from "../src/riwayat/shubah/general-words.js";
import { FARSH } from "../src/riwayat/shubah/farsh.js";
import { shubahInclinations, type InclinedLetter } from "../src/riwayat/shubah/inclination.js";
import { akhadhtuDhal } from "../src/riwayat/shubah/mergers.js";
import type { WordReading } from "../src/riwayat/shubah/word-readings.js";
import { extraYaAt, yaIdafahAt } from "../src/riwayat/common/ya-tables.js";
import { tokenize, type Letter } from "../src/tokenizer.js";
import { sounds, soundsOf } from "./shubah-sounds.js";
import type { Row } from "./shubah-text.js";

/** Reads the text of Ḥafṣ as Shuʿbah reads it, by the tables and rules alone.
 * The caller compares the outcome with the printed text of Shuʿbah. */
export const TABLE: readonly WordReading[] = [...GENERAL_WORDS, ...FARSH];
export const byPlace = new Map<string, WordReading>();
for (const row of TABLE) for (const place of row.at) {
  if (byPlace.has(place)) throw new Error(`two rows for ${place}`);
  byPlace.set(place, row);
}
export interface Derived {
  /** Each allowed reading as sounds, the preferred one first. */
  readonly options: readonly string[];
  readonly inclined: readonly InclinedLetter[];
  readonly lines: readonly number[];
  readonly row?: WordReading;
}
const letters = (arabic: string) => tokenize(arabic, { profile: "kfgqpc" }).words[0]!.letters;
/** A word beginning with a still letter: its connecting hamzah falls away. */
export const beginsStill = (next: { readonly sounds: string } | undefined) => !!next?.sounds.startsWith("_");

export function derive(row: Row): Derived {
  const entry = byPlace.get(row.at), lines: number[] = [];
  if (entry && sounds(entry.hafs) !== row.hafs.sounds) throw new Error(`the row for ${row.at} expects ${entry.hafs}, Ḥafṣ has ${row.hafs.raw}`);
  if (entry) lines.push(...entry.lines);
  let inclined: readonly InclinedLetter[] = [];
  const options = (entry?.shubah.map(letters) ?? [row.hafs.letters]).map((word, i) => {
    let out = soundsOf(word);
    const ya = yaIdafahAt(row.at);
    if (ya) { // 387 to 419
      const open = ya.open.includes("B"), before = out;
      out = open ? out.replace(/ī$/u, "iya").replace(/yāʿibādi$/u, "yāʿibādiya") : out.replace(/iya$/u, "ī");
      if (out !== before) lines.push(...ya.lines);
    }
    const extra = extraYaAt(row.at);
    if (extra?.open?.includes("F") && !extra.open.includes("B")) { out = out.replace(/niya$/u, "ni"); lines.push(...extra.lines); } // 429
    const dhal = akhadhtuDhal(word);
    if (dhal >= 0) { out = out.replace("ḏt", "ḏtt"); lines.push(283); }
    // Ḥafṣ pauses on the alif of ʿiwajā; joined, its tanwīn is there (830).
    if (row.at === "18:1:10") { out = out.replace(/ā$/u, "an"); lines.push(830); }
    const here = shubahInclinations(word, { surah: row.surah, ayah: row.ayah, word: row.word, stop: false, beforeStill: beginsStill(row.next) });
    if (i === 0) { inclined = here; lines.push(...here.flatMap((x) => x.lines)); }
    return here.length ? incline(word, here) : out;
  });
  return { options, inclined, lines, ...(entry ? { row: entry } : {}) };
}
/** The word with the sign of inclination on the letters the rule names. */
function incline(word: readonly Letter[], inclined: readonly InclinedLetter[]): string {
  const marked = word.map((l, i) => {
    const here = inclined.some((x) => x.sound === "fatha" && x.letter === i || x.sound === "alif" && (x.letter === i && !!l.base && !isAlif(l) || carrier(word, x.letter) === i));
    return here ? { ...l, vowel: null, hints: [...l.hints, 0x065c] } : l;
  });
  return soundsOf(marked);
}
const isAlif = (l: Letter) => [0x0627, 0x0649, 0x0670].includes(l.base);
/** The letter that carries the fatḥa before an alif. */
const carrier = (word: readonly Letter[], alif: number) => {
  let i = alif;
  while (i >= 0 && isAlif(word[i]!)) i--;
  return i;
};
