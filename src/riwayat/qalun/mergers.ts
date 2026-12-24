import { BEH, KHAH, MEEM, TEH, THAL, THEH } from "../../chars.js";
import { clearInDispute } from "../common/disputed-mergers.js";
import type { FarshEntry } from "../common/farsh.js";
import { HAFS_MERGER_PAIRS, type MergerPair } from "../common/mergers.js";
import type { SpecialMergerSite } from "../common/special-mergers.js";

/* Mergers and clear readings of still letters (259–285). */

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

export const qalunClearConsonants = clearInDispute("Nāfiʿ", "Qālūn");

/** Al-Wāfī on Shāṭibiyyah 284–285. Indexes are Qālūn's own corpus count. */
export const QALUN_SPECIAL_MERGERS: readonly SpecialMergerSite[] = [
  { surah: 7, ayah: 176, word: 19, first: THEH, second: THAL, parameter: "yalhath", readings: [{ name: "iẓhār", option: "izhar" }, { name: "idghām", option: "idgham" }], poemLines: [284, 285] },
  { surah: 11, ayah: 42, word: 13, first: BEH, second: MEEM, parameter: "irkab", readings: [{ name: "iẓhār", option: "izhar" }, { name: "idghām", option: "idgham" }], poemLines: [284] },
];
