import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunAtani } from "../src/riwayat/qalun/atani.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { QALUN } from "../src/riwayah.js";

describe("Qālūn's ātāniya", () => {
  it("opens the yāʾ in connection and offers both stops", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const text = loadRiwayahCorpus(rows).get(27, 37)!, verse = tokenize(text, { profile: "kfgqpc" });
    const positions = readingInput(verse, boundariesFor(verse, {}, "continue"))
      .flatMap((item) => item.kind === "position" && item.position.word === 7 ? [item.position] : []);
    const continued = qalunAtani(positions, false, false, "ithbat")!;
    expect(continued.choice).toEqual(expect.objectContaining({ selected: "fath", options: ["fath"] }));
    expect(continued.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x064a, sourceVowel: "fatha" }));
    const retained = qalunAtani(positions, false, true, "ithbat")!;
    expect(retained.choice).toEqual(expect.objectContaining({ selected: "ithbat", options: ["ithbat", "hadhf"] }));
    expect(retained.items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", vowel: "kasra", stopTail: true }));
    const omitted = qalunAtani(positions, false, true, "hadhf")!;
    expect(omitted.choice).toEqual(expect.objectContaining({ selected: "hadhf", options: ["ithbat", "hadhf"] }));
    expect(omitted.items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "ya-omitted" }));
    expect(omitted.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0646, stopTail: true }));
    expect(qalunAtani(positions.slice(1), false, false, "ithbat")).toBeUndefined();
    expect(qalunAtani(positions.slice(0, -1), true, false, "ithbat")?.choice.selected).toBe("fath");
    for (const ataniStop of ["ithbat", "hadhf"] as const) {
      const reading = qalunReading(text, readingInput(verse, boundariesFor(verse, { stopAt: 7 }, "continue")),
        { verseRef: { surah: 27, ayah: 37 }, riwayah: { ...QALUN, ataniStop } });
      expect(reading.items.some((item) => item.kind === "unresolved" && item.origin.word === 7)).toBe(false);
      expect(reading.lexicalChoices).toContainEqual(expect.objectContaining({ rule: "ya-zaidah", selected: ataniStop, options: ["ithbat", "hadhf"] }));
      expect(reading.farshReadings).toContainEqual(expect.objectContaining({ parameter: "ataniStop", selected: expect.objectContaining({ option: ataniStop }),
        readings: [{ name: "ithbāt al-yāʾ", option: "ithbat" }, { name: "ḥadhf al-yāʾ", option: "hadhf" }] }));
    }
  });
});
