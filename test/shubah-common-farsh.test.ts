import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { AIN, BEH, DAGGER_ALIF, DAD, HAH, HAMZA_FAMILY, HEH, KAF, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, TEH, THAL, YEH, YEH_HAMZA, ZAIN } from "../src/chars.js";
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
    expect(word("3:160", 11).letters.find((l) => l.base === REH)?.vowel).toBe("damma");
    expect(word("6:109", 15).letters.find((l) => l.base === REH)?.vowel).toBe("damma");
    for (const [ref, index] of [["6:122", 2], ["49:12", 23], ["25:49", 3], ["36:33", 3], ["2:173", 3]] as const) {
      expect(word(ref, index).letters.find((l) => l.base === YEH)?.sukun).toBe(true);
    }
    expect(word("39:30", 1).letters.find((l) => l.base === YEH)?.shadda).toBe(true);
    expect(word("3:146", 0).letters.find((l) => l.base === YEH)?.shadda).toBe(true);
    expect(word("4:87", 13).letters.find((l) => l.base === SAD)?.sukun).toBe(true);
    expect(word("4:90", 29).letters.some((l) => l.base === DAGGER_ALIF)).toBe(false);
    expect(word("35:33", 2).letters.find((l) => l.base === YEH)?.vowel).toBe("fatha");
    expect(word("17:62", 1).letters.filter((l) => HAMZA_FAMILY.has(l.base))).toHaveLength(2);
    expect(word("39:2", 7).letters.find((l) => l.base === LAM)?.vowel).toBe("kasra");
    expect(word("18:77", 21).letters.find((l) => l.base === TEH)?.shadda).toBe(true);
    const nabi = word("2:61", 51);
    expect(nabi.letters.find((l) => l.base === YEH)?.shadda).toBe(true);
    expect(nabi.letters.some((l) => HAMZA_FAMILY.has(l.base))).toBe(false);
    expect(word("2:90", 11).letters.find((l) => l.base === ZAIN)?.shadda).toBe(true);
    for (const [ref, index] of [["22:23", 18], ["35:33", 9]] as const) {
      const lastHamza = word(ref, index).letters.filter((l) => HAMZA_FAMILY.has(l.base)).at(-1);
      expect(lastHamza?.tanwin).toBe("fath");
    }

    expect(word("18:18", 21).letters.find((l) => l.base === AIN)?.sukun).toBe(true);
    expect(word("3:176", 1).letters.find((l) => l.base === ZAIN)?.vowel).toBe("damma");
    expect(word("6:141", 10).letters.find((l) => l.base === KAF)?.vowel).toBe("damma");
    expect(word("14:25", 1).letters.find((l) => l.base === KAF)?.vowel).toBe("damma");
    expect(word("16:78", 4).letters.find((l) => l.base === MEEM)?.vowel).toBe("fatha");
    for (const [ref, index] of [["22:19", 0], ["28:27", 7], ["4:16", 0], ["41:29", 5], ["28:32", 14]] as const) {
      expect(word(ref, index).letters.find((l) => l.base === NOON)?.shadda).toBe(false);
    }
    expect(word("6:61", 13).letters.find((l) => l.base === SEEN)?.vowel).toBe("damma");
    expect(word("29:69", 4).letters.find((l) => l.base === BEH)?.vowel).toBe("damma");
    expect(word("5:42", 3).letters.find((l) => l.base === HAH)?.sukun).toBe(true);
    expect(word("9:61", 6).letters.find((l) => l.base === THAL)?.vowel).toBe("damma");
    expect(word("2:211", 0).letters.some((l) => HAMZA_FAMILY.has(l.base))).toBe(false);
    expect(word("4:32", 17).letters.some((l) => HAMZA_FAMILY.has(l.base))).toBe(true);
    expect(word("21:23", 1).letters.some((l) => HAMZA_FAMILY.has(l.base))).toBe(true);
    expect(word("60:10", 44).letters.some((l) => HAMZA_FAMILY.has(l.base))).toBe(true);

    for (const [ref, index] of [["3:130", 7], ["4:40", 9], ["2:261", 18], ["25:69", 0]] as const) {
      const letters = word(ref, index).letters;
      const dad = letters.findIndex((l) => l.base === DAD);
      expect(letters[dad + 1]?.base).toBe(DAGGER_ALIF);
      expect(letters[dad + 2]?.base).toBe(AIN);
      expect(letters[dad + 2]?.shadda).toBe(false);
    }
    expect(SHUBAH_SHARED_FARSH_FAMILIES.doublingImperfectAndParticiple.line).toBe(517);

    const quran = word("2:185", 5);
    const ra = quran.letters.findIndex((l) => l.base === REH);
    expect(quran.letters[ra]?.sukun).toBe(true);
    expect(HAMZA_FAMILY.has(quran.letters[ra + 1]!.base)).toBe(true);
    expect(SHUBAH_SHARED_FARSH_FAMILIES.quranFamily.line).toBe(502);
    expect(word("2:124", 2).letters.find((l) => l.base === HEH)?.vowel).toBe("kasra");
    expect(word("2:258", 20).letters.length).toBeGreaterThan(1);
    expect(word("2:267", 14).letters.find((l) => l.base === TEH)?.shadda).toBe(false);
    expect(word("3:3", 9).letters.length).toBeGreaterThan(3);
    expect(word("4:24", 0).letters.find((l) => l.base === SAD)?.vowel).toBe("fatha");
    // The qāf check makes sure the fixture at this verse is a distinct word.
    expect(word("2:11", 1).letters[0]?.base).toBe(QAF);
  }
});
