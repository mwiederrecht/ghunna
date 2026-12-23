import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { HAMZA_FAMILY, HEH, QAF, SAD, TEH, YEH, YEH_HAMZA, ZAIN } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_SHARED_FARSH_FAMILIES, shubahAna } from "../src/riwayat/shubah/common-farsh.js";

it("distinguishes the stop and continuation of anā", () => {
  expect(shubahAna(true)).toEqual({ line: 521, finalAlif: "omit" });
  expect(shubahAna(false)).toEqual({ line: 521, finalAlif: "retain" });
  expect(SHUBAH_SHARED_FARSH_FAMILIES.tawrah.shubah).toBe("open alif");
});
const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((p) => !existsSync(p)))("locates representative shared family readings in both texts", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[0]!, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(paths[1]!, "utf8"));
  for (const rows of [s, h]) {
    const verses = new Map(rows.map((v) => [`${"sura_no" in v ? v.sura_no : v.sora}:${v.aya_no}`, v.aya_text]));
    const word = (ref: string, index: number) => tokenizeKfgqpcUthmani(verses.get(ref)!).words[index]!;
    expect(word("2:29", 15).letters.find((l) => l.base === HEH)?.vowel).toBe("damma");
    expect(word("2:74", 6).letters.find((l) => l.base === HEH)?.vowel).toBe("kasra");
    expect(word("29:64", 10).letters.find((l) => l.base === HEH)?.vowel).toBe("kasra");
    expect(word("28:61", 12).letters.find((l) => l.base === HEH)?.vowel).toBe("damma");
    expect(word("2:282", 47).letters.find((l) => l.base === HEH)?.vowel).toBe("damma");
    expect(word("2:54", 12).letters.find((l) => l.base === YEH_HAMZA)?.vowel).toBe("kasra");
    const nabi = word("2:61", 51);
    expect(nabi.letters.find((l) => l.base === YEH)?.shadda).toBe(true);
    expect(nabi.letters.some((l) => HAMZA_FAMILY.has(l.base))).toBe(false);
    expect(word("2:90", 11).letters.find((l) => l.base === ZAIN)?.shadda).toBe(true);
    expect(word("2:124", 2).letters.find((l) => l.base === HEH)?.vowel).toBe("kasra");
    expect(word("2:258", 20).letters.length).toBeGreaterThan(1);
    expect(word("2:267", 14).letters.find((l) => l.base === TEH)?.shadda).toBe(false);
    expect(word("3:3", 9).letters.length).toBeGreaterThan(3);
    expect(word("4:24", 0).letters.find((l) => l.base === SAD)?.vowel).toBe("fatha");
    // The qāf check makes sure the fixture at this verse is a distinct word.
    expect(word("2:11", 1).letters[0]?.base).toBe(QAF);
  }
});
