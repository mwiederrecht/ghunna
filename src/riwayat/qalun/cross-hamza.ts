import type { CrossHamzaPolicy, HamzaAction } from "../common/cross-hamza.js";
import { qalunCrossHamzaPattern, type HamzaTreatment } from "./hamza-patterns.js";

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
    selected: isInterpretation ? "elision" : selected.name,
    options: isInterpretation ? ["elision"] : pattern.readings.map((reading) => reading.name), poemLines: pattern.poemLines,
    ...(preceding ? { precedingMadd: { rule: selected.first === "omitted" ? "madd-munfasil" as const : "madd-muttasil" as const,
      selected: selectedCount, options: params.maddMunfasil === 4 ? [4] : preceding, through: selected.first === "omitted" ? "second" as const : "first" as const } } : {}) };
};
