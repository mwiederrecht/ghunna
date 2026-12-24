import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HAMZAT_WASL, HAMZA_FAMILY, HEH, KAF, MEEM, TEH } from "../src/chars.js";
import { annotateVerse, loadRiwayahCorpus, SHUBAH, type RiwayahParams } from "../src/index.js";
import { tokenize, type Word } from "../src/tokenizer.js";

/** The points mended in the frozen Ḥafṣ baseline, each asked again for
 * Shuʿbah. Places are sūrah:āyah:word, Kūfan count, words from 0. Lines are
 * al-Shāṭibiyyah's unless another book is named. */
const PATH = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", present = existsSync(PATH);
const corpus = present ? loadRiwayahCorpus(readFileSync(PATH, "utf8")) : undefined;
type How = "joined" | "stop" | "start";
function on(place: string, how: How = "joined", params: Partial<RiwayahParams> = {}) {
  const [surah, ayah, index] = place.split(":").map(Number) as [number, number, number];
  const word = tokenize(corpus!.get(surah, ayah)!, { profile: "kfgqpc" }).words[index]!;
  const boundary = how === "stop" ? { stopAt: index } : how === "start" ? index ? { stopAt: index - 1 } : { startFresh: true } : {};
  return annotateVerse(surah, ayah, { corpus: corpus!, riwayah: { ...SHUBAH, ...params }, ...boundary }).annotations
    .filter((a) => a.range[0] >= word.start && a.range[0] < word.end);
}
const rules = (place: string, how?: How) => on(place, how).map((a) => a.rule);
const ways = (place: string, params: Partial<RiwayahParams> = {}) => on(place, "stop", params).find((a) => a.rule === "waqf-vowel")?.wajh?.options.join(" ");

describe.skipIf(!present)("the points of the Ḥafṣ baseline, for Shuʿbah", () => {
  it("1 holds: the Name is light after a dropped long ī and after tanwīn (363)", () => {
    for (const place of ["2:139:3", "14:10:3", "7:164:7", "112:2:0"]) expect(rules(place), place).toContain("lam-jalalah-tarqiq");
    // His own ʿalayhi (842) before the Name.
    expect(rules("48:10:21")).toContain("lam-jalalah-tarqiq");
    expect(rules("112:1:2")).toContain("lam-jalalah-tafkhim");
  });
  it("2 holds: a start has ḍammah only by a third letter whose ḍammah is its own (al-Jazariyyah 100, 101)", () => {
    const start = (place: string) => on(place, "start").find((a) => a.rule === "hamzat-wasl")?.derivation;
    for (const place of ["2:212:10", "38:6:4", "10:71:29", "20:64:3", "2:166:6"]) expect(start(place), place).toContain("kasrah");
    // Uttubiʿū, and the verbs that he alone reads in the passive (627, 918).
    for (const place of ["2:166:3", "5:107:11", "24:55:11"]) expect(start(place), place).toContain("ḍammah");
  });
  it("3 holds: yuḍlilhu has no article (6:39)", () => {
    for (const how of ["joined", "stop", "start"] as const) expect(rules("6:39:10", how).filter((r) => /^lam-(sham|qam)|^hamzat/u.test(r)), how).toEqual([]);
  });
  it("4 holds: what a stop does to the last sound (180, 181; al-Jazariyyah 103)", () => {
    // The link of the pronoun belongs to connection (Abū Shāma after 165).
    expect(rules("2:26:29")).toContain("sila-ha-kinayah");
    for (const place of ["2:26:29", "2:2:4"]) expect(rules(place, "stop").filter((r) => /^sila/u.test(r)), place).toEqual([]);
    for (const place of ["2:14:8", "2:5:1", "2:29:0", "79:39:2"]) expect(rules(place, "stop"), place).toContain("madd-tabii");
    for (const place of ["2:20:23", "19:28:6"]) expect(on(place, "stop").find((a) => a.rule === "madd-lin")?.wajh?.options.map((o) => parseInt(o)), place).toEqual([6, 4, 2]);
    expect(rules("2:22:6", "stop")).toContain("madd-iwad");
    // The openings meet the next word only in connection: 281 for his two nūns.
    for (const place of ["36:1:0", "68:1:0"]) {
      expect(rules(place), place).toContain("idgham-bighunnah");
      expect(rules(place, "stop"), place).not.toContain("idgham-bighunnah");
    }
  });
  it("5 holds: ʿaṣaw wa-kānū merges (276)", () => {
    expect(rules("2:61:56")).toContain("idgham-mithlayn");
    expect(rules("2:61:56", "stop")).not.toContain("idgham-mithlayn");
  });
  it("6 does not hold: mujrāhā is open (311, 757), and both hamzahs of 41:44 sound (185)", () => {
    for (const how of ["joined", "stop"] as const) {
      expect(rules("11:41:5", how).filter((r) => /^imala|taqlil/u.test(r))).toEqual([]);
      expect(rules("41:44:8", how).filter((r) => /tashil|hamzatayn/u.test(r))).toEqual([]);
    }
  });
  it("7 holds: tāʾ marbūṭah, plural mīm and a passing vowel have sukūn alone (373)", () => {
    for (const place of ["2:3:4", "2:6:4", "2:61:33", "3:26:1"]) expect(ways(place), place).toBeUndefined();
  });
  it("7 holds for the pronoun hāʾ as he reads it (374, 375)", () => {
    const named = "restricted allow-all";
    // After kasrah, ḍammah, yāʾ or wāw; so also where Ḥafṣ has another vowel
    // or length: ladnihī (832), ansānīhi, ʿalayhi (844), fīhi (159).
    for (const place of ["2:26:29", "2:2:4", "2:255:36", "18:2:5", "18:63:10", "48:10:20", "25:69:6"]) {
      expect(ways(place), place).toBe(named);
      expect(on(place, "stop", { stopHaKinayah: "allow-all" }).some((a) => a.rule === "waqf-vowel" && a.wajh?.options.includes("rawm")), place).toBe(true);
    }
    // After fatḥah, alif or a still letter the vowel is free: yarḍahu (164).
    for (const place of ["39:7:12", "2:60:9"]) expect(ways(place), place).toContain("rawm ishmam");
    // The five that he reads with a still hāʾ have no vowel to show (160, 161).
    for (const place of ["3:75:7", "3:145:14", "4:115:13", "4:115:16", "24:52:6"]) expect(ways(place), place).toBeUndefined();
  });
  it("8 holds: he stops with tāʾ on every open tāʾ (376, 378), and a verb has no note", () => {
    for (const place of ["2:218:11", "11:73:5", "6:115:1", "10:33:2"]) expect(on(place, "stop").find((a) => a.rule === "waqf-ta-maftuha")?.derivation, place).toContain("keeps the tāʾ sound");
    // Four that he reads as singulars where others have the plural
    // (al-Nashr II, 129–130; al-Jazariyyah 99).
    for (const place of ["12:10:8", "12:15:7", "29:50:4", "41:47:7"]) expect(rules(place, "stop").filter((r) => r === "waqf-ta-maftuha"), place).toHaveLength(1);
    // And his plurals, where Ḥafṣ has the singular, are no such words.
    for (const place of ["35:40:23", "77:33:1", "3:35:1", "19:8:6"]) expect(rules(place, "stop"), place).not.toContain("waqf-ta-maftuha");
    expect(() => on("2:218:11", "stop", { feminineOpenTaStop: "ha" })).toThrow(RangeError);
  });
  it("9 does not hold: the four silences are Ḥafṣ's alone (830, 831)", () => {
    for (const place of ["18:1:10", "36:52:5", "75:27:1", "83:14:1"]) expect(rules(place), place).not.toContain("sakt");
    expect(rules("18:1:10")).toContain("ikhfa-haqiqi");
    expect(rules("75:27:1")).toContain("idgham-bila-ghunnah");
    expect(rules("83:14:1")).toContain("idgham-riwayah");
  });
  it("10 holds: no rawm on a kasrah that only joins (373), both ways on a root hāʾ (370), hādhihi as the pronoun (Abū Shāma on 158)", () => {
    for (const place of ["73:2:0", "98:1:1", "2:16:2", "4:78:2"]) expect(ways(place), place).toBeUndefined();
    for (const place of ["23:19:9", "67:27:4", "10:99:10"]) expect(ways(place), place).toBe("sukun rawm ishmam");
    expect(ways("2:35:13")).toBe("restricted allow-all");
    expect(ways("2:35:13", { stopHaKinayah: "allow-all", stopVowel: "rawm" })).toBe("sukun rawm");
  });
  it("yushāqqi (59:4) keeps its kasrah for rawm: the still letter it meets is merged inside the word (Abū Shāma I, 271, on 373; al-Nashr II, 122)", () => {
    expect(ways("59:4:6")).toBe("sukun rawm");
    // Yushāqiqi, not merged, only borrows its kasrah to join.
    for (const place of ["4:115:1", "8:13:6"]) expect(ways(place), place).toBeUndefined();
  });
  it("no plural mīm of the text shows its joining vowel at a stop (373)", () => {
    // The text tells the two kinds apart. A plural mīm has a vowel nowhere but
    // before a connecting hamzah; the mīm of a verb or noun has it elsewhere too.
    const all: { surah: number; ayah: number; word: Word; joins: boolean }[] = [];
    for (let surah = 1; surah <= 114; surah++) for (let ayah = 1; corpus!.get(surah, ayah) !== undefined; ayah++) {
      const words = tokenize(corpus!.get(surah, ayah)!, { profile: "kfgqpc" }).words;
      words.forEach((word, i) => { if (word.letters.length > 1 && word.letters.at(-1)!.base === MEEM) all.push({ surah, ayah, word, joins: words[i + 1]?.letters[0]?.base === HAMZAT_WASL }); });
    }
    const stem = (word: Word) => String.fromCodePoint(...word.letters.map((l) => l.base)).replace(/^[وف]/u, "");
    const moving = new Set(all.filter(({ word, joins }) => !joins && word.letters.at(-1)!.vowel === "damma").map(({ word }) => stem(word)));
    const rows = all.filter(({ word, joins }) => joins && word.letters.at(-1)!.vowel === "damma" && !word.letters.at(-1)!.shadda).map(({ surah, ayah, word }) => ({
      place: `${surah}:${ayah}:${word.index}`, word, stem: stem(word), offered: ways(`${surah}:${ayah}:${word.index}`) }));
    const suffix = (word: Word) => { const base = word.letters.at(-2)!.base; return [HEH, KAF, TEH].includes(base) || HAMZA_FAMILY.has(base); };
    const plural = rows.filter((row) => suffix(row.word) && !moving.has(row.stem)), own = rows.filter((row) => !plural.includes(row));
    expect(plural.length).toBeGreaterThan(600);
    // Ḥukmu llāhi, al-bukmu and lā yasʾamu (41:49) end in a mīm of the root and
    // meet no other letter in the text.
    expect([...new Set(plural.filter((row) => row.offered).map((row) => row.stem))]).toEqual(["حكم", "ٱلبكم", "يسءم"]);
    expect(own.filter((row) => row.offered !== "sukun rawm ishmam").map((row) => row.place)).toEqual([]);
    // Among the plurals the hamzah of hāʾumu and the doubled kāf of yudrikkumu.
    for (const place of ["69:19:6", "4:78:2"]) expect(plural.find((row) => row.place === place), place).toMatchObject({ offered: undefined });
  }, 60_000);
});
