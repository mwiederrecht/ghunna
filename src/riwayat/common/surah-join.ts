import type { Annotation } from "../../annotation.js";
import type { Reading, RulePass } from "./phonology.js";

type Join = "basmalah" | "sakt" | "wasl" | "waqf";
/** 105–107: the three ways with basmalah, by what is done after the sūrah and
 * after the basmalah. Joining it to the end alone is refused (107). */
export const BASMALAH_WAYS = ["basmalah-waqf-waqf", "basmalah-waqf-wasl", "basmalah-wasl-wasl"] as const;
export type BasmalahWay = typeof BASMALAH_WAYS[number];
const TEXT: Readonly<Record<string, string>> = {
  "basmalah-waqf-waqf": "a stop on the end of the sūrah and a stop on the basmalah", "basmalah-waqf-wasl": "a stop on the end of the sūrah, then the basmalah joined to the next sūrah",
  "basmalah-wasl-wasl": "the end of the sūrah, the basmalah and the next sūrah all joined",
  sakt: "a short pause without breath, without basmalah", wasl: "the two sūrahs joined, without basmalah", waqf: "a stop, without basmalah",
};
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
    const ways = options.flatMap((option): string[] => option === "basmalah" ? [...BASMALAH_WAYS] : [option]);
    const way = selected === "basmalah" ? reading.basmalahWay ?? BASMALAH_WAYS[0] : selected;
    let last: Extract<Reading["items"][number], { origin: unknown }> | undefined;
    for (const item of reading.items) if ("origin" in item && item.kind !== "omitted" && item.kind !== "unresolved") last = item;
    if (!last) return [];
    const chars = [...reading.text], range: [number, number] = [last.origin.range[0], last.origin.range[1]];
    const name = { arabic: "بين السورتين", transliteration: "bayn al-sūratayn", english: "between sūrahs" };
    return [{ rule: "surah-boundary", name, range,
      trigger: { letters: chars.slice(...range).join(""), description: name.english },
      derivation: `between the two sūrahs: ${TEXT[way]}`,
      citation: { text: "shatibiyyah", lines: beforeBaraa ? [105, 107] : [...new Set([...policy.poemLines, ...ways.includes("basmalah-waqf-waqf") ? [107] : []])] }, waqfDependent: true, confidence: "certain",
      wajh: { selected: way, options: ways } }];
  };
}
