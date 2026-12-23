import { AIN, ALEF, DAL, FEH, HEH, KHAH, MEEM, NOON, SAD, TEH, WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem, VowelChoice } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";
import { qalunSeparators } from "./separators.js";

type ReducedParameter = "nimma" | "taaddu" | "yahiddi" | "yakhissimun";
type Site = Extract<FarshEntry<"ikhtilas" | "sukun">, { readonly surah: number }> & {
  readonly parameter: ReducedParameter;
  readonly bases: readonly number[];
  readonly vowelIndex: number;
  readonly vowel: Vowel;
};
const ways = [{ name: "ikhtilās", option: "ikhtilas" }, { name: "sukūn", option: "sukun" }] as const;
/** References and word indices follow the Qālūn corpus, not the Kūfī count. */
export const QALUN_REDUCED_VOWELS: readonly Site[] = [
  { surah: 2, ayah: 270, word: 3, bases: [FEH, NOON, AIN, MEEM, ALEF], vowelIndex: 2, vowel: "kasra", parameter: "nimma", readings: ways, poemLines: [536] },
  { surah: 4, ayah: 57, word: 17, bases: [NOON, AIN, MEEM, ALEF], vowelIndex: 1, vowel: "kasra", parameter: "nimma", readings: ways, poemLines: [536] },
  { surah: 4, ayah: 153, word: 12, bases: [TEH, AIN, DAL, WAW, ALEF], vowelIndex: 1, vowel: "fatha", parameter: "taaddu", readings: ways, poemLines: [612] },
  { surah: 10, ayah: 35, word: 21, bases: [YEH, HEH, DAL, YEH], vowelIndex: 1, vowel: "fatha", parameter: "yahiddi", readings: ways, poemLines: [748] },
  { surah: 36, ayah: 48, word: 7, bases: [YEH, KHAH, SAD, MEEM, WAW, NOON], vowelIndex: 1, vowel: "fatha", parameter: "yakhissimun", readings: ways, poemLines: [988] },
];

/** Resolve the lexical vowel before other passes see its sākin/moving state. */
export function qalunReducedVowel(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean,
  params: RiwayahParams): { items: ReadingItem[]; choice: VowelChoice } | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const selected = params[site.parameter] ?? "ikhtilas";
  if (selected !== "ikhtilas" && selected !== "sukun") throw new RangeError(`Unsupported ${site.parameter} reading`);
  const target = positions[site.vowelIndex]!;
  const normalized = positions.map((p, i) => i === site.vowelIndex ? { ...p, vowel: selected === "ikhtilas" ? site.vowel : null,
    tanwin: null, sukun: selected === "sukun", shadda: false, silent: null } :
    i === site.vowelIndex + 1 ? { ...p, shadda: true } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...qalunSeparators(normalized).map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  const items = resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary")
    .map((item): ReadingItem => item.kind === "vowel" && item.origin.letter === site.vowelIndex && selected === "ikhtilas" ? { ...item, intensity: "ikhtilas" } : item);
  return { items, choice: { origin: { word: target.word, letter: target.letter, range: target.range },
    selected, options: site.readings.map((reading) => reading.option), poemLines: site.poemLines } };
}
