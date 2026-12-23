import { describe, expect, it } from "vitest";
import { HAFS_SHATIBIYYAH } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { lexicalRules } from "../src/riwayat/common/lexical-readings.js";
import { withYaat, type YaPolicy } from "../src/riwayat/common/yaat.js";

const choose: YaPolicy = (_sound, _reading, params) => ({ rule: "ya-idafah", action: params.mahyaya === "fath" ? "open" : "sukun",
  selected: params.mahyaya ?? "sukun", options: ["fath", "sukun"], description: "the table selects this yāʾ reading", poemLines: [403] });
function read(text: string, choice: "fath" | "sukun", stopAt?: number) {
  const verse = tokenize(text), boundaries = boundariesFor(verse, stopAt === undefined ? {} : { stopAt }, "continue");
  return withYaat(resolveReading(text, readingInput(verse, boundaries)), { ...HAFS_SHATIBIYYAH, mahyaya: choice }, choose);
}

describe("table-driven yāʾ readings", () => {
  it("changes the resolved yāʾ, retaining the source position and choices", () => {
    for (const text of ["إِنِّيَ", "رَبِّيَ", "نَفْسِيَ"]) {
      const open = read(text, "fath"), long = read(text, "sukun");
      expect(open.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "fatha", length: "short" }));
      expect(long.items).toContainEqual(expect.objectContaining({ kind: "vowel", vowel: "kasra", length: "long", carrier: "ya" }));
      expect(lexicalRules(long)).toContainEqual(expect.objectContaining({ rule: "ya-idafah", wajh: { selected: "sukun", options: ["fath", "sukun"] } }));
    }
  });
  it("requires a yāʾ sound and does not keep the open vowel at a stop", () => {
    expect(lexicalRules(read("مِنْ", "fath"))).toEqual([]);
    expect(lexicalRules(read("رَبِّيَ", "fath", 0))).toEqual([]);
    expect(read("رَبِّيَ", "sukun", 0).items).toContainEqual(expect.objectContaining({ kind: "vowel", length: "long", carrier: "ya" }));
  });
});
