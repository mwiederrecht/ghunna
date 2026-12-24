import { BEH, MEEM, THAL, THEH } from "../../chars.js";
import type { SpecialMergerSite } from "../common/special-mergers.js";

/** Al-Wāfī on Shāṭibiyyah 284–285. Indexes are Qālūn's own corpus count. */
export const QALUN_SPECIAL_MERGERS: readonly SpecialMergerSite[] = [
  { surah: 7, ayah: 176, word: 19, first: THEH, second: THAL, parameter: "yalhath", readings: [{ name: "iẓhār", option: "izhar" }, { name: "idghām", option: "idgham" }], poemLines: [284, 285] },
  { surah: 11, ayah: 42, word: 13, first: BEH, second: MEEM, parameter: "irkab", readings: [{ name: "iẓhār", option: "izhar" }, { name: "idghām", option: "idgham" }], poemLines: [284] },
];
