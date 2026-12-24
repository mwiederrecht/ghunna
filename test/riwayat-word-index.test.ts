import { describe, expect, it } from "vitest";
import { WordTableIndex } from "../src/riwayat/common/word-index.js";

describe("positional farsh index", () => {
  it("keeps multiple words in one verse and separates another recitation's own verse count", () => {
    const index = new WordTableIndex<{ surah: number; ayah: number; word: number }, number, string>();
    index.add([{ surah: 2, ayah: 3, word: 4, name: "first" }, { surah: 2, ayah: 3, word: 8, name: "second" },
      { surah: 2, ayah: 4, word: 4, name: "next" }], (site, positions, start, stop) =>
      positions.length ? `${site.name}:${positions[0]}:${start}:${stop}` : undefined);
    expect(index.get(2, 3).map((entry) => entry.site.word)).toEqual([4, 8]);
    expect(index.get(2, 3)[1]!.resolve([9], true, false)).toBe("second:9:true:false");
    expect(index.get(2, 4)).toHaveLength(1);
    expect(index.get(3, 3)).toEqual([]);
  });
});
