import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA, NOON, SMALL_YEH, TEH, YEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

export type AtaniStop = "ithbat" | "hadhf";
/** Al-Wāfī on 427–429: two stops for Qālūn, in the order stated there. */
export const QALUN_ATANI: FarshEntry<AtaniStop> = {
  surah: 27, ayah: 37, word: 7, parameter: "ataniStop",
  readings: [{ name: "ithbāt al-yāʾ", option: "ithbat" }, { name: "ḥadhf al-yāʾ", option: "hadhf" }], poemLines: [427, 428, 429],
};

export function qalunAtani(positions: readonly ReadingPosition[], start: boolean, stop: boolean, selected: AtaniStop):
  { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (selected !== "ithbat" && selected !== "hadhf") throw new RangeError("Unsupported ātānī stop reading");
  const bases = [HAMZA, ALEF, TEH, YEH, DAGGER_ALIF, NOON];
  if (positions.length !== 6 && positions.length !== 7 || !bases.every((base, i) => positions[i]?.base === base) ||
      positions.length === 7 && ![YEH, SMALL_YEH].includes(positions[6]?.base ?? -1)) return undefined;
  const stem = positions.slice(0, 6).map((p, i) => ({ ...p, silent: null,
    ...(i === 3 ? { base: ALEF_MAKSURA, vowel: null } : {}) }));
  const ya = positions[6] ?? positions[5]!;
  const extra: ReadingPosition = { ...ya, base: YEH, vowel: "fatha", tanwin: null, shadda: false, sukun: false,
    silent: stop && selected === "hadhf" ? "always" : null };
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: ya.word, utteranceStart: start },
    ...[...stem, extra].map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: ya.word, stop }, { kind: "verse-end" }];
  const items = resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary")
    .map((item): ReadingItem => stop && selected === "hadhf" && item.kind === "omitted" && item.base === YEH ? { ...item, reason: "ya-omitted" } : item);
  return { items, choice: { origin: { word: ya.word, letter: ya.letter, range: ya.range }, rule: "ya-zaidah",
    name: { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "extra yāʾ" },
    selected: stop ? selected : "fath", options: stop ? ["ithbat", "hadhf"] : ["fath"],
    description: stop ? "Qālūn has both retention and omission of this yāʾ at a stop" : "the extra yāʾ is open in connection",
    poemLines: [427, 428, 429] } };
}
