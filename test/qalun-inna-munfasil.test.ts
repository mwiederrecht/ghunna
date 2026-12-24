import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { qalunAnaReading, qalunAnaRules } from "../src/riwayat/qalun/ana.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";

describe("innā before a hamzah", () => {
  it("offers the two munfaṣil lengths without treating innā as anā", () => {
    for (const text of ["إِنَّا أَرْسَلْنَا", "وَإِنَّا إِنْ", "فَإِنَّا أَنْجَيْنَا"]) {
      const target = tokenize(text, { profile: "kfgqpc" }), source = tokenize(text);
      for (const counts of [2, 4]) for (const boundary of [{}, { startFresh: true }, { stopAt: 0 }]) {
        const params = { ...QALUN, maddMunfasil: counts };
        const raw = qalunReading(text, readingInput(target, boundariesFor(target, boundary, "continue")), { alignedSourceWords: source.words });
        const reading = qalunAnaReading(raw, params), stopped = "stopAt" in boundary;
        expect(qalunAnaRules(reading, params), text).toEqual([]);
        const separated = maddRules(reading, params).filter((a) => a.rule === "madd-munfasil");
        if (stopped) expect(separated, text).toEqual([]);
        else expect(separated, text).toContainEqual(expect.objectContaining({ counts, wajh: { selected: String(counts), options: ["2", "4"] } }));
      }
    }
    const text = "أَنَا أَخُوكَ", verse = tokenize(text, { profile: "kfgqpc" });
    const raw = qalunReading(text, readingInput(verse, boundariesFor(verse, {}, "continue")), { alignedSourceWords: tokenize("أَنَا۠ أَخُوكَ").words });
    expect(qalunAnaRules(qalunAnaReading(raw, QALUN), QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", citation: { text: "shatibiyyah", lines: [521] } }));
  });
});
