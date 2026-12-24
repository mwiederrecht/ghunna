import { describe, expect, it } from "vitest";
import { hasPrints } from "./ibn-kathir-prints.js";
import { unexplained } from "./ibn-kathir-signs.js";

describe.skipIf(!hasPrints)("the output for al-Bazzī beside the signs of the print", () => {
  const EXPLAINED = {
    "The print has no maddah on this wāw, which Ibn Kathīr reads long before the hamzah (816–817).": ["maddah 17:7:11"],
    "177 with 593: the added length of the sākin yāʾ before the doubled nūn is not printed.": ["maddah 28:27:7", "maddah 41:28:5"],
    "A dot for the ishmām of taʾmannā, not for a hamzah (773).": ["changed hamzah 12:11:5"],
  };
  it("differs only where a source or a slip explains it", async () => {
    const { agreed, left, stale } = await unexplained("bazzi", EXPLAINED);
    expect(left).toEqual([]);
    expect(stale).toEqual([]);
    // Letters compared in each class.
    for (const [name, count] of Object.entries({ maddah: 344_000, vowel: 331_000, "first shaddah": 56_000, sakin: 28_000, link: 9_400, tanwin: 8_800, nun: 7_100, mim: 1_200 }))
      expect(agreed[name], name).toBeGreaterThan(count);
  }, 120_000);
});
