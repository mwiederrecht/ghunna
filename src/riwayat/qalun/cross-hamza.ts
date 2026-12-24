import { ALEF, BEH, HAMZA, HAMZAT_WASL, LAM, SEEN, WAW } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";
import type { CrossHamzaPolicy, HamzaAction } from "../common/cross-hamza.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";
import type { WordRule } from "../common/word-reader.js";

/* Two hamzahs in two words (202–213). */

export type HamzaTreatment = "realized" | "omitted" | "softened-to-ya" | "softened-to-waw" | "replaced-by-ya" | "replaced-by-waw";
export interface HamzaReading {
  readonly name: string;
  readonly first: HamzaTreatment;
  readonly second: HamzaTreatment;
  /** Available counts when a madd letter immediately precedes the first
   * hamzah, before applying recitation-wide choices and lexical exceptions. */
  readonly precedingMaddCounts?: readonly (2 | 4)[];
}
export interface HamzaPattern {
  readonly firstVowel: Vowel;
  readonly secondVowel: Vowel;
  readonly poemLines: readonly number[];
  /** Interpretation alternatives describe a scholarly disagreement, not
   * independent transmitted readings. Recitation alternatives are selectable
   * by the corresponding reading name. */
  readonly alternatives?: "interpretation" | "recitation";
  /** The preferred view appears first where al-Wāfī identifies one. */
  readonly readings: readonly [HamzaReading, ...HamzaReading[]];
}

/** General adjacent qaṭʿ-hamzah patterns in connection. Special lexemes,
 * including bi-s-sūʾi illā, need their own table and must be resolved first.
 * Al-Wāfī 202–205 records a disagreement about which fatḥ hamzah is omitted;
 * these alternatives preserve that analysis rather than deciding it. */
export const QALUN_CROSS_HAMZA_PATTERNS: readonly HamzaPattern[] = [
  { firstVowel: "fatha", secondVowel: "fatha", poemLines: [202, 204], alternatives: "interpretation", readings: [
    { name: "isqat-first", first: "omitted", second: "realized", precedingMaddCounts: [2, 4] },
    { name: "isqat-second", first: "realized", second: "omitted", precedingMaddCounts: [4] },
  ] },
  { firstVowel: "kasra", secondVowel: "kasra", poemLines: [204], readings: [
    { name: "tashil", first: "softened-to-ya", second: "realized", precedingMaddCounts: [2, 4] },
  ] },
  { firstVowel: "damma", secondVowel: "damma", poemLines: [204], readings: [
    { name: "tashil", first: "softened-to-waw", second: "realized", precedingMaddCounts: [2, 4] },
  ] },
  { firstVowel: "fatha", secondVowel: "kasra", poemLines: [209, 210], readings: [
    { name: "tashil", first: "realized", second: "softened-to-ya" },
  ] },
  { firstVowel: "fatha", secondVowel: "damma", poemLines: [209, 210], readings: [
    { name: "tashil", first: "realized", second: "softened-to-waw" },
  ] },
  { firstVowel: "damma", secondVowel: "fatha", poemLines: [210, 211], readings: [
    { name: "ibdal-waw", first: "realized", second: "replaced-by-waw" },
  ] },
  { firstVowel: "kasra", secondVowel: "fatha", poemLines: [210, 211], readings: [
    { name: "ibdal-ya", first: "realized", second: "replaced-by-ya" },
  ] },
  { firstVowel: "damma", secondVowel: "kasra", poemLines: [211, 212], alternatives: "recitation", readings: [
    { name: "tashil", first: "realized", second: "softened-to-ya" },
    { name: "ibdal-waw", first: "realized", second: "replaced-by-waw" },
  ] },
];

/** A stop separates the two hamzahs; an exceptional lexeme must not use the
 * general table. Undefined also represents an unsupported vowel pattern. */
export function qalunCrossHamzaPattern(first: Vowel, second: Vowel, context: {
  readonly stopped: boolean;
  readonly secondStartsFresh: boolean;
  readonly exceptional: boolean;
}): HamzaPattern | undefined {
  if (context.stopped || context.secondStartsFresh || context.exceptional) return undefined;
  return QALUN_CROSS_HAMZA_PATTERNS.find((p) => p.firstVowel === first && p.secondVowel === second);
}

function action(value: HamzaTreatment): HamzaAction {
  switch (value) {
    case "realized": return "keep";
    case "omitted": return "omit";
    case "softened-to-ya": return "soften-ya";
    case "softened-to-waw": return "soften-waw";
    case "replaced-by-ya": return "replace-ya";
    case "replaced-by-waw": return "replace-waw";
  }
}

/** General Qālūn patterns. The distinct bi-s-sūʾi illā site needs its own
 * lexical treatment; without a verse reference no general rule is applied. */
export const qalunCrossHamzaPolicy: CrossHamzaPolicy = (first, second, reading, params) => {
  if (!reading.verseRef || first.vowel === null || second.vowel === null) return undefined;
  const exceptional = reading.verseRef.surah === 12 && reading.verseRef.ayah === 53 &&
    (first.origin.word === 6 || reading.items.filter(i => i.kind === "consonant" && i.origin.word === first.origin.word)
      .map(i => i.kind === "consonant" ? String.fromCodePoint(i.base) : "").join("") === "بس") && first.vowel === "kasra" && second.vowel === "kasra";
  const pattern = qalunCrossHamzaPattern(first.vowel, second.vowel, { stopped: false, secondStartsFresh: false, exceptional });
  if (!pattern) return undefined;
  const alternative = pattern.alternatives === "recitation" && params.differentHamzaDammKasr === "ibdal" ? 1 : 0;
  const selected = pattern.readings[alternative]!;
  const isInterpretation = pattern.alternatives === "interpretation";
  const preceding = selected.precedingMaddCounts;
  // When the first open hamzah is omitted, the surviving hamzah is in the
  // following word, so its length follows the chosen munfaṣil policy.
  const selectedCount = params.maddBeforeChangedHamza ?? (selected.first === "omitted" ? params.maddMunfasil : 4);
  if (preceding && !preceding.includes(selectedCount as 2 | 4)) throw new RangeError("Qālūn changed-hamzah madd must be 2 or 4 counts");
  if (preceding && params.maddMunfasil === 4 && selectedCount === 2)
    throw new RangeError("Qālūn's shortened changed-hamzah madd is unavailable with four-count munfaṣil");
  return { first: action(selected.first), second: action(selected.second),
    selected: isInterpretation ? "isqat" : selected.name,
    options: isInterpretation ? ["isqat"] : pattern.readings.map((reading) => reading.name), poemLines: pattern.poemLines,
    ...(preceding ? { precedingMadd: { rule: selected.first === "omitted" ? "madd-munfasil" as const : "madd-muttasil" as const,
      selected: selectedCount, options: params.maddMunfasil === 4 ? [4] : preceding, through: selected.first === "omitted" ? "second" as const : "first" as const } } : {}) };
};

/** Al-Wāfī on Shāṭibiyyah 204–205: Qālūn has replacement and merger,
 * or the general softening. At a stop the original hamzah is realized. */
export const qalunSuiReading: WordRule = ({ ref, index, positions, next: following, start, stop: stopped, params }) => {
  if (ref?.surah !== 12 || ref.ayah !== 53 || index !== 6) return undefined;
  const next = following?.[0];
  if (positions.length !== 5 || positions.some((p, i) => p.base !== [BEH, ALEF, LAM, SEEN, WAW][i])) return undefined;
  if (!stopped && (!next || next.base !== 0x0625 || next.vowel !== "kasra")) return undefined;
  const selected = params.suiIlla ?? "ibdal-idgham";
  if (selected !== "ibdal-idgham" && selected !== "tashil") throw new RangeError("Unsupported bi-s-sūʾi reading");
  const origin = { word: positions[4]!.word, letter: positions[4]!.letter, range: positions[4]!.range };
  const useMerged = !stopped && selected === "ibdal-idgham";
  const normalized = positions.map((position, i) => i === 1 ? { ...position, base: HAMZAT_WASL, vowel: null } :
    i === 4 ? { ...position, vowel: useMerged ? "kasra" as const : null, tanwin: null, shadda: useMerged, sukun: false, silent: null } : position);
  const ordinary = resolveWord(normalized, { start, stop: false });
  const items: ReadingItem[] = [];
  for (const item of ordinary) {
    if ("origin" in item && item.origin.letter === origin.letter && item.kind === "consonant" && useMerged)
      items.push({ kind: "hamzah", origin, state: "replaced", vowel: "kasra", base: HAMZA });
    items.push(item);
    if ("origin" in item && item.origin.letter === origin.letter && item.kind === "vowel" && item.length === "long" && !useMerged) {
      items.push({ kind: "hamzah", origin, state: stopped ? "realized" : "softened", vowel: stopped ? null : "kasra", base: HAMZA,
        sourceVowel: "kasra", sourceTanwin: null, ...(stopped ? { stopTail: true } : {}) });
      if (!stopped) items.push({ kind: "vowel", origin, vowel: "kasra", length: "short" });
    }
  }
  if (stopped || !next) return { items };
  const counts = params.maddBeforeChangedHamza ?? 4;
  if (selected === "tashil" && ((counts !== 2 && counts !== 4) || params.maddMunfasil === 4 && counts === 2)) throw new RangeError("Unsupported Qālūn changed-hamzah length");
  return { items, crossHamzas: [{ first: origin, second: { word: next.word, letter: next.letter, range: next.range },
    selected, options: ["ibdal-idgham", "tashil"], poemLines: [204, 205], description: selected === "tashil" ? "the first hamzah is softened, between hamzah and yāʾ" : "the first hamzah becomes a wāw and the wāw before it merges into it",
    ...(selected === "tashil" ? { precedingMadd: { origin, end: origin.range[1], nextBase: HAMZA, rule: "madd-muttasil" as const,
      selected: counts, options: params.maddMunfasil === 4 ? [4] : [2, 4] } } : {}) }] };
};
