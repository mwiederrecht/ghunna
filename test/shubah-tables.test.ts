import { describe, expect, it } from "vitest";
import { shubahInclinations } from "../src/riwayat/shubah/inclination.js";
import { akhadhtuDhal } from "../src/riwayat/shubah/mergers.js";
import { yaIdafahAt } from "../src/riwayat/common/ya-tables.js";
import { tokenize } from "../src/tokenizer.js";
import { byPlace, TABLE } from "./shubah-derivation.js";
import { BY_RULE, NO_READING_OF_HIS, SAME_AS_HAFS } from "./shubah-poem-lines.js";
import { sounds } from "./shubah-sounds.js";
import { corpusPresent, rows } from "./shubah-text.js";

it("answers for every line of the farsh, 445 to 1120, once", () => {
  const rowsOf = new Set(TABLE.flatMap((r) => r.lines).filter((l) => l >= 445 && l <= 1120));
  const ruled = Object.keys(BY_RULE).map(Number).filter((l) => !rowsOf.has(l));
  const all = [...rowsOf, ...ruled, ...NO_READING_OF_HIS, ...SAME_AS_HAFS].sort((a, b) => a - b);
  expect(all).toEqual(Array.from({ length: 676 }, (_, i) => 445 + i));
});

/** "Wherever it occurs", by the sounds of the word in Ḥafṣ, with the places
 * the poem sets apart. */
const EVERYWHERE: readonly { line: number; word: RegExp; not?: Record<string, string> }[] = [
  { line: 223, word: /luʾluʾ/u },
  { line: 460, word: /huzuwan|kufuwan/u },
  { line: 471, word: /jibrīl/u }, { line: 473, word: /mīkāl/u },
  { line: 487, word: /raʾūf/u }, { line: 494, word: /ḫuṭuwāt/u },
  { line: 503, word: /buyūt/u },
  { line: 524, word: /^juzʾ/u },
  { line: 536, word: /niʿimmā/u },
  { line: 548, word: /riḍwān/u, not: { "5:16:5": "the second of al-Māʾidah, set apart by the poem" } },
  { line: 550, word: /_lmayyiti?$|_lmayyita$|^mayyit(?:in|un)$/u, not: { "39:30:1": "not yet dead (551)" } },
  { line: 553, word: /zakariyyā/u },
  { line: 574, word: /^(?:wa|ʾa)?mit(?:n|t)/u },
  { line: 595, word: /mubayyin(?:at|āt)/u },
  { line: 618, word: /^nukran$/u },
  { line: 628, word: /ġuyūb|ʿuyūn|šuyūḫ/u },
  { line: 669, word: /makānat(?:ikum|ihim)/u },
  { line: 677, word: /^(?:la.*)?taḏakkarūna$/u },
  { line: 757, word: /bunayya/u, not: { "11:42:12": "fatḥa for ʿĀṣim in Hūd (757)" } },
  { line: 818, word: /ʾuffin/u },
  { line: 820, word: /qisṭās/u },
  { line: 855, word: /^ʾātūnī$/u },
  { line: 1002, word: /ġassāq/u },
  { line: 1114, word: /muʾṣad/u },
];
describe.skipIf(!corpusPresent)("words that change wherever they occur", () => {
  it.each(EVERYWHERE)("$line $word", ({ line, word, not = {} }) => {
    const met = rows().filter((r) => word.test(r.hafs.sounds)), without = met.filter((r) => !byPlace.get(r.at)?.lines.includes(line)).map((r) => r.at);
    expect(met.length).toBeGreaterThan(0);
    expect(without).toEqual(Object.keys(not));
  });
  it("leaves out no form of akhadhtu and touches no other word", () => {
    const met = rows().filter((r) => akhadhtuDhal(r.shubah.letters) >= 0);
    expect(met.every((r) => /aḫaḏtt?[aiu]/u.test(r.shubah.sounds))).toBe(true);
    expect(rows().filter((r) => /aḫaḏt/u.test(r.hafs.sounds) && !met.includes(r)).map((r) => r.at)).toEqual([]);
    expect(met).toHaveLength(18);
  });
  it("finds the verb raʾā in every form with an alif, and no other word", () => {
    const met = rows().filter((r) => shubahInclinations(r.shubah.letters, { surah: 2, ayah: 2, word: 0, stop: true, beforeStill: false }).some((x) => x.lines.includes(646)));
    const expected = rows().filter((r) => /^(?:wa|fa)?raʾā(?:ka|hu|hā)?$/u.test(r.hafs.sounds));
    expect(met.map((r) => r.at)).toEqual(expected.map((r) => r.at));
  });
});

const word = (arabic: string) => tokenize(arabic, { profile: "kfgqpc" }).words[0]!.letters;
const at = (place: string, more: { stop?: boolean; beforeStill?: boolean } = {}) => {
  const [surah, ayah, index] = place.split(":").map(Number) as [number, number, number];
  return { surah, ayah, word: index, stop: false, beforeStill: false, ...more };
};
const sound = (arabic: string, place: string, more = {}) => shubahInclinations(word(arabic), at(place, more)).map((x) => `${x.sound} ${x.letter}`);

describe("inclination", () => {
  it("inclines rāʾ and hamzah of raʾā, and only the rāʾ before a still letter (646 to 649)", () => {
    expect(sound("رَءَا", "6:76:4")).toEqual(["fatha 0", "alif 2"]);
    expect(sound("رَءَا", "6:77:1", { beforeStill: true })).toEqual(["fatha 0"]);
    expect(sound("رَءَا", "6:77:1", { beforeStill: true, stop: true })).toEqual(["fatha 0", "alif 2"]);
    expect(sound("وَرَءَا", "18:53:0", { beforeStill: true })).toEqual(["fatha 1"]);
    // The pronoun parts the alif from the still letter (21:36).
    expect(sound("رَءَاكَ", "21:36:1", { beforeStill: true })).toEqual(["fatha 0", "alif 2"]);
    expect(sound("رَأَىٰ", "53:18:1")).toEqual(["fatha 0", "alif 2"]);
  });
  it("leaves raʾat, raʾaw, raʾayta, riʾāʾ and tarāʾā open", () => {
    for (const w of ["رَأَتۡهُ", "رَأَوۡاْ", "رَأَيۡتَ", "رِئَآءَ", "تَرَٰٓءَا", "نَرَىٰ"]) expect(sound(w, "8:48:16")).toEqual([]);
  });
  it("inclines suwan and sudan only at a stop (309, 875)", () => {
    expect(sound("سُوٗى", "20:58:13")).toEqual([]);
    expect(sound("سُوٗى", "20:58:13", { stop: true })).toEqual(["alif 2"]);
    expect(sound("سُدًى", "75:36:4")).toEqual([]);
    expect(sound("سُدًى", "75:36:4", { stop: true })).toEqual(["alif 2"]);
  });
  it("inclines naʾā in al-Isrāʾ and not in Fuṣṣilat, aʿmā in al-Isrāʾ and not in Ṭā Hā", () => {
    expect(sound("وَنَـَٔا", "17:83:5")).toEqual(["alif 3"]);
    expect(sound("وَنَـَٔا", "41:51:6")).toEqual([]);
    expect(sound("أَعۡمَىٰ", "17:72:8")).toEqual(["alif 3"]);
    expect(sound("أَعۡمَىٰ", "20:124:12")).toEqual([]);
  });
  it("knows adrā with a pronoun and not adrī (740)", () => {
    expect(sound("أَدۡرَىٰكَ", "69:3:1")).toEqual(["alif 4"]);
    expect(sound("أَدۡرَىٰكُم", "10:16:8")).toEqual(["alif 4"]);
    expect(sound("أَدۡرِيٓ", "21:109:7")).toEqual([]);
  });
  it("inclines the opening letters that 738 to 740 name", () => {
    expect(sound("كٓهيعٓصٓ", "19:1:0")).toEqual(["alif 1", "alif 2"]);
    expect(sound("طه", "20:1:0")).toEqual(["alif 0", "alif 1"]);
    expect(sound("يسٓ", "36:1:0")).toEqual(["alif 0"]);
    expect(sound("الٓمٓرۚ", "13:1:0")).toEqual(["alif 3"]);
    expect(sound("حمٓ", "46:1:0")).toEqual(["alif 0"]);
    expect(sound("صٓۚ", "38:1:0")).toEqual([]);
  });
});
it("merges the dhāl of akhadhtu, not of ʿudhtu, nabadhtuhā or ittakhadhat", () => {
  for (const [w, i] of [["أَخَذۡتُ", 2], ["ٱتَّخَذۡتُمُ", 3], ["لَتَّخَذۡتَ", 3], ["عُذۡتُ", -1], ["فَنَبَذۡتُهَا", -1], ["ٱتَّخَذَتۡ", -1], ["أَخَذَتِ", -1]] as const)
    expect(akhadhtuDhal(word(w)), w).toBe(i);
});
it("opens and stills his possessive yāʾs", () => {
  for (const place of ["2:124:17", "61:6:21", "43:68:0", "39:53:1", "6:162:4"]) expect(yaIdafahAt(place)?.open, place).toContain("B");
  for (const place of ["5:28:8", "10:72:7", "2:125:17", "71:28:6", "109:6:2", "27:20:5"]) expect(yaIdafahAt(place)?.open ?? "", place).not.toContain("B");
});
it("names the two ways of a word, and the parameter that chooses", () => {
  for (const row of TABLE) {
    if (row.shubah.length > 1) expect([row.choice, row.ways?.length], row.hafs).toEqual([expect.any(String), row.shubah.length]);
    expect(new Set(row.shubah.map(sounds)).size).toBe(row.shubah.length);
    for (const w of row.shubah) if (sounds(w).includes("°")) expect(row.ways, w).toBeDefined();
  }
  expect(TABLE.filter((r) => r.shubah.length > 1).flatMap((r) => r.at)).toEqual(
    ["2:271:3", "4:58:17", "6:109:16", "7:165:14", "18:76:11", "18:96:15", "55:24:2", "58:11:15", "58:11:16"]);
});
