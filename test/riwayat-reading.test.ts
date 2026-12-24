import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { annotateShared } from "../src/riwayat/common/core.js";
import { annotate } from "../src/engine.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { HAFS_MERGER_PAIRS } from "../src/riwayat/common/mergers.js";
import { QALUN } from "../src/riwayah.js";

function read(text: string, mode: "continue" | "stop" = "continue", opts: { stopAt?: number; startFresh?: boolean } = {}) {
  const verse = tokenize(text);
  return resolveReading(text, readingInput(verse, boundariesFor(verse, opts, mode)));
}

describe("reading resolver", () => {
  it("resolves short and long vowels and seated hamzah with codepoint origins", () => {
    const items = read("قَالَ أُوتُوا۟").items;
    expect(items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "long", origin: expect.objectContaining({ range: [2, 3] }) }));
    expect(items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "realized", vowel: "damma" }));
    expect(items).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "silent-always" }));
  });
  it("makes a stop remove final tanwīn and derives ʿiwaḍ on its alif seat", () => {
    const joined = read("عَلِيمًا").items, stopped = read("عَلِيمًا", "stop").items;
    expect(joined.some((x) => x.kind === "tanwin" && x.vowel === "fath")).toBe(true);
    expect(stopped.some((x) => x.kind === "tanwin")).toBe(false);
    expect(stopped.some((x) => x.kind === "vowel" && x.vowel === "fatha" && x.length === "long")).toBe(true);
    expect(read("رَحْمَةً", "stop").items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647 }));
    expect(read("خَيْرًا", "stop").items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0631, sakin: false }));
    expect(read("خَيْرًا", "stop").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "short", origin: expect.objectContaining({ letter: 2 }) }));
  });
  it("retains the long yāʾ after dropping a final fatḥah at a stop", () => {
    for (const text of ["رَبِّيَ", "إِنِّيَ", "نَفْسِيَ"])
      expect(read(text, "stop").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "long", carrier: "ya" }));
    expect(read("رَبِّيَ").items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "short" }));
  });
  it("resolves connecting hamzah at an utterance start and omits it in connection", () => {
    expect(read("ٱهْدِنَا", "continue", { startFresh: true }).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "kasra" }));
    expect(read("ٱلْحَمْدُ").items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "omitted" }));
    expect(read("بِسْمِ ٱللَّهِ", "continue", { stopAt: 0 }).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "fatha" }));
  });
  it("distinguishes sourced original and temporary ḍammah at a fresh start", () => {
    for (const text of ["ٱنظُرْ", "ٱخْرُجْ", "ٱعْبُدُوا۟", "ٱضْطُرَّ", "ٱقْتُلُوا۟", "ٱدْخُلُوا۟", "ٱسْجُدُوا۟", "ٱذْكُرُوا۟", "ٱجْتُثَّتْ", "ٱؤْتُمِنَ", "ٱسْتُجِيبَ", "ٱنشُزُوا۟", "ٱكْفُرْ", "ٱغْدُوا۟", "ٱتُّبِعُوا۟"])
      expect(read(text, "continue", { startFresh: true }).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "damma" }));
    for (const text of ["ٱمْشُوا۟", "ٱقْضُوا۟", "ٱتَّقُوا۟", "ٱئْتُوا۟"])
      expect(read(text, "continue", { startFresh: true }).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "kasra" }));
    // 495–496. The third letter's original ḍammah governs the start.
    for (const verb of ["ٱفْعُلْ", "ٱعْبُدُوا۟", "ٱكْتُبْ", "ٱرْزُقْ"])
      expect(read(verb, "continue", { startFresh: true }).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "damma" }));
  });
  it("replaces a sākin second hamzah with the matching long vowel only at a fresh start", () => {
    for (const [text, vowel] of [["ٱئْتُوا۟", "kasra"], ["ٱؤْتُمِنَ", "damma"]] as const) {
      const start = read(text, "continue", { startFresh: true }).items;
      expect(start).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "replaced" }));
      expect(start).toContainEqual(expect.objectContaining({ kind: "vowel", vowel, length: "long" }));
      expect(read(text).items.some((item) => item.kind === "hamzah" && item.state === "replaced")).toBe(false);
    }
  });
  it("marks the helping vowel of tanwīn before connecting hamzah only in connection", () => {
    const text = "عَلِيمٌ ٱلْحَكِيمُ";
    expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "tanwin", vowel: "damm", linkingVowel: "kasra" }));
    expect(read(text, "continue", { stopAt: 0 }).items.some((x) => x.kind === "tanwin" && x.linkingVowel !== undefined)).toBe(false);
  });
  it("parameterizes tanwīn before a ḍammah-starting waṣl word", () => {
    const text = "عَلِيمٌ ٱدْعُوا۟", verse = tokenize(text), input = readingInput(verse, boundariesFor(verse, {}, "continue"));
    expect(resolveReading(text, input).items).toContainEqual(expect.objectContaining({ kind: "tanwin", linkingVowel: "kasra" }));
    expect(resolveReading(text, input, undefined, QALUN).items).toContainEqual(expect.objectContaining({ kind: "tanwin", linkingVowel: "damma" }));
  });
  // Al-Wāfī on Shāṭibiyyah 158–159 states that ṣilah is dropped at a stop.
  it("drops pronominal-hāʾ ṣilah and stops on the hāʾ itself", () => {
    for (const text of ["إِنَّهُۥ", "بِهِۦ", "لَهُۥ"]) {
      expect(read(text).items.some((x) => x.kind === "vowel" && x.length === "long")).toBe(true);
      const stopped = read(text, "stop").items;
      expect(stopped).toContainEqual(expect.objectContaining({ kind: "omitted", reason: "sila-at-stop" }));
      expect(stopped).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0647, sakin: true, stopTail: true }));
    }
  });
  it("expands the names of opening letters rather than reading their written bases", () => {
    const items = read("الٓمٓ").items;
    expect(items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0641, origin: expect.objectContaining({ letter: 0 }) }));
    expect(items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "long", origin: expect.objectContaining({ letter: 1 }) }));
    expect(items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "long", origin: expect.objectContaining({ letter: 2 }) }));
  });
  it("resolves the lexical softened hamzah without consulting its printed hint", () => {
    for (const text of ["ءَا۬عْجَمِىٌّ", "ءَاعْجَمِىٌّ"])
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "hamzah", state: "softened", vowel: "fatha" }));
  });
  it("resolves the transmitted inclined vowel without consulting its printed hint", () => {
    for (const text of ["مَجْر۪ىٰهَا", "مَجْرىٰهَا"])
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "vowel", quality: "imala", length: "short" }));
  });
  it("derives Ḥafṣ's lexical sīn in yabsuṭu and basṭatan without the outcome mark", () => {
    for (const text of ["يَبْصُۜطُ", "يَبْصُطُ", "بَصْۜطَةً"]) {
      expect(read(text).items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0633, sourceBase: 0x0635 }));
    }
    expect(read("بَصِيرٌ").items.some((x) => x.kind === "consonant" && x.base === 0x0633 && x.sourceBase === 0x0635)).toBe(false);
  });
  it("runs the available shared pass from the resolved reading", () => {
    for (const text of ["صَ", "ضُ", "قِ"]) {
      const expected = annotate(text).filter((a) => a.rule === "tafkhim-istila");
      expect(annotateShared(tokenize(text)).filter((a) => a.rule === "tafkhim-istila")).toEqual(expected);
      expect(annotateShared(tokenize(text), { mode: "stop" }).filter((a) => a.rule === "tafkhim-istila")).toEqual(expected);
    }
    expect(annotateShared(tokenize("دَ"))).toEqual([]);
  });
  it("keeps both source origins for mergers, and removes the relation at a stop", () => {
    const joined = withMergerPartners(read("مِنْ رَبِّهِمْ"), HAFS_MERGER_PAIRS);
    expect(joined.mergers).toContainEqual(expect.objectContaining({ rule: "idgham-bila-ghunnah",
      first: expect.objectContaining({ word: 0 }), second: expect.objectContaining({ word: 1 }) }));
    const stopped = withMergerPartners(read("مِنْ رَبِّهِمْ", "continue", { stopAt: 0 }), HAFS_MERGER_PAIRS);
    expect(stopped.mergers).toEqual([]);
    expect(withMergerPartners(read("ٱلرَّحْمَٰنِ"), HAFS_MERGER_PAIRS).mergers).toContainEqual(expect.objectContaining({ rule: "lam-shamsiyyah" }));
    expect(withMergerPartners(read("الٓمٓ"), HAFS_MERGER_PAIRS).mergers).toContainEqual(expect.objectContaining({ rule: "idgham-mithlayn" }));
  });
});
