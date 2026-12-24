import { describe, expect, it } from "vitest";
import { QALUN } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withMimJam } from "../src/riwayat/common/mim-jam.js";
import { PRONOMINAL_MIM } from "../src/riwayat/common/plural-mim.js";
import { maddRules } from "../src/riwayat/common/madd.js";

function raw(text: string, stop = false) {
  const verse = tokenize(text);
  return resolveReading(text, readingInput(verse, boundariesFor(verse, {}, stop ? "stop" : "continue")));
}
function read(text: string, next: string, selected: "sukun" | "sila", stop = false) {
  return withMimJam({ ...raw(text, stop), following: raw(next) }, { ...QALUN, mimJam: selected }, PRONOMINAL_MIM);
}

describe("pronominal plural mīm", () => {
  it("identifies the three suffix families and applies ṣilah before the next verse", () => {
    for (const text of ["عَلَيْهِمْ", "لَكُمْ", "أَنْتُمْ"]) {
      const reading = read(text, "أَنْفُسِكُمْ", "sila");
      expect(reading.items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0645, mimJam: "sila" }));
      expect(maddRules(reading, QALUN)).toContainEqual(expect.objectContaining({ rule: "madd-munfasil", counts: 2, wajh: { selected: "2", options: ["2", "4"] } }));
      expect(read(text, "أَنْفُسِكُمْ", "sukun").items).toContainEqual(expect.objectContaining({ kind: "consonant", base: 0x0645, mimJam: "sukun" }));
    }
  });
  it("uses a short helping vowel before waṣl and stops with sukūn", () => {
    expect(read("لَكُمْ", "ٱلْحَمْدُ", "sila").items).toContainEqual(expect.objectContaining({ kind: "consonant", mimJam: "junction" }));
    expect(read("لَكُمْ", "أَنْفُسِكُمْ", "sila", true).items).toContainEqual(expect.objectContaining({ kind: "consonant", mimJam: "stop" }));
  });
  it("does not treat lexical mīm in kam as a plural suffix", () => {
    for (const text of ["كَمْ", "هُمَا", "لَكُمَا", "أَنْتُمَا", "يَحْكُمُ", "تَحْكُمُوا۟"])
      expect(read(text, "أَنْفُسِكُمْ", "sila").items.some((item) => item.kind === "consonant" && item.mimJam)).toBe(false);
  });
  it("recognizes known moving suffixes independently of the printed small wāw", () => {
    const signature = (text: string, selected: "sukun" | "sila", stop: boolean) => read(text, "أَنْفُسِكُمْ", selected, stop).items
      .flatMap((item) => item.kind === "omitted" ? [] : ["origin" in item ? { ...item, origin: undefined } : item]);
    for (const [marked, plain] of [["هُمُۥ", "هُمُ"], ["لَكُمُۥ", "لَكُمُ"], ["أَنْتُمُۥ", "أَنْتُمُ"]] as const) {
      for (const selected of ["sukun", "sila"] as const) for (const stop of [false, true])
        expect(signature(marked, selected, stop)).toEqual(signature(plain, selected, stop));
    }
    expect(read("يَحْكُمُۥ", "أَنْفُسِكُمْ", "sila").items.some((item) => item.kind === "consonant" && item.mimJam)).toBe(false);
  });
});
