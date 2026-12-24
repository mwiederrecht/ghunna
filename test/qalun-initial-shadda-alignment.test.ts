import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { alignWord } from "../src/riwayat/common/align-word.js";

describe("initial assimilation signs in alignment", () => {
  it("reconstructs the same lexical first sound whichever text prints the merger", () => {
    for (const [plain, doubled] of [["مَن", "مَّن"], ["مَا", "مَّا"], ["يَقُولُ", "يَّقُولُ"]]) {
      for (const [target, source] of [[plain, doubled], [doubled, plain]]) {
        const verse = tokenize(target!), original = tokenize(source!).words[0]!;
        const positions = readingInput(verse, boundariesFor(verse, {}, "continue")).flatMap((item) => item.kind === "position" ? [item.position] : []);
        const aligned = alignWord(positions, original, { start: false, families: [] });
        expect(aligned.positions, `${target} / ${source}`).toBeDefined();
        expect(aligned.positions?.[0]?.shadda).toBe(false);
      }
    }
    const target = tokenize("كَلَّمَ"), source = tokenize("كَلَمَ").words[0]!;
    const positions = readingInput(target, boundariesFor(target, {}, "continue")).flatMap((item) => item.kind === "position" ? [item.position] : []);
    expect(alignWord(positions, source, { start: false, families: [] }).positions).toBeUndefined();
  });
});
