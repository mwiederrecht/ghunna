import { ALEF_MAKSURA, SMALL_YEH, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import { alignWord } from "./align-word.js";
import type { LexicalChoice } from "./phonology.js";
import type { ReadingPosition } from "./reading-input.js";
import type { WordContext, WordFamily, WordRule } from "./word-reader.js";
import { extraYaAt, yaIdafahAt, type ExtraYaRow, type Transmitter } from "./ya-tables.js";

export interface PossessiveYa {
  readonly index: number;
  readonly selected: "fath" | "sukun";
  readonly options: readonly ("fath" | "sukun")[];
  readonly lines: readonly number[];
}
type Ways = Pick<PossessiveYa, "selected" | "options" | "lines">;

/** One transmitter's yāʾāt al-iḍāfah. `ways` gives the places where a later
 * chapter or a choice decides instead of the table. */
export function possessiveYa(code: Transmitter, ways?: (place: string, params: RiwayahParams) => Ways | undefined): (word: WordContext) => PossessiveYa | undefined {
  return ({ place, positions, params }) => {
    const row = place === undefined ? undefined : yaIdafahAt(place), index = positions.length - 1;
    if (!row || ![YEH, ALEF_MAKSURA].includes(positions[index]?.base ?? 0)) return undefined;
    const chosen = ways?.(place!, params);
    if (chosen) return { index, ...chosen };
    const selected = row.open.includes(code) ? "fath" as const : "sukun" as const;
    return { index, selected, options: [selected], lines: row.lines };
  };
}

type ExtraWay = "ithbat" | "hadhf";
/** One transmitter's yāʾāt al-zawāʾid. A word whose yāʾ this reader never
 * sounds has no entry. `choose` selects where both ways are transmitted. */
export function extraYa(code: Transmitter, families: readonly WordFamily[], choose: (word: WordContext, row: ExtraYaRow) => { readonly selected?: ExtraWay | undefined; readonly note?: string } = () => ({})): WordRule {
  return (word) => {
    const { place, positions, source, start, stop } = word, row = place === undefined ? undefined : extraYaAt(place);
    if (!row || !source) return undefined;
    const open = !!row.open?.includes(code), always = row.always.includes(code), joined = open || always || row.joined.includes(code), both = !!row.both?.includes(code);
    if (!joined && !both) return undefined;
    const twoWays = stop ? !!row.stops?.includes(code) : both;
    const usual: ExtraWay = (stop ? always || open && twoWays : joined) ? "ithbat" : "hadhf";
    const options: readonly ExtraWay[] = twoWays ? [usual, usual === "ithbat" ? "hadhf" : "ithbat"] : [usual];
    const choice = choose(word, row), selected = twoWays ? choice.selected ?? usual : usual;
    if (!options.includes(selected)) throw new RangeError("This yāʾ is not transmitted so");
    // The yāʾ may be written small at the end, in either text, or not at all.
    const isYa = (letters: readonly { readonly base: number }[]) => [YEH, SMALL_YEH].includes(letters.at(-1)?.base ?? 0);
    const written = isYa(positions), lexical = isYa(source.letters);
    const stem = alignWord(written ? positions.slice(0, -1) : positions, lexical ? { ...source, letters: source.letters.slice(0, -1) } : source,
      { start, families: families.map((family) => family.edits), ...(word.previousWord ? { previousWord: word.previousWord } : {}), ...(word.previousSource ? { previousSource: word.previousSource } : {}) }).positions;
    if (!stem) return undefined;
    const seat = positions.at(-1)!, sounded = selected === "ithbat", fath = open && sounded;
    const ya: ReadingPosition = { ...seat, base: fath ? YEH : SMALL_YEH, vowel: fath ? "fatha" : null, tanwin: null, shadda: false, sukun: false,
      silent: sounded ? null : "ya" };
    const entry: LexicalChoice = { origin: { word: seat.word, letter: seat.letter, range: seat.range }, rule: "ya-zaidah",
      name: { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "extra yāʾ" }, selected: fath && !stop ? "fath" : selected,
      options: open && !stop ? ["fath"] : options, poemLines: row.lines, ...(choice.note ? { flagged: true } : {}),
      description: (sounded ? fath && !stop ? "this extra yāʾ, not written in the muṣḥafs, is opened with fatḥah in connection" :
        "this extra yāʾ, not written in the muṣḥafs, is sounded here" : "this extra yāʾ is left out here") + (choice.note ? `; ${choice.note}` : "") };
    return { positions: [...stem, ya], choices: [entry] };
  };
}
