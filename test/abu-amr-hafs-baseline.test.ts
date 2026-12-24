import { describe, expect, it } from "vitest";
import { HAMZAT_WASL, MEEM } from "../src/chars.js";
import type { RiwayahParams } from "../src/riwayah.js";
import { soundedWords } from "../src/riwayat/abu-amr/stream.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { breathe, corpora, corpusPresent, PARAMS, readingOf, verses } from "./abu-amr-harness.js";

/** The points mended in the frozen Hafs baseline, each asked again for the two
 * transmitters of Abu Amr. Verses are numbered as in their printed editions,
 * words from 0. Lines are al-Shatibiyyah's unless another book is named. */
type Who = "duri" | "susi";
type Place = readonly [surah: number, ayah: number, word: number];
type Way = "joined" | "stop" | "start";

describe.skipIf(!corpusPresent).each(["duri", "susi"] as const)("the points of the Hafs baseline, %s", (who: Who) => {
  const on = ([surah, ayah, word]: Place, way: Way = "joined", change: Partial<RiwayahParams> = {}) => {
    const corpus = corpora![who], at = tokenize(corpus.get(surah, ayah)!, { profile: "kfgqpc" }).words[word]!;
    const edge = way === "stop" ? { stopAt: word } : way === "start" ? word ? { stopAt: word - 1 } : { startFresh: true } : {};
    return annotateVerse(surah, ayah, { corpus, riwayah: { ...PARAMS[who], ...change }, ...edge }).annotations.filter((x) => x.range[0] >= at.start && x.range[0] < at.end);
  };
  const rules = (...args: Parameters<typeof on>) => on(...args).map((x) => x.rule);
  const stopping = (place: Place, change: Partial<RiwayahParams> = {}) => on(place, "stop", change).find((x) => x.rule === "waqf-vowel");
  const ways = (...args: Parameters<typeof stopping>) => stopping(...args)?.wajh?.options;

  it("1 holds: the Name is light after every kasrah, dropped long i and tanwin, and heavy after fathah and dammah (363, 364)", async () => {
    const wrong: string[] = [], seen = { light: 0, heavy: 0, tanwin: 0, longI: 0 };
    for (const { sura_no: s, aya_no: a } of verses[who]) {
      if (a % 40 === 0) await breathe();
      const words = soundedWords(readingOf(who, s, a)), names = words.filter((w, k) => k && /^lll[aā]h[aiu]?$/u.test(w.text));
      if (!names.length) continue;
      const corpus = corpora![who], result = annotateVerse(s, a, { corpus, riwayah: PARAMS[who] }), spans = tokenize(result.text, { profile: "kfgqpc" }).words;
      for (const name of names) {
        const before = words[words.indexOf(name) - 1]!.text, span = spans[name.index]!;
        // An inclined ra before the Name leaves both weights open to al-Susi (335).
        if (/[ēǣ]$/u.test(before)) continue;
        const got = result.annotations.filter((x) => x.rule.startsWith("lam-jalalah") && x.range[0] >= span.start && x.range[0] < span.end).map((x) => x.rule);
        const light = /[iī]$/u.test(before) || /[aiu]n[iu]?$/u.test(before) && spans[name.index - 1]!.letters.some((l) => l.tanwin);
        if (/n[iu]?$/u.test(before) && light) seen.tanwin++;
        if (/^(?:ʾa)?f[iī]$/u.test(before)) seen.longI++;
        seen[light ? "light" : "heavy"]++;
        if (got.join() !== (light ? "lam-jalalah-tarqiq" : "lam-jalalah-tafkhim")) wrong.push(`${s}:${a}:${name.index} ${before} ${got.join()}`);
      }
    }
    expect(wrong).toEqual([]);
    expect(Math.min(...Object.values(seen))).toBeGreaterThan(0);
  }, 60_000);
  it("2 holds: a start has dammah only where the third letter's dammah is its own (al-Jazariyyah 100, 101)", () => {
    const start = (place: Place) => on(place, "start").find((x) => x.rule === "hamzat-wasl")?.derivation;
    for (const place of [[2, 204, 3], [38, 5, 4], [10, 71, 29], [2, 165, 6]] as const) expect(start(place), place.join()).toContain("kasrah");
    // Uttubi'u beside ittaba'u in one verse.
    expect(start([2, 165, 3])).toContain("ḍammah");
  });
  it("3 holds: yudlilhu has no article", () => {
    for (const way of ["joined", "stop", "start"] as const) expect(rules([6, 40, 10], way).filter((r) => /^lam-|^hamzat-wasl/.test(r))).toEqual([]);
  });
  it("4 holds: what a stop drops, lengthens and cuts off (180, 181; al-Jazariyyah 103)", () => {
    expect(rules([2, 26, 11])).toContain("sila-ha-kinayah");
    expect(rules([2, 26, 11], "stop").filter((r) => /^sila|^madd/.test(r))).toEqual([]);
    for (const place of [[2, 28, 10], [2, 4, 1], [2, 28, 0], [79, 38, 2]] as const) expect(rules(place, "stop"), place.join()).toContain("madd-tabii");
    // His still ha in wa-hwa (449) leaves a waw of its own, and no long vowel.
    expect(rules([2, 28, 15], "stop").filter((r) => /^madd/.test(r))).toEqual([]);
    for (const place of [[2, 19, 23], [19, 27, 6]] as const) expect(on(place, "stop").find((x) => x.rule === "madd-lin")?.wajh?.options.map((x) => parseInt(x))).toEqual([6, 4, 2]);
    expect(rules([2, 21, 6], "stop")).toContain("madd-iwad");
    // A mim that ends a letter's name is clear before the next word, and before ra (Tuhfat al-atfal 22).
    for (const place of [[2, 1, 0], [10, 1, 0], [13, 1, 0], [28, 1, 0], [30, 1, 0], [32, 1, 0], [40, 1, 0]] as const)
      expect(rules(place).filter((r) => r === "izhar-shafawi"), place.join()).toHaveLength(1);
    expect(rules([2, 1, 0], "stop")).not.toContain("izhar-shafawi");
    // He merges the dal of sad into dhikr in connection only (282).
    expect(rules([19, 1, 0])).toContain("idgham-riwayah");
    expect(rules([19, 1, 0], "stop")).not.toContain("idgham-riwayah");
    expect(rules([19, 1, 0], "stop")).toContain("qalqalah-kubra");
  });
  it("5 holds: asaw wa-kanu merges, and not at a stop (276)", () => {
    expect(rules([2, 60, 56])).toContain("idgham-mithlayn");
    expect(rules([2, 60, 56], "stop")).not.toContain("idgham-mithlayn");
  });
  it("6 holds in his own way: majraha has imala with dammah on its mim, and a'jamiyyun an alif before its softened hamzah (183, 196, 311)", () => {
    expect(rules([11, 41, 5])).toContain("imala-kubra");
    expect(soundedWords(readingOf(who, 11, 41))[5]!.text).toBe("mujrēhā");
    expect(on([41, 43, 8]).find((x) => x.rule === "hamzatayn-kalima")?.wajh).toEqual({ selected: "tashil-fasl", options: ["tashil-fasl"] });
    expect(rules([41, 43, 8])).not.toContain("tashil-hamzah");
  });
  it("7 holds: neither rawm nor ishmam on ta marbutah (373), two approaches on the pronoun after its own kind (374, 375)", () => {
    for (const place of [[2, 34, 14], [2, 60, 38], [2, 22, 9]] as const) expect(ways(place), place.join()).toBeUndefined();
    for (const place of [[2, 36, 6], [2, 26, 11], [2, 80, 6], [2, 74, 16]] as const) {
      expect(stopping(place), place.join()).toMatchObject({ wajh: { selected: "restricted", options: ["restricted", "allow-all"] } });
      expect(ways(place, { stopHaKinayah: "allow-all" })?.slice(0, 2)).toEqual(["sukun", "rawm"]);
    }
    // After a sound sakin both are open; al-Nashr II 123 names arji'hu for Abu Amr.
    for (const place of [[7, 110, 1], [26, 35, 1]] as const) expect(ways(place), place.join()).toEqual(["sukun", "rawm", "ishmam"]);
  });
  it("7 holds for every plural mim that has a vowel only to join, in the whole text (373)", async () => {
    const wrong: string[] = []; let kasrah = 0, dammah = 0, own = 0, hamzah = 0;
    for (const { sura_no: s, aya_no: a } of verses[who]) {
      if (a % 40 === 0) await breathe();
      const spans = tokenize(corpora![who].get(s, a)!, { profile: "kfgqpc" }).words;
      if (!spans.some((w, k) => w.letters.at(-1)!.base === MEEM && spans[k + 1])) continue;
      for (const { index, text } of soundedWords(readingOf(who, s, a))) {
        if (spans[index]!.letters.at(-1)!.base !== MEEM || !/m[iu]$/u.test(text)) continue;
        // -hum, -kum, -tum and ha'um; the root of hakama and katama is no pronoun.
        const plural = /(?:h[iu]m[iu]|[^ḥ]kumu|tumu|hāʾumu)$/u.test(text) && !/k(?:tumu|humu)$/u.test(text);
        if (!plural && !/ḥkumu$|ktumu$/u.test(text)) continue;
        const open = ways([s, a, index]);
        if (plural ? open : open?.length !== 3) wrong.push(`${s}:${a}:${index} ${text} ${open?.join()}`);
        if (!plural) own++; else if (text.endsWith("i")) kasrah++; else dammah++;
        if (/ʾumu$/u.test(text)) hamzah++;
      }
    }
    expect(wrong).toEqual([]);
    expect(kasrah).toBeGreaterThan(60); expect(dammah).toBeGreaterThan(550); expect(own).toBeGreaterThan(2); expect(hamzah).toBe(1);
  }, 60_000);
  it("8 holds: verbs with an open ta have no note, and stop with ta (378)", () => {
    for (const place of [[2, 112, 0], [2, 165, 9]] as const) expect(rules(place, "stop"), place.join()).not.toContain("waqf-ta-maftuha");
    // The nouns, all 48 of them, are counted in abu-amr-stops.
    expect(on([2, 229, 26], "stop").find((x) => x.rule === "waqf-ta-maftuha")?.wajh?.selected).toBe("ha");
    expect(ways([30, 49, 3])).toBeUndefined();
  });
  it("9 does not hold: the four silences are Hafs's alone, and he joins (830, 831)", () => {
    for (const [place, rule] of [[[18, 1, 10], "ikhfa-haqiqi"], [[75, 26, 1], "idgham-bila-ghunnah"], [[83, 14, 1], "idgham-riwayah"]] as const) expect(rules(place), place.join()).toContain(rule);
    for (const place of [[18, 1, 10], [36, 51, 5], [75, 26, 1], [83, 14, 1]] as const) expect(rules(place), place.join()).not.toContain("sakt");
  });
  it("10 holds: no rawm on a kasrah that only joins, and rawm on one that stands for a lost ya (370, 373)", () => {
    for (const place of [[2, 112, 0], [2, 24, 0]] as const) { expect(ways(place), place.join()).toBeUndefined(); expect(stopping(place)).toBeUndefined(); }
    for (const place of [[33, 1, 2], [4, 14, 1]] as const) expect(ways(place), place.join()).toEqual(["sukun", "rawm"]);
  });
  it("gives rawm and no ishmam to yushaqqi (59:4), whose kasrah meets a sakin merged inside the word (Abu Shama on 373; al-Nashr II 122)", () => {
    expect(ways([59, 4, 6])).toEqual(["sukun", "rawm"]);
    expect(stopping([59, 4, 6])?.wajh?.selected).toBe("sukun");
    expect(stopping([59, 4, 6], { stopVowel: "rawm" })?.wajh?.selected).toBe("rawm");
    expect(ways([59, 4, 6], {})).not.toContain("ishmam");
    expect(rules([59, 4, 6])).not.toContain("waqf-vowel");
    // Yushaqiqi, written with both qafs, has its kasrah from the next word alone.
    const [s, a] = [8, 13], w = soundedWords(readingOf(who, s, a)).find((x) => x.text === "yušāqiqi")!.index;
    expect(ways([s, a, w])).toBeUndefined();
  });
  it("10 holds: a ha of the word itself is like any letter (370), and hadhihi is like the pronoun (374, 375; Abu Shama on 158)", () => {
    for (const place of [[23, 19, 9], [37, 42, 0]] as const) expect(ways(place), place.join()).toEqual(["sukun", "rawm", "ishmam"]);
    expect(stopping([2, 34, 13])).toMatchObject({ wajh: { selected: "restricted", options: ["restricted", "allow-all"] }, citation: { lines: [374, 375] } });
    expect(ways([2, 34, 13], { stopHaKinayah: "allow-all" })).toEqual(["sukun", "rawm"]);
  });
});
