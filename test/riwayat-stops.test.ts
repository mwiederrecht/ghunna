import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withFeminineOpenTaStop } from "../src/riwayat/common/open-ta.js";
import { stopRules } from "../src/riwayat/common/stops.js";
import { hafsSalasilStop } from "../src/riwayat/common/salasil-stop.js";

describe("shared stop treatments", () => {
  it("preserves both transmitted Ḥafṣ stops on salāsilā", () => {
    const text = "سَلَٰسِلَا۟", verse = tokenize(text);
    for (const selected of ["qasr", "madd"] as const) {
      const params = { ...HAFS_SHATIBIYYAH, salsilaStop: selected };
      const stopped = hafsSalasilStop(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "stop"))), params);
      expect(stopped.farshReadings?.[0]).toEqual(expect.objectContaining({ selected: { name: selected, option: selected },
        readings: [{ name: "qasr", option: "qasr" }, { name: "madd", option: "madd" }], poemLines: [1093, 1094, 1095] }));
      expect(stopped.items.some((item) => item.kind === "vowel" && item.length === "long" && item.origin.letter === 5)).toBe(selected === "madd");
      const connected = hafsSalasilStop(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, "continue"))), params);
      expect(connected.farshReadings).toBeUndefined();
    }
    const near = tokenize("سَلَاسِلَ");
    expect(hafsSalasilStop(resolveReading(near.text, readingInput(near, boundariesFor(near, {}, "stop"))), HAFS_SHATIBIYYAH).farshReadings).toBeUndefined();
  });
  it("retains rawm and ishmām options on ḍammah endings", () => {
    for (const text of ["نَعْبُدُ", "نَسْتَعِينُ", "حَكِيمٌ"]) {
      const result = annotateShared(tokenize(text), { mode: "stop" });
      expect(result.some((a) => a.rule === "rawm")).toBe(true);
      expect(result.some((a) => a.rule === "ishmam")).toBe(true);
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    }
    const kasra = annotateShared(tokenize("حَكِيمٍ"), { mode: "stop" });
    expect(kasra.some((a) => a.rule === "rawm")).toBe(true);
    expect(kasra.some((a) => a.rule === "ishmam")).toBe(false);
    expect(annotateShared(tokenize("نَصَرَ"), { mode: "stop" }).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
  });
  it("pronounces tāʾ marbūṭah as hāʾ at a stop", () => {
    for (const text of ["رَحْمَةً", "جَنَّةٌ", "نِعْمَةِ"]) {
      expect(annotateShared(tokenize(text), { mode: "stop" }).some((a) => a.rule === "waqf-ta-marbuta")).toBe(true);
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "waqf-ta-marbuta")).toBe(false);
    }
  });
  it("identifies the sourced open-tāʾ feminine words without misclassifying a verb", () => {
    for (const text of ["رَحْمَتَ", "نِعْمَتَ", "بَقِيَّتُ", "ٱمْرَأَتُ", "لَّعْنَتَ", "كَلِمَتُ", "سُنَّتَ", "قُرَّتُ", "فِطْرَتَ", "شَجَرَتَ", "جَنَّتُ", "ٱبْنَتَ", "مَعْصِيَتِ"]) {
      expect(annotateShared(tokenize(text), { mode: "stop" })).toContainEqual(expect.objectContaining({ rule: "waqf-ta-maftuha",
        citation: { text: "shatibiyyah", lines: [376, 378] } }));
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false);
    }
    expect(annotateShared(tokenize("أَنْعَمْتَ"), { mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false);
    expect(annotateShared(tokenize("ٱلْعَنَتَ"), { mode: "stop" }).some((a) => a.rule === "waqf-ta-maftuha")).toBe(false);
  });
  it("allows a recitation table to turn those open feminine endings into hāʾ at a stop", () => {
    const params = { ...HAFS_SHATIBIYYAH, feminineOpenTaStop: "ha" as const };
    for (const text of ["رَحْمَتِ", "نِعْمَتِ", "بَقِيَّتِ"]) {
      const verse = tokenize(text);
      const reading = (mode: "stop" | "continue") => withFeminineOpenTaStop(resolveReading(text, readingInput(verse, boundariesFor(verse, {}, mode))), params);
      expect(reading("stop").items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sourceBase: 0x062a, feminineOpenTaStop: "ha" }));
      expect(reading("continue").items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x062a }));
      expect(stopRules(reading("stop")).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    }
    const verse = tokenize("أَنْعَمْتَ");
    const near = withFeminineOpenTaStop(resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "stop"))), params);
    expect(near.items.some((item) => item.kind === "consonant" && item.feminineOpenTaStop === "ha")).toBe(false);
  });
  it("retains the same stop options on a final hamzah", () => {
    for (const text of ["شَآءُ", "بَرِيٓءٌ", "ٱلسَّمَآءِ"]) {
      const result = annotateShared(tokenize(text), { mode: "stop" });
      expect(result.some((a) => a.rule === "rawm")).toBe(true);
    }
    expect(annotateShared(tokenize("شَآءَ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(false);
  });
  it("permits stop vowels on hāʾ where the restricted approach permits them", () => {
    for (const text of ["أَنَّهُ", "مِنْهُ", "وَجْهُ"]) {
      const result = annotateShared(tokenize(text), { mode: "stop" });
      expect(result.some((a) => a.rule === "rawm")).toBe(true);
      expect(result.some((a) => a.rule === "ishmam")).toBe(true);
      expect(annotateShared(tokenize(text)).some((a) => a.rule === "rawm" || a.rule === "ishmam")).toBe(false);
    }
    // Abū Shāma on 158: the hāʾ of hādhihi was treated like the pronoun.
    expect(annotateShared(tokenize("هَٰذِهِ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(false);
    for (const text of ["فَٰكِهٌ", "وُجُوهٌ", "وَجِيهٌ"])
      expect(annotateShared(tokenize(text), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(true);
    expect(annotateShared(tokenize("فِيهِ"), { mode: "stop" }).some((a) => a.rule === "rawm")).toBe(false);
  });
  it("preserves a partial vowel on the selected rawm reading", () => {
    const rawm = { ...HAFS_SHATIBIYYAH, stopVowel: "rawm" as const };
    const flowing = annotateShared(tokenize("بِرُّ"), { mode: "stop", riwayah: rawm });
    expect(flowing.some((a) => a.rule === "ra-tafkhim")).toBe(true);
    expect(annotateShared(tokenize("يَقُولُ"), { mode: "stop", riwayah: rawm }).some((a) => a.rule === "madd-arid-lissukun")).toBe(false);
    expect(annotateShared(tokenize("قَالَ"), { mode: "stop", riwayah: rawm }).some((a) => a.rule === "madd-arid-lissukun")).toBe(true);
    expect(annotateShared(tokenize("بَيْتٍ"), { mode: "stop", riwayah: rawm }).some((a) => a.rule === "madd-lin")).toBe(false);
  });
});
