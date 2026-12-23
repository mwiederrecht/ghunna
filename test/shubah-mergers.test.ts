import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { decideShubahMerger, shubahAkhadhMerger, shubahMerger, shubahSmallMerger, shubahUniversalMerger } from "../src/riwayat/shubah/mergers.js";
import { DAL, HEH, JEEM, LAM, REH, SEEN, TEH, THAL, THEH, ZAH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";

describe("Shuʿbah cited merger decisions", () => {
  it("separates the two transmitters at the openings and in akhadhtum", () => {
    expect(shubahMerger("yasin-wal-quran")).toEqual({ line: 281, readings: ["merge"] });
    expect(shubahMerger("nun-wal-qalam")).toEqual({ line: 281, readings: ["merge"] });
    expect(shubahMerger("akhadhtu")).toEqual({ line: 283, readings: ["merge"] });
  });
  it("preserves cases of clear pronunciation and shared mergers", () => {
    expect(shubahMerger("labithtu")).toEqual({ line: 282, readings: ["clear"] });
    expect(shubahMerger("irkab-maana")).toEqual({ line: 284, readings: ["merge"] });
    expect(shubahMerger("maliyah-halak")).toEqual({ line: 276, readings: ["merge", "clear-with-sakt"] });
    expect(decideShubahMerger("maliyah-halak", { stopAfterFirst: false })).toEqual({ line: 276, readings: ["merge", "clear-with-sakt"] });
    expect(decideShubahMerger("maliyah-halak", { stopAfterFirst: true })).toBeUndefined();
  });
  it("keeps the explicitly named non-mergers clear", () => {
    expect(decideShubahMerger("bayyata-taifatun", { stopAfterFirst: false })).toEqual({ line: 602, readings: ["clear"], hafs: "clear" });
    expect(decideShubahMerger("bayyata-taifatun", { stopAfterFirst: true })).toBeUndefined();
    expect(shubahMerger("jazm-ba-before-fa")).toEqual({ line: 277, readings: ["clear"] });
    expect(shubahMerger("nakhsif-bihim")).toEqual({ line: 278, readings: ["clear"] });
    expect(shubahMerger("udhtu")).toEqual({ line: 279, readings: ["clear"] });
    expect(shubahMerger("jazm-ra-before-lam")).toEqual({ line: 280, readings: ["clear"] });
    for (const name of ["saffat-saffan", "zajirat-zajran", "taliyat-dhikran", "dhariyat-dharwan"] as const) {
      expect(decideShubahMerger(name, { stopAfterFirst: false })).toEqual({ line: 993, readings: ["clear"], hafs: "clear" });
      expect(decideShubahMerger(name, { stopAfterFirst: true })).toBeUndefined();
    }
    for (const name of ["mulqiyat-dhikran", "mughirat-subhan"] as const) {
      expect(decideShubahMerger(name, { stopAfterFirst: false })).toEqual({ line: 994, readings: ["clear"], hafs: "clear" });
    }
  });
  it("handles shared small mergers only in the cited lexical families", () => {
    const context = { firstIsSakin: true, stopAfterFirst: false };
    expect(THAL).toBe(0x0630);
    expect(shubahUniversalMerger({ ...context, family: "idh", first: THAL, second: ZAH })).toEqual({ line: 274, readings: ["merge"] });
    expect(shubahUniversalMerger({ ...context, family: "qad", first: DAL, second: TEH })).toEqual({ line: 274, readings: ["merge"] });
    expect(shubahUniversalMerger({ ...context, family: "dal-ta", first: DAL, second: TEH })).toEqual({ line: 274, readings: ["merge"] });
    expect(shubahUniversalMerger({ ...context, family: "dal-ta", first: DAL, second: JEEM })).toBeUndefined();
    expect(shubahUniversalMerger({ ...context, family: "qul-bal-hal", first: LAM, second: REH })).toEqual({ line: 275, readings: ["merge"] });
    expect(shubahUniversalMerger({ ...context, family: "idh", first: THAL, second: REH })).toBeUndefined();
    expect(shubahUniversalMerger({ ...context, stopAfterFirst: true, family: "qad", first: DAL, second: TEH })).toBeUndefined();
  });
  it("excludes long vowels from identical-letter merger and retains the sakt alternative", () => {
    const context = { firstIsSakin: true, stopAfterFirst: false, family: "identical" as const, first: LAM, second: LAM };
    expect(shubahUniversalMerger(context)).toEqual({ line: 276, readings: ["merge"] });
    expect(shubahUniversalMerger({ ...context, firstIsMadd: true })).toBeUndefined();
    expect(shubahUniversalMerger({ ...context, first: HEH, second: HEH, firstIsHaSakt: true })).toEqual({ line: 276, readings: ["merge", "clear-with-sakt"] });
    expect(shubahUniversalMerger({ ...context, firstIsSakin: false })).toBeUndefined();
  });
  it("distinguishes Shuʿbah’s clear cases from the shared mergers in the four chapters", () => {
    const base = { firstIsSakin: true, stopAfterFirst: false };
    expect(shubahSmallMerger({ ...base, family: "idh", first: THAL, second: JEEM })).toEqual({ line: 260, readings: ["clear"] });
    expect(shubahSmallMerger({ ...base, family: "qad", first: DAL, second: SEEN })).toEqual({ line: 263, readings: ["clear"] });
    expect(shubahSmallMerger({ ...base, family: "feminine-ta", first: TEH, second: THEH })).toEqual({ line: 267, readings: ["clear"] });
    expect(shubahSmallMerger({ ...base, family: "bal-hal", first: LAM, second: TEH })).toEqual({ line: 273, readings: ["clear"] });
    expect(shubahSmallMerger({ ...base, family: "qad", first: DAL, second: TEH })).toEqual({ line: 274, readings: ["merge"] });
    expect(shubahSmallMerger({ ...base, family: "qul-bal-hal", first: LAM, second: SEEN })).toBeUndefined();
    expect(shubahSmallMerger({ ...base, family: "bal-hal", first: LAM, second: TEH, stopAfterFirst: true })).toBeUndefined();
  });
  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/shouba/ShoubaData08.json"))("locates the line 602 bayyata–ṭāʾifah meeting in both witnesses", () => {
    for (const [path, field] of [["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "sura_no"], ["vendor/riwayat/kfgqpc/hafs/hafsData_v18.json", "sora"]] as const) {
      const rows: Array<Record<string, any>> = JSON.parse(readFileSync(path, "utf8"));
      const verse = rows.find((v) => v[field] === 4 && v.aya_no === 81)!;
      const words = tokenizeKfgqpcUthmani(verse.aya_text).words;
      expect(words[6]!.letters.at(-1)?.base).toBe(TEH);
      expect(words[7]!.letters[0]?.base).toBe(0x0637);
      expect(decideShubahMerger("bayyata-taifatun", { stopAfterFirst: false })?.readings).toEqual(["clear"]);
    }
  });
  it("recognizes the akhadhtu family without merging a moving dhāl", () => {
    const merged = tokenizeKfgqpcUthmani("أَخَذتُّم").words[0]!;
    expect(shubahAkhadhMerger(merged)).toEqual({ line: 283, thalIndex: 2, readings: ["merge"], hafs: "clear" });
    expect(shubahAkhadhMerger(tokenizeKfgqpcUthmani("أَخَذَتۡ").words[0]!)).toBeUndefined();
  });
});
