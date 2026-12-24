import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { farshWordKey, indexFarsh } from "../src/riwayat/common/farsh.js";

describe("everywhere farsh keys", () => {
  it("ignores an initial shaddah that can merely print a preceding merger", () => {
    for (const [plain, merged] of [["مِنْ", "مِّنْ"], ["مَا", "مَّا"], ["يَقُولُ", "يَّقُولُ"]] as const) {
      const key = farshWordKey(tokenize(plain).words[0]!);
      const find = indexFarsh([{ everywhere: key, parameter: "fixed", readings: [{ name: "word", option: "fixed" }], poemLines: [1] }]);
      expect(find({ surah: 2, ayah: 1, word: 1, key: farshWordKey(tokenize(merged).words[0]!) })).toHaveLength(1);
    }
    expect(farshWordKey(tokenize("كَلَّمَ").words[0]!)).not.toBe(farshWordKey(tokenize("كَلَمَ").words[0]!));
  });
});
