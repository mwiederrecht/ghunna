import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunBaqarahFarsh } from "../src/riwayat/qalun/baqarah-farsh.js";

describe("Qālūn farsh resolver exceptions", () => {
  it("does not import Ḥafṣ's imālah into an otherwise matching spelling", () => {
    // An adversarial spelling match exercises the profile boundary; the
    // Qālūn corpus itself writes this word with a different yāʾ shape.
    const verse = tokenize("مَجْر۪ىٰهَا");
    const positions = readingInput(verse, boundariesFor(verse, {}, "continue")).flatMap((item) => item.kind === "position" ? [item.position] : []);
    const site = { surah: 11, ayah: 41, word: 0, parameter: "fixed", readings: [{ name: "mujrāhā", option: "fixed" }], poemLines: [756, 757],
      bases: positions.map((p) => p.base), vowels: positions.map((p) => p.vowel), doubled: [] } as const;
    const reading = qalunBaqarahFarsh(site, positions, false, false)!;
    expect(reading.some((item) => item.kind === "vowel" && item.quality === "imala")).toBe(false);
  });
});
