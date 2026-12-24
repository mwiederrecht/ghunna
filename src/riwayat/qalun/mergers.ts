import { BEH, KHAH, MEEM, TEH, THAL } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import { HAFS_MERGER_PAIRS, type MergerPair } from "../common/mergers.js";

/** Al-Wāfī on Shāṭibiyyah 283: Nāfiʿ merges dhāl into the following tāʾ
 * in the akhadha and ittakhadha verb families, singular and plural. */
export const QALUN_AKHADHTA: FarshEntry<"idgham"> = { everywhere: "akhadha-ta", parameter: "fixed",
  readings: [{ name: "idghām", option: "idgham" }], poemLines: [283] };

export const QALUN_MERGER_PAIRS: readonly MergerPair[] = [
  // 285: Qālūn's jazm in wa-yuʿadhdhib man (2:284) merges, one way only.
  { first: BEH, second: MEEM, rule: "idgham-mutajanisayn", poemLines: [285] }, ...HAFS_MERGER_PAIRS, {
  first: THAL, second: TEH, rule: "idgham-mutajanisayn", poemLines: QALUN_AKHADHTA.poemLines,
  applies: (reading, first, second) => first.word === second.word && second.letter === first.letter + 1 &&
    reading.items.some((item) => item.kind === "consonant" && item.origin.word === first.word &&
      item.origin.letter === first.letter - 1 && item.base === KHAH),
}];
