import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import type { RiwayahParams } from "../src/riwayah.js";
import { soundedWords } from "../src/riwayat/abu-amr/stream.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { corpora, corpusPresent, PARAMS, readingOf, verses } from "./abu-amr-harness.js";

type Who = "duri" | "susi";
const at = (who: Who, surah: number, ayah: number, word: number, o: { stop?: boolean; change?: Partial<RiwayahParams> } = {}) => {
  const result = annotateVerse(surah, ayah, { corpus: corpora![who], riwayah: { ...PARAMS[who], ...o.change }, ...(o.stop ? { stopAt: word } : {}) });
  const span = tokenize(result.text, { profile: "kfgqpc" }).words[word]!;
  return result.annotations.filter((a) => a.range[0] >= span.start && a.range[0] < span.end);
};
const heard = (who: Who, surah: number, ayah: number, word: number, change: Partial<RiwayahParams> = {}, stop = true) =>
  soundedWords(readingOf(who, surah, ayah, change, stop ? { stopAt: word } : {}), { heard: true }).find((w) => w.index === word)!.text;
const only = (list: readonly Annotation[], rule: Annotation["rule"]) => list.filter((a) => a.rule === rule);

describe.skipIf(!corpusPresent).each(["duri", "susi"] as const)("stops by the script (376 to 386), %s", (who) => {
  const stop = (s: number, a: number, w: number, change?: Partial<RiwayahParams>) => ({ sound: heard(who, s, a, w, change), labels: at(who, s, a, w, { stop: true, ...(change ? { change } : {}) }) });
  it("stops with ha on the feminine written with an open ta (378)", () => {
    for (const [s, a, w, sound] of [[2, 229, 26, "niʿmah"], [3, 35, 2, "mraʾah"], [8, 38, 14, "sunnah"], [11, 85, 0, "baqiyyah"], [30, 29, 4, "fiṭrah"], [44, 41, 1, "šajarah"]] as const) {
      const r = stop(s, a, w);
      expect(r.sound).toBe(sound);
      expect(only(r.labels, "waqf-ta-maftuha").map((x) => x.wajh?.selected), sound).toEqual(["ha"]);
      expect(only(at(who, s, a, w), "waqf-ta-maftuha")).toEqual([]);
    }
  });
  it("stops with ha where he alone of the plural readers' script reads a singular", () => {
    for (const [s, a, w, sound] of [[12, 10, 8, "ġayābah"], [35, 40, 23, "bayyinah"], [41, 46, 7, "ṯamarah"], [10, 33, 2, "kalimah"]] as const) {
      expect(heard(who, s, a, w)).toBe(sound);
      expect(only(at(who, s, a, w, { stop: true }), "waqf-ta-maftuha")).toHaveLength(1);
    }
    expect(heard(who, 2, 98, 3)).toBe("ʾāyāt"); // a true plural keeps its ta
  });
  it("keeps the ta of the words that al-Kisa'i or Ibn Kathir stop on with ha (379, 380)", () => {
    for (const [s, a, w, sound] of [[53, 19, 1, "lllāt"], [27, 62, 12, "ḏāt"], [38, 2, 7, "walāt"], [23, 36, 0, "hayhāt"], [2, 205, 6, "marḍāt"], [12, 4, 4, "yāʾabat"]] as const) {
      const r = stop(s, a, w);
      expect(r.sound).toBe(sound);
      expect(only(r.labels, "waqf-ta-maftuha")[0]?.wajh?.selected).toBe("ta");
    }
    expect(only(at(who, 8, 1, 10, { stop: true }), "waqf-ta-maftuha")).toEqual([]); // dhata baynikum: no reader differs
  });
  it("stops on the ya of ka-ayyin (380) and on the alif of ayyuha (382)", () => {
    for (const [s, a, w] of [[3, 146, 0], [12, 105, 0], [29, 60, 0]] as const) {
      const r = stop(s, a, w);
      expect(r.sound).toBe("wakaʾayy");
      expect(only(r.labels, "waqf-rasm")[0]?.wajh).toEqual({ selected: "ya", options: ["ya"] });
      expect(heard(who, s, a, w, {}, false)).toBe("wakaʾayyin");
    }
    for (const [s, a, w, sound] of [[24, 31, 74, "ʾayyuhā"], [55, 29, 2, "ʾayyuhā"], [43, 48, 1, "yāʾayyuhā"]] as const) {
      const r = stop(s, a, w);
      expect(r.sound).toBe(sound);
      expect(only(r.labels, "waqf-rasm")).toHaveLength(1);
      expect(only(r.labels, "madd-tabii").at(-1)?.counts).toBe(2);
      expect(only(at(who, s, a, w), "waqf-rasm")).toEqual([]);
    }
  });
  it("names both ways of mali and waykaanna (381, 384)", () => {
    for (const [s, a, w, ma, lam] of [[4, 77, 29, "famā", "famāl"], [18, 48, 9, "mā", "māl"], [25, 7, 1, "mā", "māl"], [70, 36, 0, "famā", "famāl"]] as const) {
      expect(heard(who, s, a, w)).toBe(ma);
      expect(heard(who, s, a, w, { maLiStop: "lam" })).toBe(lam);
      expect(only(at(who, s, a, w, { stop: true }), "waqf-rasm")[0]).toMatchObject({ confidence: "flagged", wajh: { selected: "ma", options: ["ma", "lam"] } });
    }
    expect(heard(who, 28, 82, 6)).toBe("waykaʾann");
    expect(heard(who, 28, 82, 6, { waykaannaStop: "kaf" })).toBe("wayk");
    expect(only(at(who, 24, 33, 23, { stop: true }), "waqf-rasm")).toEqual([]); // min mali llah: a noun
  });
  it("sounds or drops the written last alif (969, 1093 to 1095)", () => {
    for (const [s, a, w, sound, way] of [[76, 4, 3, "salāsilā", "alif"], [76, 15, 7, "qawārīrā", "alif"], [76, 16, 0, "qawārīr", "no-alif"], [33, 10, 15, "lẓẓunūn", "no-alif"], [33, 66, 10, "lrrasūl", "no-alif"], [33, 67, 7, "lssabīl", "no-alif"]] as const) {
      const r = stop(s, a, w);
      expect(r.sound).toBe(sound);
      expect(only(r.labels, "waqf-rasm")[0]?.wajh?.selected, sound).toBe(way);
    }
    expect(only(at(who, 33, 4, 26, { stop: true }), "waqf-rasm")).toEqual([]);
  });
});

describe.skipIf(!corpusPresent).each(["duri", "susi"] as const)("every stop by the script in the text, %s", (who) => {
  it("each open ta, ka-ayyin, ayyuha and mali", () => {
    const seen: Record<string, number> = { ha: 0, ta: 0, ya: 0, alif: 0, ma: 0 }, wrong: string[] = [];
    const noun = /(?:raḥma|niʿma|sunna|mraʾa|laʿna|maʿṣiya|baqiyya|qurra|fiṭra|šajara|janna|^bna|kalima|ġayāba|ṯamara|bayyina)t[aiu]n?$/u;
    // What else ends in a moving ta after a short fatha: the still ta of a verb
    // before a connecting hamza, and two verbs.
    const verb = (text: string, next: string) => /ati$/u.test(text) && /^[^aiuāīūēǣ]{2}/u.test(next) || /^(?:sakata|lʿanata)$/u.test(text);
    for (const { sura_no: s, aya_no: a } of verses[who]) {
      const words = soundedWords(readingOf(who, s, a)), letters = tokenize(corpora![who].get(s, a)!, { profile: "kfgqpc" }).words;
      for (const { index, text } of words) {
        const open = letters[index]!.letters.at(-1)!.base === 0x062a, next = words[index + 1]?.text ?? "";
        const want = open && /ʾabati$/u.test(text) ? "ta" : open && noun.test(text) ? "ha" : open && /^(?:lllāta|marḍāt[ai]|walāta|hayhāta)$/u.test(text) || text === "ḏāta" && /^bahjatin/u.test(next) ? "ta"
          : /kaʾayyin$/u.test(text) ? "ya" : /^(?:yā)?ʾayyuha$/u.test(text) ? "alif" : /^(?:fa)?māli$/u.test(text) && /^(?:hāḏā|hāʾul|llaḏīna)/u.test(next) ? "ma" : undefined;
        if (!want) { if (open && /[^āēǣ]at[aiu]n?$/u.test(text) && !verb(text, next)) wrong.push(`${s}:${a}:${index} ${text} is in no class`); continue; }
        seen[want]!++;
        const sound = heard(who, s, a, index), entry = at(who, s, a, index, { stop: true }).filter((x) => x.rule === "waqf-ta-maftuha" || x.rule === "waqf-rasm");
        const right = { ha: /ah$/u, ta: /[aā]t$/u, ya: /kaʾayy$/u, alif: /ʾayyuhā$/u, ma: /mā$/u }[want]!.test(sound);
        if (!right || entry.length !== 1 || entry[0]!.wajh?.selected !== want) wrong.push(`${s}:${a}:${index} ${text} ${want} ${sound} ${entry.map((x) => x.wajh?.selected).join()}`);
      }
    }
    expect(wrong).toEqual([]);
    // Ha: the 41 places of al-Jazariyyah 94 to 99 (raḥmat 7, niʿmat 11, sunnat 5, imraʾat 7, laʿnat 2, maʿṣiyat 2,
    // and one each of six others), and seven he reads in the singular: kalimat 3, ghayābat 2, bayyinat, thamarat.
    // Ta: yā abati 8, marḍāt 4, hayhāt 2, al-lāt, dhāta bahja, wa-lāta (379, 380).
    expect(seen).toEqual({ ha: 48, ta: 17, ya: 7, alif: 3, ma: 4 });
  }, 60_000);
});

describe.skipIf(!corpusPresent)("hamza: every place has its ways and its label", () => {
  it.each(["duri", "susi"] as const)("a question before the article has an alif of six or is softened, %s (192 to 194, 751)", (who) => {
    for (const [s, a, w, softened] of [[6, 144, 9, "ʾa°lḏḏakarayni"], [6, 145, 7, "ʾa°lḏḏakarayni"], [10, 51, 6, "ʾa°lʾāna"], [10, 91, 0, "ʾa°lʾāna"], [10, 59, 13, "ʾa°lllahu"], [27, 61, 8, "ʾa°lllahu"], [10, 81, 7, "ʾa°lssiḥru"]] as const) {
      const first = at(who, s, a, w), second = at(who, s, a, w, { change: { interrogativeWasl: "tashil" } });
      expect(only(first, "hamzatayn-kalima")[0]?.wajh).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
      expect(first.find((x) => x.rule.startsWith("madd-lazim"))?.counts, `${s}:${a}`).toBe(6);
      expect(heard(who, s, a, w, { interrogativeWasl: "tashil" }, false)).toBe(softened);
      expect(second.some((x) => x.rule.startsWith("madd-lazim"))).toBe(false);
    }
  });
  it("al-Susi: every still hamza that became a long vowel is named (214 to 221, 223)", () => {
    expect(heard("susi", 49, 14, 19, {}, false)).toBe("yālitkum"); // Hafs has no hamza here
    expect(only(at("susi", 49, 14, 19), "ibdal-hamzah")).toHaveLength(1);
    expect(only(at("duri", 49, 14, 19), "ibdal-hamzah")).toEqual([]);
    let named = 0;
    const missing: string[] = [];
    for (const { sura_no: s, aya_no: a } of verses.susi) {
      const replaced = readingOf("susi", s, a).items.flatMap((i) => i.kind === "vowel" && i.cause === "hamza-replacement" ? [i.origin.range[0]] : []);
      if (!replaced.length) continue;
      const labels = new Set(annotateVerse(s, a, { corpus: corpora!.susi, riwayah: PARAMS.susi }).annotations.filter((x) => x.rule === "ibdal-hamzah").map((x) => x.range[0]));
      for (const start of replaced) if (labels.has(start)) named++; else missing.push(`${s}:${a}`);
    }
    expect(missing).toEqual([]);
    expect(named).toBeGreaterThan(1000);
  }, 60_000);
  it("the hamza that he replaces against Hafs is named for both (852, 862, 977, 1097)", () => {
    for (const [s, a, w] of [[18, 90, 4], [21, 95, 4], [34, 14, 12], [19, 18, 5], [77, 11, 2]] as const)
      for (const who of ["duri", "susi"] as const) expect(only(at(who, s, a, w), "ibdal-hamzah"), `${s}:${a}`).toHaveLength(1);
  });
  // Al-Ghayth I 142 to 143 on Al Imran 66: al-Susi goes with the first way of
  // Qalun only, al-Duri with all three; ha is never longer than the munfasil.
  it("ha antum has two counts beside two, and two or four beside four", () => {
    for (const [s, a] of [[3, 65], [3, 119], [4, 108], [47, 39]] as const) {
      const ways = (who: Who, change: Partial<RiwayahParams> = {}) => only(at(who, s, a, 0, { change }), "madd-munfasil")[0];
      expect(ways("susi")).toMatchObject({ counts: 2, wajh: { options: ["2 ḥarakāt"] } });
      expect(ways("duri")).toMatchObject({ counts: 2, wajh: { selected: "2 ḥarakāt", options: ["2 ḥarakāt", "4 ḥarakāt"] } });
      expect(ways("duri")?.tahrirat).toMatch(/2 counts hā antum has 2; with one of 4 it has 4 or 2/u);
      expect(ways("susi")?.tahrirat).toBeUndefined();
      expect(ways("duri", { maddMunfasil: 4 })).toMatchObject({ counts: 4, wajh: { options: ["2 ḥarakāt", "4 ḥarakāt"] } });
      expect(ways("duri", { maddMunfasil: 4, haAntum: 2 })?.counts).toBe(2);
      expect(() => ways("duri", { haAntum: 4 })).toThrow(/not longer than the munfaṣil/u);
    }
  });
  it.each(["duri", "susi"] as const)("no letter of a two-hamza word that sounds is called silent, %s", (who) => {
    const wrong: string[] = [];
    let pairs = 0;
    for (const change of [{}, { dammaHamzaFasl: "fasl" }] as const) for (const { sura_no: s, aya_no: a } of verses[who]) {
      if (change.dammaHamzaFasl && ![3, 38, 43, 54].includes(s)) continue;
      const list = annotateVerse(s, a, { corpus: corpora![who], riwayah: { ...PARAMS[who], ...change } }).annotations;
      for (const h of only(list, "hamzatayn-kalima")) { pairs++; if (only(list, "silent").some((x) => x.range[0] >= h.range[0] && x.range[1] <= h.range[1])) wrong.push(`${s}:${a}`); }
    }
    expect(wrong).toEqual([]);
    expect(pairs).toBeGreaterThan(85);
  }, 60_000);
});

describe.skipIf(!corpusPresent)("the weight of ra at a stop", () => {
  it("is light alone after a still ya", () => {
    for (const [s, a, w, sound] of [[22, 76, 43, "lnnaṣīr"], [31, 33, 26, "ḫabīr"], [5, 122, 10, "qadīr"]] as const) {
      expect(heard("duri", s, a, w)).toBe(sound);
      const list = at("duri", s, a, w, { stop: true });
      expect(only(list, "ra-tafkhim"), `${s}:${a}:${w}`).toEqual([]);
      expect(only(list, "ra-tarqiq")[0]?.wajh).toBeUndefined();
    }
  });
});

describe.skipIf(!corpusPresent)("letters the script writes small, twice or not at all", () => {
  it.each(["duri", "susi"] as const)("a long i on the small high ya has its length, joined and stopped, %s", (who) => {
    let places = 0;
    for (const { sura_no: s, aya_no: a } of verses[who]) {
      const chars = [...corpora![who].get(s, a)!];
      if (!chars.includes("\u06e7")) continue;
      for (const item of readingOf(who, s, a).items) {
        if (item.kind !== "vowel" || item.length !== "long" || !chars.slice(...item.origin.range).includes("\u06e7")) continue;
        places++;
        const madd = (stop: boolean) => at(who, s, a, item.origin.word, { stop }).filter((x) => x.range[0] === item.origin.range[0] && x.rule.startsWith("madd-"));
        // Al-Susi merges the mim of Ibrahim in some places, and the long i then has six.
        expect(madd(false).map((x) => x.counts), `${s}:${a}`).toEqual([madd(false)[0]?.rule === "madd-arid-lissukun" && who === "susi" ? 6 : 2]);
        expect(madd(true).map((x) => [x.rule, x.counts]), `${s}:${a}`).toEqual([["madd-arid-lissukun", 6]]);
      }
    }
    expect(places).toBeGreaterThan(30);
  });
  it("two like letters in one word merge (al-Nashr II 19)", () => {
    for (const who of ["duri", "susi"] as const) for (const [s, a, w, sound] of [[4, 77, 2, "yudrikkumu"], [16, 76, 15, "yuwajjihhu"], [24, 33, 40, "yukrihhunna"]] as const) {
      expect(heard(who, s, a, w, {}, false)).toBe(sound);
      expect(only(at(who, s, a, w), "idgham-mithlayn"), sound).toHaveLength(1);
    }
  });
  it("the still waw of aw merges into the next and is no long vowel (276)", () => {
    for (const who of ["duri", "susi"] as const) {
      const list = at(who, 83, 3, 2);
      expect(heard(who, 83, 3, 2, {}, false)).toBe("ʾaw");
      expect(only(list, "idgham-mithlayn")).toHaveLength(1);
      expect(list.some((x) => x.rule.startsWith("madd-") || x.rule === "silent")).toBe(false);
      expect(only(at(who, 83, 3, 2, { stop: true }), "idgham-mithlayn")).toEqual([]);
    }
  });
  it("yardahu has two ways for al-Duri and one for al-Susi (164, 165)", () => {
    expect(only(at("duri", 39, 8, 12), "qasr-ha-kinayah")[0]?.wajh).toEqual({ selected: "sukun", options: ["sukun", "sila"] });
    expect(only(at("duri", 39, 8, 12, { change: { yardahuHa: "sila" } }), "sila-ha-kinayah").map((x) => x.wajh)).toEqual([{ selected: "sila", options: ["sukun", "sila"] }]);
    expect(only(at("susi", 39, 8, 12), "qasr-ha-kinayah")[0]?.wajh).toEqual({ selected: "sukun", options: ["sukun"] });
  });
  it("ta'manna: the seat of the hamza is no silent letter", () => {
    for (const [who, w] of [["duri", 5], ["susi", 4]] as const) expect(only(at(who, 12, 11, w), "silent")).toEqual([]);
  });
  it("aadan al-ula: the length stands on the waw that is sounded", () => {
    for (const who of ["duri", "susi"] as const) {
      const text = [...corpora![who].get(53, 49)!], list = at(who, 53, 49, 3);
      expect(only(list, "madd-tabii").map((x) => text[x.range[0]])).toContain("و");
      expect(only(list, "silent").map((x) => text[x.range[0]])).toEqual(["ا"]);
    }
  });
  it("the alif of hudan at a stop is the word's own (337, 338), that of tayyiban is not", () => {
    for (const [s, a, w] of [[2, 1, 6], [30, 38, 3], [34, 18, 7], [28, 36, 10]] as const) {
      expect(only(at("duri", s, a, w, { stop: true }), "madd-iwad"), `${s}:${a}`).toEqual([]);
      expect(only(at("duri", s, a, w, { stop: true }), "madd-tabii").at(-1)?.counts).toBe(2);
    }
    expect(only(at("duri", 2, 167, 7, { stop: true }), "madd-iwad")).toHaveLength(1); // tayyiban
  });
});

describe.skipIf(!corpusPresent)("an explanation says what is sounded", () => {
  const says = (who: Who, s: number, a: number, w: number, rule: Annotation["rule"], change: Partial<RiwayahParams> = {}) => only(at(who, s, a, w, { change }), rule).map((x) => x.derivation).join(" / ");
  it("gives the length that is read, not that of Hafs", () => {
    for (const { sura_no: s, aya_no: a } of verses.susi.slice(0, 400)) for (const x of annotateVerse(s, a, { corpus: corpora!.susi, riwayah: PARAMS.susi, mode: "stop" }).annotations) {
      if (["madd-munfasil", "madd-muttasil"].includes(x.rule)) expect(x.derivation).toContain(`${x.counts} counts`);
      expect(x.derivation).not.toMatch(/4–5|soften-|replace-w|replace-y/u);
    }
  });
  it("tells the great merger from a stop, and an inclined ra from one with kasra", { timeout: 60_000 }, () => {
    expect(says("susi", 2, 29, 1, "madd-arid-lissukun")).toContain("great merger");
    expect(says("duri", 6, 93, 10, "ra-tarqiq")).toContain("inclined");
    for (const { sura_no: s, aya_no: a } of verses.duri) for (const item of readingOf("duri", s, a).items) if (item.kind === "vowel" && item.quality === "imala" && item.length === "short") {
      const ra = annotateVerse(s, a, { corpus: corpora!.duri, riwayah: PARAMS.duri }).annotations.find((x) => x.rule === "ra-tarqiq" && x.range[0] === item.origin.range[0]);
      if (ra) expect(ra.derivation, `${s}:${a}`).toContain("inclined");
    }
    expect(says("duri", 4, 77, 13, "sila-ha-kinayah")).not.toMatch(/Barrī/u);
    expect(says("susi", 2, 54, 8, "lam-jalalah-tarqiq", { jalalahAfterImala: "tarqiq" })).toContain("inclined");
  });
});
