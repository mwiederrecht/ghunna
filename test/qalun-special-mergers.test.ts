import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { tokenize } from "../src/tokenizer.js";
import { QALUN } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withSpecialMergers } from "../src/riwayat/common/special-mergers.js";
import { HAFS_MERGER_PAIRS, mergerRules } from "../src/riwayat/common/mergers.js";
import { qalqalah } from "../src/riwayat/common/qalqalah.js";
import { QALUN_SPECIAL_MERGERS } from "../src/riwayat/qalun/mergers.js";

function reading(site: typeof QALUN_SPECIAL_MERGERS[number], text: string, selected: "izhar" | "idgham", stop = false) {
  const whole = `${"مَا ".repeat(site.word)}${text}`, tokens = tokenize(whole);
  const base = resolveReading(whole, readingInput(tokens, boundariesFor(tokens, stop ? { stopAt: site.word } : {}, "continue")));
  return withSpecialMergers({ ...base, verseRef: { surah: site.surah, ayah: site.ayah } }, { ...QALUN, [site.parameter]: selected }, [site]);
}

describe("Qālūn's sourced special mergers", () => {
  it("places the entries on the intended words in Qālūn's own text", () => {
    const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as { sura_no: number; aya_no: number }[];
    const corpus = loadRiwayahCorpus(rows);
    for (const site of QALUN_SPECIAL_MERGERS) {
      const word = tokenize(corpus.get(site.surah, site.ayah)!, { profile: "kfgqpc" }).words[site.word]!;
      expect(word.letters.at(-1)?.base).toBe(site.first);
    }
  });
  it("offers clear and merged readings, changes the sound, and records both origins", () => {
    for (const [site, text] of [[QALUN_SPECIAL_MERGERS[0]!, "يَلْهَثْ ذَّٰلِكَ"], [QALUN_SPECIAL_MERGERS[1]!, "ٱرْكَبْ مَّعَنَا"]] as const) {
      const clear = reading(site, text, "izhar"), merged = reading(site, text, "idgham");
      expect(clear.mergerChoices).toContainEqual(expect.objectContaining({ selected: "izhar", options: ["izhar", "idgham"] }));
      expect(mergerRules(clear, HAFS_MERGER_PAIRS).annotations).toContainEqual(expect.objectContaining({ rule: "izhar-riwayah" }));
      const result = mergerRules(merged, HAFS_MERGER_PAIRS);
      expect(result.annotations).toContainEqual(expect.objectContaining({ rule: "idgham-mutajanisayn", wajh: { selected: "idgham", options: ["izhar", "idgham"] } }));
      expect(result.mergers).toHaveLength(1);
      expect(clear.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: site.second, geminated: false }));
      expect(merged.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: site.second, geminated: true }));
      if (site.parameter === "irkab") expect(qalqalah(clear, mergerRules(clear, HAFS_MERGER_PAIRS).consumed).some((a) => a.rule === "qalqalah-sughra")).toBe(true);
    }
  });
  it("does not apply the choice at another word or across a stop", () => {
    const site = QALUN_SPECIAL_MERGERS[0]!;
    expect(reading(site, "يَلْهَثْ أَوْ", "idgham").mergerChoices).toHaveLength(0);
    expect(reading(site, "يَلْهَثْ ذَّٰلِكَ", "idgham", true).mergerChoices).toHaveLength(0);
    const original = reading(site, "يَلْهَثْ ذَّٰلِكَ", "idgham");
    expect(withSpecialMergers(original, QALUN, [{ ...site, word: site.word - 1 }]).mergerChoices).toEqual(original.mergerChoices);
  });
});
