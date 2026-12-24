/** The poem gives its own totals, and eight printed editions show the yāʾ of
 * eight transmitters. Both are independent of the table they check. */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { SMALL_YEH, YEH, ALEF_MAKSURA } from "../src/chars.js";
import { QALUN } from "../src/riwayah.js";
import { tokenize, type Word } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords, lexicalPlace } from "../src/riwayat/common/verse-alignment.js";
import { extraYaAt, YA_IDAFAH, YA_IDAFAH_AGREED, YA_ZAWAID, yaIdafahAt, type Transmitter } from "../src/riwayat/common/ya-tables.js";

const load = (name: string) => JSON.parse(readFileSync(`vendor/riwayat/kfgqpc/${name}.json`, "utf8")) as { sura_no: number; aya_no: number }[];
const source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map((line) => {
  const a = line.indexOf("|"), b = line.indexOf("|", a + 1); return [line.slice(0, b), line.slice(b + 1)] as const;
}));
const count = (rows: readonly { readonly places: readonly string[] }[]) => rows.reduce((n, entry) => n + entry.places.length, 0);

describe("the poem's totals", () => {
  it("has 212 disputed possessive yāʾs in the classes of 389–413", () => {
    expect(Object.fromEntries(Object.entries(YA_IDAFAH).map(([name, rows]) => [name, count(rows)])))
      .toEqual({ fatha: 99, kasra: 52, damma: 10, article: 14, wasl: 7, other: 30 });
    expect(new Set([...Object.values(YA_IDAFAH).flat(), ...YA_IDAFAH_AGREED].flatMap((entry) => entry.places)).size).toBe(212 + 4 + 9 + 2);
  });
  it("has sixty-two extra yāʾs (422)", () => {
    expect(count(YA_ZAWAID)).toBe(62);
    expect(new Set(YA_ZAWAID.flatMap((entry) => entry.places)).size).toBe(62);
  });
  it("leaves Qālūn five sākin before fatḥah", () => {
    const qalun = YA_IDAFAH.fatha.filter((entry) => entry.open.includes("Q"));
    expect(99 - count(qalun)).toBe(5); // 392: three for Ibn Kathīr, awziʿnī twice
  });
});

const EDITIONS: readonly [Transmitter, string][] = [["Q", "qaloon/QaloonData_v10"], ["W", "warsh/warshData_v10"], ["B", "shouba/ShoubaData08"],
  ["Z", "bazzi/BazziData_v07"], ["P", "qumbul/QumbulData_v07"], ["D", "doori/DooriData_v09"], ["S", "soosi/SoosiData09"]];
describe.each(EDITIONS)("the printed yāʾ of transmitter %s", (code, name) => {
  it("agrees with both tables wherever al-Wāfī leaves one way", () => {
    const rows = load(name), corpus = loadRiwayahCorpus(rows);
    const seen = new Set<string>(), different: string[] = [];
    for (const { sura_no: surah, aya_no: ayah } of rows) {
      const aligned = alignedTanzilWords(corpus, source, surah, ayah)!;
      let words: Word[] | undefined;
      aligned.forEach((word, index) => {
        const place = lexicalPlace(word);
        if (place === undefined) return;
        const possessive = yaIdafahAt(place), extra = extraYaAt(place);
        if (!possessive && !extra) return;
        words ??= tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }).words;
        const last = words[index]!.letters.at(-1)!, ya = [YEH, ALEF_MAKSURA, SMALL_YEH].includes(last.base);
        seen.add(place);
        if (possessive && !possessive.both?.includes(code) && (ya && last.vowel === "fatha") !== possessive.open.includes(code)) different.push(place);
        if (extra && !extra.both?.includes(code) && ya !== (extra.joined + extra.always + (extra.open ?? "")).includes(code)) different.push(place);
      });
    }
    expect(different).toEqual([]);
    expect(seen.size).toBeGreaterThan(275);
  }, 30000);
});

describe("Qālūn's yāʾs in the verse API", () => {
  const corpus = loadRiwayahCorpus(load("qaloon/QaloonData_v10"));
  const entries = (surah: number, ayah: number, word: number, opts: Parameters<typeof annotateVerse>[2] = {}) => {
    const result = annotateVerse(surah, ayah, { corpus, riwayah: QALUN, ...opts }), span = tokenize(result.text, { profile: "kfgqpc" }).words[word]!;
    return result.annotations.filter((a) => a.range[0] >= span.start && a.range[0] < span.end);
  };
  const ways = (list: ReturnType<typeof entries>) => list.find((a) => a.rule === "ya-zaidah" || a.rule === "ya-idafah")?.wajh;
  it("opens, keeps sākin, and is sākin at every stop", () => {
    expect(ways(entries(2, 29, 23))).toEqual({ selected: "fath", options: ["fath"] }); // innī aʿlamu
    expect(ways(entries(2, 29, 23, { stopAt: 23 }))).toEqual({ selected: "sukun", options: ["sukun"] });
    expect(ways(entries(7, 104, 15))).toEqual({ selected: "sukun", options: ["sukun"] }); // maʿī, 417
    expect(entries(7, 104, 15)).toContainEqual(expect.objectContaining({ rule: "madd-tabii" }));
    expect(ways(entries(6, 164, 4))).toEqual({ selected: "sukun", options: ["sukun"] }); // maḥyāy, 413
    expect(entries(6, 164, 4)).toContainEqual(expect.objectContaining({ rule: "madd-lazim-kalimi-mukhaffaf", counts: 6 }));
    expect(ways(entries(41, 49, 18))).toEqual({ selected: "fath", options: ["fath", "sukun"] }); // rabbī inna, 1017
  });
  it("does not name a yāʾ outside the chapter", () => {
    expect(ways(entries(3, 50, 2))).toBeUndefined(); // rabbī wa-rabbukum
  });
  it("sounds the extra yāʾ in connection and drops it at a stop", () => {
    for (const [surah, ayah, word] of [[89, 4, 2], [18, 63, 4], [18, 65, 7], [50, 41, 3]] as const) {
      expect(ways(entries(surah, ayah, word)), `${surah}:${ayah}`).toEqual({ selected: "ithbat", options: ["ithbat"] });
      expect(ways(entries(surah, ayah, word, { stopAt: word })), `${surah}:${ayah}`).toEqual({ selected: "hadhf", options: ["hadhf"] });
    }
    expect(entries(18, 65, 7).some((a) => a.rule === "madd-tabii")).toBe(true);
  });
  it("offers both ways where they are transmitted", () => {
    expect(ways(entries(27, 37, 7))).toEqual({ selected: "fath", options: ["fath"] }); // ātāniya, 429
    expect(ways(entries(27, 37, 7, { stopAt: 7 }))).toEqual({ selected: "ithbat", options: ["ithbat", "hadhf"] });
    expect(ways(entries(2, 185, 8))).toEqual({ selected: "hadhf", options: ["hadhf", "ithbat"] }); // al-dāʿ, 436
    expect(entries(2, 185, 8, { riwayah: { ...QALUN, daaiDaani: "ithbat" } })).toContainEqual(expect.objectContaining({ rule: "madd-munfasil" }));
    const talaq = entries(40, 14, 15).find((a) => a.rule === "ya-zaidah"); // 435
    expect(talaq).toMatchObject({ confidence: "flagged", wajh: { selected: "hadhf", options: ["hadhf", "ithbat"] } });
    expect(ways(entries(40, 14, 15, { riwayah: { ...QALUN, talaqTanad: "ithbat" } }))?.selected).toBe("ithbat");
  });
});
