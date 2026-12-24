import { describe, expect, it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { boundariesFor } from "../src/riwayat/common/boundaries.js";
import { readingInput } from "../src/riwayat/common/reading-input.js";
import { resolveReading } from "../src/riwayat/common/resolve-reading.js";
import { withGreatMergers, greatMergerRules } from "../src/riwayat/common/great-merger.js";
import { withMergerPartners } from "../src/riwayat/common/merger-reading.js";
import { withHaKinayah } from "../src/riwayat/common/ha-kinayah.js";
import { isPronominalHa } from "../src/riwayat/common/pronominal-ha.js";
import { spanSources } from "../src/riwayat/common/word-spans.js";
import type { Reading } from "../src/riwayat/common/phonology.js";

function read(text: string, stopAt?: number) {
  const verse = tokenize(text);
  return resolveReading(text, readingInput(verse, boundariesFor(verse, stopAt === undefined ? {} : { stopAt }, "continue")));
}
const merge = (r: Reading) => withMergerPartners(withGreatMergers(r, ({first,second}) =>
  first.base === second.base ? "idgham-mithlayn" : undefined), []);

describe("Shared reading contract", () => {
  it("carries both consonants and the omitted vowel of a great merger (116–121)", () => {
    for (const text of ["يَعْلَمُ مَا", "طُبِعَ عَلَىٰ", "مَنَاسِكَكُمْ", "سَلَكَكُمْ"]) {
      const r = merge(read(text));
      const [pair] = r.mergers!;
      expect(pair, text).toBeDefined();
      expect(greatMergerRules(r), text).toHaveLength(1);
      expect(r.items).toContainEqual(expect.objectContaining({kind: "consonant", mergedInto: pair!.second}));
      expect(r.items).toContainEqual(expect.objectContaining({kind: "omitted", reason: "idgham-kabir-vowel", origin: pair!.first}));
      expect(r.items).toContainEqual(expect.objectContaining({kind: "consonant", geminated: true, mergedFrom: [pair!.first]}));
    }
    for (const r of [read("يَعْلَمُ مَا",0), {...read("يَعْلَمُ مَا"),saktAfterWord:new Set([0])},
      read("وَاسِعٌ عَلِيمٌ"),read("تَمَّ مِيقَاتُ")]) expect(greatMergerRules(merge(r))).toEqual([]);
  });
  it("keeps cross-verse ranges local and gives the next verse the receiving sound", () => {
    const r = merge({...read("يَعْلَمُ"),following:read("مَا")});
    expect(greatMergerRules(r)[0]?.range[1]).toBe([...r.text].length);
    expect(merge({...read("مَا"), preceding:r}).items).toContainEqual(expect.objectContaining({kind:"consonant",
      geminated:true, mergedFrom:[expect.objectContaining({source:"preceding"})]}));
  });
  it("makes the preceding sākin exception a reader choice (158–159)", () => {
    const links = (r: Reading, linkAfterSakin: boolean) => withHaKinayah(r, {isKinayah:isPronominalHa, linkAfterSakin})
      .items.some(i => i.kind === "vowel" && i.cause === "sila-ha");
    for (const text of ["فِيهِ رَيْبٌ","عَنْهُ مَالُهُ","عَلَيْهِ كِتَابٌ"]) {
      expect(links(read(text),true)).toBe(true);
      expect(links(read(text),false)).toBe(false);
      expect(links(read(text,0),true)).toBe(false);
    }
    expect(links(read("فِيهِ ٱلْكِتَابُ"),true)).toBe(false);
  });
  it("projects a split or joined word by explicit pairs only, retaining local ranges", () => {
    const group = (t: string) => tokenize(t).words.map((word,index) => ({ayah: 1,index,word}));
    const split = group("مَا لَكَ"), joined = group("مَالَكَ");
    const pairs = [[0,0,0,0],[0,1,0,1],[1,0,0,2],[1,1,0,3]] as const;
    const projected = spanSources(1,[],[{target:split, source:joined, letterPairs:pairs}])!;
    expect(projected[1]?.letters[0]?.start).toBe(4);
    expect(projected[1]?.letters[0]?.vowel).toBe("fatha");
    const reverse = pairs.map(([a,b,c,d]) => [c,d,a,b] as const);
    expect(spanSources(1,[],[{target:joined,source:split,letterPairs:reverse}])![0]?.letters).toEqual(joined[0]!.word.letters);
    expect(spanSources(1,[],[{target:joined,source:split}])).toEqual([]);
  });
});

describe("Unwritten substitute alif, Ghayth on al-Baqarah 22", () => {
  it("keeps hamzah moving at a stop on fatḥ-tanwīn, even after an alif", () => {
    for (const text of ["بِنَآءً","مَآءً","دُعَآءً","نِدَآءً"]) {
      const r = read(text,0);
      expect(r.items).toContainEqual(expect.objectContaining({kind:"hamzah",vowel:"fatha",stopTail:false}));
      expect(r.items).toContainEqual(expect.objectContaining({kind:"vowel",cause:"iwad",length:"long"}));
    }
    expect(read("ٱلسَّمَآءِ",0).items.some(i=>i.kind==="vowel"&&i.cause==="iwad")).toBe(false);
  });
});
