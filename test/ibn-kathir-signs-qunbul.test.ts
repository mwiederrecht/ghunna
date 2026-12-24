import { describe, expect, it } from "vitest";
import { hasPrints } from "./ibn-kathir-prints.js";
import { unexplained } from "./ibn-kathir-signs.js";

describe.skipIf(!hasPrints)("the output for Qunbul beside the signs of the print", () => {
  const EXPLAINED = {
    "The print has no maddah on this wāw, which Ibn Kathīr reads long before the hamzah (816–817).": ["maddah 17:7:11"],
    "177 with 593: printed at alladhaynni, not at hātaynni.": ["maddah 28:27:7"],
    "A dot for the ishmām of taʾmannā, not for a hamzah (773).": ["changed hamzah 12:11:5"],
    "Print slips, see print-slips.ts.": ["vowel 4:135:13", "changed hamzah 20:70:1"],
    "191: a small wāw stands for the first hamzah, the dot is on the second.": ["changed hamzah 7:122:2"],
    "794: a small yāʾ in place of the tanwīn. It is read at a stop only.": ["13:8:14", "13:12:34", "13:34:38", "13:35:13", "13:38:19", "16:96:6"].flatMap((at) => [`vowel ${at}`, `link ${at}`])
      .concat(["13:34:38", "13:35:13", "13:38:19", "16:96:6"].map((at) => `tanwin ${at}`)),
  };
  it("differs only where a source or a slip explains it", async () => {
    const { agreed, left, stale } = await unexplained("qunbul", EXPLAINED);
    expect(left).toEqual([]);
    expect(stale).toEqual([]);
    // Letters compared in each class.
    for (const [name, count] of Object.entries({ maddah: 344_000, vowel: 331_000, "first shaddah": 56_000, sakin: 28_000, link: 9_400, tanwin: 8_800, nun: 7_100, mim: 1_200 }))
      expect(agreed[name], name).toBeGreaterThan(count);
  }, 120_000);
});
