import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { QALUN_READING_EXCEPTIONS } from "../src/riwayat/qalun/reading-exceptions.js";
import { fixedPositions } from "../src/riwayat/qalun/fixed-readings.js";

describe("Qālūn farsh resolver exceptions", () => {
  it("does not import Ḥafṣ's imālah into an otherwise matching spelling", () => {
    // An adversarial spelling match exercises the profile boundary; the
    // Qālūn corpus itself writes this word with a different yāʾ shape.
    const verse = tokenize("مَجْر۪ىٰهَا");
    const positions = readingInput(verse, boundariesFor(verse, {}, "continue")).flatMap((item) => item.kind === "position" ? [item.position] : []);
    const site = { surah: 11, ayah: 41, word: 0, parameter: "fixed", readings: [{ name: "mujrāhā", option: "fixed" }], poemLines: [756, 757],
      bases: positions.map((p) => p.base), tanwins: positions.map(p => p.tanwin), vowels: positions.map((p) => p.vowel), doubled: [] } as const;
    const reading = fixedPositions(site, positions, false)!;
    const sounds = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue")).map(item =>
      item.kind === "position" ? { ...item, position: reading[item.position.letter]! } : item), QALUN_READING_EXCEPTIONS);
    expect(sounds.items.some(item => item.kind === "vowel" && item.quality === "imala")).toBe(false);
  });
});
