import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import type { RiwayahParams } from "../src/riwayah.js";
import { soundedWords } from "../src/riwayat/abu-amr/stream.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { breathe, corpora, corpusPresent, PARAMS, readingOf, verses } from "./abu-amr-harness.js";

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
  it("each open ta, ka-ayyin, ayyuha and mali", async () => {
    const seen: Record<string, number> = { ha: 0, ta: 0, ya: 0, alif: 0, ma: 0 }, wrong: string[] = [];
    const noun = /(?:raḥma|niʿma|sunna|mraʾa|laʿna|maʿṣiya|baqiyya|qurra|fiṭra|šajara|janna|^bna|kalima|ġayāba|ṯamara|bayyina)t[aiu]n?$/u;
    // What else ends in a moving ta after a short fatha: the still ta of a verb
    // before a connecting hamza, and two verbs.
    const verb = (text: string, next: string) => /ati$/u.test(text) && /^[^aiuāīūēǣ]{2}/u.test(next) || /^(?:sakata|lʿanata)$/u.test(text);
    for (const { sura_no: s, aya_no: a } of verses[who]) {
      if (a % 40 === 0) await breathe();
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
    // and one each of seven others), and seven he reads in the singular: kalimat 3, ghayābat 2, bayyinat, thamarat.
    // Ta: yā abati 8, marḍāt 4, hayhāt 2, al-lāt, dhāta bahja, wa-lāta (379, 380).
    expect(seen).toEqual({ ha: 48, ta: 17, ya: 7, alif: 3, ma: 4 });
  }, 60_000);
});
