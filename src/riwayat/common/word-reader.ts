import { HAMZAT_WASL, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Word } from "../../tokenizer.js";
import { alignWord, unalignedWord, type LetterContext, type LetterEdit, type LetterFamily } from "./align-word.js";
import type { FarshEntry } from "./farsh.js";
import type { HaKinayahPolicy } from "./ha-kinayah.js";
import { prepareHaLinks } from "./ha-link-evidence.js";
import type { CrossHamzaPair, FarshOutcome, LexicalChoice, MaddOverride, Reading, ReadingItem, SoundOrigin, VowelChoice } from "./phonology.js";
import type { PossessiveYa } from "./possessive-ya.js";
import type { ReadingExceptions } from "./reading-exceptions.js";
import type { ReadingInputItem, ReadingPosition } from "./reading-input.js";
import { resolveReading } from "./resolve-reading.js";
import { lexicalPlace } from "./verse-alignment.js";
import { crossVerseJunction } from "./verse-junction.js";

/** Everything a rule may use to read one word. Positions are the printed
 * letters in the recitation's own text; `source` is the aligned lexical word. */
export interface WordContext extends LetterContext {
  readonly ref?: { readonly surah: number; readonly ayah: number };
  readonly index: number;
  /** The aligned word's place in the lexical text, for tables common to all. */
  readonly place?: string;
  readonly positions: readonly ReadingPosition[];
  readonly source?: Word;
  readonly next?: readonly ReadingPosition[];
  readonly nextSource?: Word;
  readonly previousSource?: Word;
  readonly stop: boolean;
  readonly params: RiwayahParams;
}
/** A word as the recitation reads it. Give `positions` when letters and
 * vowels say it all: the junctions are then resolved with the neighbours.
 * Give `items` when the sounds need a changed hamzah or another state. */
export interface WordReading {
  readonly positions?: readonly ReadingPosition[];
  readonly items?: readonly ReadingItem[];
  readonly farsh?: { readonly entry: FarshEntry; readonly option?: string };
  readonly choices?: readonly LexicalChoice[];
  readonly vowelChoices?: readonly VowelChoice[];
  readonly maddOverrides?: readonly MaddOverride[];
  readonly crossHamzas?: readonly CrossHamzaPair[];
}
export type WordRule = (word: WordContext) => WordReading | undefined;
/** A family of words changed at one or more letters wherever it occurs. */
export interface WordFamily {
  readonly entry?: FarshEntry;
  readonly edits: (target: readonly ReadingPosition[], source: Word, context: LetterContext) => readonly LetterEdit[] | undefined;
}

export interface ReaderTables {
  /** The recitation's own parameters, used when a caller gives none. */
  readonly params: RiwayahParams;
  /** Whole-word readings. The first rule that knows the word decides it. */
  readonly words: readonly WordRule[];
  readonly families: readonly WordFamily[];
  /** The possessive yāʾs of this recitation (`possessive-ya.ts`). */
  readonly possessiveYa?: (word: WordContext) => PossessiveYa | undefined;
  readonly exceptions: ReadingExceptions;
  readonly haPolicy: (params: RiwayahParams) => HaKinayahPolicy;
}

const YA_IDAFAH = { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" };
const originOf = (p: ReadingPosition): SoundOrigin => ({ word: p.word, letter: p.letter, range: p.range });

function possessiveYaChoice({ positions, stop }: WordContext, ya: PossessiveYa): LexicalChoice {
  const selected = stop ? "sukun" : ya.selected, options = stop ? ["sukun"] : ya.options;
  return { origin: originOf(positions[ya.index]!), rule: "ya-idafah", name: YA_IDAFAH, selected, options, poemLines: ya.lines,
    description: stop ? "the possessive yāʾ is sākin at the stop" : options.length > 1 ? "the possessive yāʾ is transmitted here both with fatḥah and with sukūn" :
      selected === "fath" ? "the possessive yāʾ is opened with fatḥah in connection" : "the possessive yāʾ is read sākin here" };
}

function outcome(word: WordContext, entry: FarshEntry, option?: string): FarshOutcome {
  const selected = option === undefined ? entry.readings[0] : entry.readings.find((reading) => reading.option === option);
  if (!selected) throw new RangeError(`Unsupported ${entry.parameter} reading: ${option}`);
  return { origin: { ...originOf(word.positions[0]!), letter: 0 }, end: word.positions.at(-1)!.range[1], parameter: entry.parameter,
    selected, readings: entry.readings, poemLines: entry.poemLines };
}

/** Build a recitation's reader from its tables. A word that neither a table
 * nor the aligned lexical word establishes stays an explicit `unresolved`
 * event, which stops every rule that would have to look across it. */
export function wordReader(tables: ReaderTables) {
  return (text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions): Reading => {
    const params = opts.riwayah ?? tables.params;
    const words: ReadingPosition[][] = [], starts = new Set<number>(), stops = new Set<number>();
    for (const item of input) {
      if (item.kind === "word-start") { words[item.word] = []; if (item.utteranceStart) starts.add(item.word); }
      // A printed zero is evidence only; rules establish silent carriers.
      else if (item.kind === "position") words[item.position.word]!.push({ ...item.position, silent: null });
      else if (item.kind === "word-end" && item.stop) stops.add(item.word);
    }
    const sources = opts.alignedSourceWords;
    const contexts = words.map((positions, index): WordContext => ({ index, positions, ...(lexicalPlace(sources?.[index]) ? { place: lexicalPlace(sources?.[index])! } : {}), params, start: starts.has(index), stop: stops.has(index),
      ...(opts.verseRef ? { ref: opts.verseRef } : {}), ...(sources?.[index] ? { source: sources[index]! } : {}),
      ...(words[index + 1] ? { next: words[index + 1]! } : {}), ...(sources?.[index + 1] ? { nextSource: sources[index + 1]! } : {}),
      ...(words[index - 1] ? { previousWord: words[index - 1]! } : {}), ...(sources?.[index - 1] ? { previousSource: sources[index - 1]! } : {}) }));

    const normalized: (readonly ReadingPosition[])[] = [], replaced = new Map<number, readonly ReadingItem[]>();
    const choices: LexicalChoice[] = [], vowelChoices: VowelChoice[] = [], farsh: FarshOutcome[] = [];
    const maddOverrides: MaddOverride[] = [], crossHamzas: CrossHamzaPair[] = [];
    const lexical = (word: WordContext): readonly ReadingPosition[] => {
      const { source, positions } = word;
      const ya = source && tables.possessiveYa?.(word), open = ya?.selected === "fath" ? ya : undefined, matched: FarshEntry[] = [];
      const own = !source && opts.verseRef && sources ? unalignedWord(positions) : undefined;
      const families: LetterFamily[] = tables.families.map((family) => (target: readonly ReadingPosition[], lexicalWord: Word, context: LetterContext) => {
        const edits = family.edits(target, lexicalWord, context);
        if (edits && family.entry && target === positions) {
          matched.push(family.entry);
          for (const edit of edits) if (edit.vowel !== undefined) {
            const selected = edit.vowel === null ? "sukun" : edit.vowel === "fatha" ? "fatha" : edit.vowel;
            vowelChoices.push({ origin: originOf(positions[edit.index]!), selected, options: [selected], poemLines: family.entry.poemLines });
          }
        }
        return edits;
      });
      if (ya && !open) families.push(() => [{ index: ya.index, base: YEH, vowel: null }]);
      const match = own ? { positions: own } : alignWord(positions, source, { start: word.start, families,
        ...(word.previousWord ? { previousWord: word.previousWord } : {}), ...(open ? { openYa: open.index } : {}),
        ...(word.next?.[0] ? { next: word.next[0] } : {}), ...(word.nextSource ? { nextSource: word.nextSource } : {}),
        ...(word.previousSource ? { previousSource: word.previousSource } : {}) });
      if (!match.positions) {
        replaced.set(word.index, positions.map((p): ReadingItem => ({ kind: "unresolved", origin: originOf(p), reason: match.reason ?? "word-unresolved" })));
        return positions;
      }
      for (const entry of matched) farsh.push(outcome(word, entry));
      if (ya) choices.push(possessiveYaChoice(word, ya));
      return match.positions;
    };
    for (const word of contexts) {
      let reading: WordReading | undefined;
      for (const rule of tables.words) if ((reading = rule(word))) break;
      if (!reading) { normalized[word.index] = lexical(word); continue; }
      // The word before must still see a connecting hamzah given as an item.
      const wasl = reading.items?.[0]?.kind === "wasl";
      normalized[word.index] = reading.positions ?? word.positions.map((p, i) => i === 0 && wasl ? { ...p, base: HAMZAT_WASL, vowel: null } : p);
      if (reading.items) replaced.set(word.index, reading.items);
      if (reading.farsh) farsh.push(outcome(word, reading.farsh.entry, reading.farsh.option));
      const ya = tables.possessiveYa?.(word);
      if (ya) choices.push(possessiveYaChoice(word, ya));
      choices.push(...reading.choices ?? []);
      vowelChoices.push(...reading.vowelChoices ?? []);
      maddOverrides.push(...reading.maddOverrides ?? []);
      crossHamzas.push(...reading.crossHamzas ?? []);
    }
    // Resolve the whole verse at once, so that a changed final vowel or
    // initial waṣl is visible from both sides of its junction.
    const resolved = resolveReading(text, input.flatMap((item): ReadingInputItem[] => item.kind === "position" ? [] : item.kind === "word-start" ?
      [item, ...normalized[item.word]!.map((position): ReadingInputItem => ({ kind: "position", position }))] : [item]), tables.exceptions, params);
    let items: ReadingItem[] = [];
    const done = new Set<number>();
    for (const item of resolved.items) {
      const own = "origin" in item ? replaced.get(item.origin.word) : undefined;
      if (!own || !("origin" in item)) { items.push(item); continue; }
      if (!done.has(item.origin.word)) { items.push(...own); done.add(item.origin.word); }
      // Nor has it seen, at a stop, that its last vowel is only the junction's
      // (373): a-fa-raʾaytumu n-nāra, 56:71.
      if (item.kind !== "consonant" || !item.stopTail || item.sourceVowel || !normalized[item.origin.word]!.some((p) => p.letter === item.origin.letter && p.vowel)) continue;
      items = items.map((kept) => kept.kind === "consonant" && kept.stopTail && kept.origin.word === item.origin.word && kept.origin.letter === item.origin.letter ?
        { ...kept, sourceVowel: null, ...(item.originalSakin !== undefined ? { originalSakin: item.originalSakin } : {}) } : kept);
    }
    // A word resolved on its own has not met the connecting hamzah after it.
    for (const word of done) {
      const end = items.findIndex((item) => item.kind === "word-boundary" && item.afterWord === word) + 1;
      const first = items.slice(end).find((item) => "origin" in item);
      if (stops.has(word) || first?.kind !== "wasl") continue;
      const joined = crossVerseJunction({ text, items: items.slice(0, end), following: { text, items: items.slice(end) } }, params);
      items = [...joined.items, ...items.slice(end)];
    }
    const reading: Reading = { ...resolved, items, ...(opts.verseRef ? { verseRef: opts.verseRef } : {}), ...(choices.length ? { lexicalChoices: choices } : {}),
      ...(vowelChoices.length ? { vowelChoices } : {}), ...(farsh.length ? { farshReadings: farsh } : {}),
      ...(maddOverrides.length ? { maddOverrides } : {}), ...(crossHamzas.length ? { crossHamzas } : {}) };
    return prepareHaLinks(reading, tables.haPolicy(params));
  };
}
