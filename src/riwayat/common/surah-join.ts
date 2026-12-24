import type { Annotation } from "../../annotation.js";
import type { Reading, RulePass } from "./phonology.js";

type Join = "basmalah" | "sakt" | "wasl" | "waqf";
export interface SurahJoinPolicy {
  readonly regular: readonly [Join, ...Join[]];
  readonly beforeBaraa: readonly [Exclude<Join, "basmalah">, ...Exclude<Join, "basmalah">[]];
  readonly poemLines: readonly [number, ...number[]];
}

/** The caller supplies an actual boundary and the recitation's allowed ways. */
export function surahJoinPass(policy: SurahJoinPolicy): RulePass {
  return (reading, params): Annotation[] => {
    if (reading.nextSurah === undefined) return [];
    if (!reading.verseRef || !Number.isInteger(reading.nextSurah) || reading.nextSurah < 1 || reading.nextSurah > 114)
      throw new RangeError("nextSurah requires a verse reference and a valid surah number");
    const finalBoundary = [...reading.items].reverse().find((item) => item.kind === "word-boundary");
    if (!finalBoundary || finalBoundary.kind !== "word-boundary" || finalBoundary.stop && !reading.surahPerformance) return [];
    const beforeBaraa = reading.nextSurah === 9;
    const options: readonly Join[] = beforeBaraa ? policy.beforeBaraa : policy.regular;
    const selected: Join = beforeBaraa ? (params.beforeBaraa ?? options[0]!) : (params.surahBoundary ?? options[0]!);
    if (!options.includes(selected)) throw new RangeError("The chosen surah join is unavailable for this recitation");
    let last: Extract<Reading["items"][number], { origin: unknown }> | undefined;
    for (const item of reading.items) if ("origin" in item && item.kind !== "omitted" && item.kind !== "unresolved") last = item;
    if (!last) return [];
    const chars = [...reading.text], range: [number, number] = [last.origin.range[0], last.origin.range[1]];
    const name = { arabic: "بين السورتين", transliteration: "bayn al-sūratayn", english: "between sūrahs" };
    return [{ rule: "surah-boundary", name, range,
      trigger: { letters: chars.slice(...range).join(""), description: name.english },
      derivation: beforeBaraa ? "the selected boundary before Barāʾah has no basmalah" : `the selected boundary is ${selected}`,
      citation: { text: "shatibiyyah", lines: beforeBaraa ? [105] : [...policy.poemLines] }, waqfDependent: true, confidence: "certain",
      wajh: { selected, options: [...options] } }];
  };
}
