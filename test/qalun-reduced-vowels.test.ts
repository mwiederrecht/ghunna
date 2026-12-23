import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { qalunReading } from "../src/riwayat/qalun/reading.js";
import { maddRules } from "../src/riwayat/common/madd.js";
import { QALUN_REDUCED_VOWELS } from "../src/riwayat/qalun/reduced-vowels.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
const corpus = loadRiwayahCorpus(rows);
function read(site: typeof QALUN_REDUCED_VOWELS[number], selected: "ikhtilas" | "sukun", stopAt?: number, ref = true) {
  const text = corpus.get(site.surah, site.ayah)!, tokens = tokenize(text, { profile: "kfgqpc" });
  return qalunReading(text, readingInput(tokens, boundariesFor(tokens, stopAt === undefined ? {} : { stopAt }, "continue")),
    { verseRef: { surah: ref ? site.surah : site.surah + 1, ayah: site.ayah }, riwayah: { ...QALUN, [site.parameter]: selected } });
}

describe("Qālūn's shortened vowels", () => {
  it("resolves the five source-attested locations with the two named ways", () => {
    for (const site of QALUN_REDUCED_VOWELS) {
      const shortened = read(site, "ikhtilas"), sakin = read(site, "sukun");
      expect(shortened.vowelChoices).toContainEqual(expect.objectContaining({ selected: "ikhtilas", options: ["ikhtilas", "sukun"], poemLines: site.poemLines }));
      expect(shortened.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: site.vowel, intensity: "ikhtilas", origin: expect.objectContaining({ word: site.word, letter: site.vowelIndex }) }));
      expect(sakin.items).toContainEqual(expect.objectContaining({ kind: "consonant", sakin: true, origin: expect.objectContaining({ word: site.word, letter: site.vowelIndex }) }));
      expect(sakin.items).toContainEqual(expect.objectContaining({ kind: "consonant", geminated: true, origin: expect.objectContaining({ word: site.word, letter: site.vowelIndex + 1 }) }));
      expect(shortened.items.some((item) => item.kind === "unresolved" && item.origin.word === site.word)).toBe(false);
      if (site.parameter === "taaddu") expect(maddRules(shortened, QALUN).some((a) => a.rule === "madd-lazim-kalimi-mukhaffaf" && a.range[0] >= shortened.vowelChoices![0]!.origin.range[0])).toBe(false);
    }
  });
  it("preserves the chosen internal vowel at a stop and a fresh start", () => {
    for (const site of QALUN_REDUCED_VOWELS) {
      expect(read(site, "ikhtilas", site.word).vowelChoices?.[0]?.selected).toBe("ikhtilas");
      expect(read(site, "sukun", site.word - 1).vowelChoices?.[0]?.selected).toBe("sukun");
    }
  });
  it("requires the sourced location", () => {
    const site = QALUN_REDUCED_VOWELS[0]!;
    expect(read(site, "ikhtilas", undefined, false).vowelChoices).toBeUndefined();
  });
});
