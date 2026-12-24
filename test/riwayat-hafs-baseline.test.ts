import { describe, expect, it } from "vitest";
import { annotateVerse, getVerseText } from "../src/verse.js";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { qalqalah } from "../src/riwayat/common/qalqalah.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { annotateShared } from "../src/riwayat/common/core.js";

/** Points the finished Ḥafṣ engine and the core were checked for against each
 * other, in the eastern spelling the next recitations are printed in. */
const rules = (text: string, opts: Parameters<typeof annotateShared>[1] = {}) => annotateShared(tokenize(text), opts).map(a => a.rule);

describe("the core beside the finished Ḥafṣ engine", () => {
  it("ends hiya and fa-nasiya in a long ī at a stop, also where the yāʾ has no dots", () => {
    for (const text of ["هِىَ", "فَنَسِىَ", "هُوَ"]) expect(rules(text, { mode: "stop" }), text).toContain("madd-tabii");
  });
  it("reads the article of al-aykah where its alif is not written (26:176, 38:13)", () => {
    const words = getVerseText(26, 176)!.split(" "), aykah = words.find(word => word.startsWith("لْ"))!;
    const joined = annotateShared(tokenize(`أَصْحَٰبُ ${aykah}`));
    expect(joined.map(a => a.rule)).toContain("lam-qamariyyah");
    expect(joined.map(a => a.rule)).not.toContain("hamzat-wasl");
    const start = annotateShared(tokenize(aykah), { startFresh: true });
    expect(start.find(a => a.rule === "hamzat-wasl")?.derivation).toContain("fatḥah");
    expect(rules("لَيْكَةَ", { startFresh: true }).some(r => r === "lam-qamariyyah" || r === "hamzat-wasl")).toBe(false);
  });
  it("names the echo of ṣād in connection even where the next verse is not given, and not where its dāl merges", () => {
    expect(rules("كٓهيعٓصٓ")).toContain("qalqalah-sughra");
    const verse = tokenize("كٓهيعٓصٓ ذِكْرُ"), read = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, {}, "continue")));
    for (const [saadDhikr, echoes] of [["izhar", 1], ["idgham", 0]] as const)
      expect(qalqalah(withMergerPartners(read, [], { ...HAFS_SHATIBIYYAH, saadDhikr }), new Set()).filter(a => a.range[1] <= 9), saadDhikr).toHaveLength(echoes);
  });
  it("keeps the finished engine as the public Ḥafṣ", () => {
    expect(annotateVerse(18, 1).annotations.some(a => a.rule === "sakt")).toBe(true);
  });
});
