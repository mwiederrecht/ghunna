import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import type { RiwayahParams } from "../src/riwayah.js";
import { soundedWords } from "../src/riwayat/abu-amr/stream.js";
import type { Transmitter } from "../src/riwayat/abu-amr/word-readings.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";
import { corpora, corpusPresent, PARAMS, readingOf, verses } from "./abu-amr-harness.js";

/** What a teacher asks: the rule in three places, a place that only looks like
 * one, the word stopped on, and the word started on. Places are surah, verse
 * and word of the text itself, words from 0. */
type Place = readonly [surah: number, ayah: number, word: number];
type Change = Partial<RiwayahParams>;
const annotated = (who: Transmitter, [s, a]: Place, opts: AnnotateVerseOptions = {}, change: Change = {}) =>
  annotateVerse(s, a, { corpus: corpora![who], riwayah: { ...PARAMS[who], ...change }, ...opts });
function entries(who: Transmitter, place: Place, rule: Annotation["rule"], opts: AnnotateVerseOptions = {}, change: Change = {}): Annotation[] {
  const r = annotated(who, place, opts, change), w = tokenize(r.text, { profile: "kfgqpc" }).words[place[2]]!;
  return r.annotations.filter((x) => x.rule === rule && x.range[0] >= w.start && x.range[0] < w.end);
}
const sound = (who: Transmitter, [s, a, w]: Place, opts: { stopAt?: number; mode?: "continue" | "stop" } = {}, change: Change = {}) =>
  soundedWords(readingOf(who, s, a, change, opts), { heard: true }).find((x) => x.index === w)!.text;
const stopped = (p: Place) => ({ stopAt: p[2] }), started = (p: Place) => ({ stopAt: p[2] - 1 });
const BOTH = ["duri", "susi"] as const;

describe.skipIf(!corpusPresent).each(BOTH)("small mergers (255 to 285), %s", (who) => {
  const merges = (p: Place, opts = {}, change: Change = {}) => entries(who, p, "idgham-riwayah", opts, change).some((a) => a.wajh?.selected !== "izhar");
  it.each([
    ["idh into six letters", [[5, 22, 9], [15, 52, 0], [38, 21, 0]], [3, 79, 10]],
    ["qad into eight letters", [[3, 173, 6], [38, 23, 1], [19, 23, 5]], [3, 154, 12]],
    ["the still feminine ta", [[2, 260, 9], [26, 141, 0], [54, 23, 0]], [3, 112, 0]],
    ["hal into the ta of tara only", [[67, 3, 14]], [5, 61, 3]],
    ["ba into fa, yurid thawab", [[4, 73, 16], [3, 145, 11]], [21, 40, 0]],
    ["labithta, labithtum", [[2, 258, 24], [10, 16, 11], [17, 52, 6]], [11, 68, 10]],
    ["ra into lam", [[2, 57, 15], [3, 31, 8], [7, 161, 15]], [3, 31, 0]],
  ] as [string, Place[], Place][])("%s", (_, places, near) => {
    for (const p of places) {
      expect(merges(p), p.join(":")).toBe(true);
      if (!/^(?:labiṯ)/u.test(sound(who, p))) expect(merges(p, stopped(p)), `stop ${p.join(":")}`).toBe(false);
    }
    expect(merges(near), `near ${near.join(":")}`).toBe(false);
  });
  it("the dal of the letter sad in Maryam merges into dhikr, ya sin and nun stay clear (282)", () => {
    const joined = annotated(who, [19, 1, 0]).annotations;
    expect(joined.some((a) => a.rule === "idgham-riwayah" && a.range[0] < 12) || readingOf(who, 19, 1).mergers?.some((m) => m.rule === "idgham-mutajanisayn")).toBe(true);
    expect(entries(who, [36, 1, 0], "idgham-bighunnah")).toEqual([]);
    expect(entries(who, [68, 1, 0], "idgham-bighunnah")).toEqual([]);
  });
});

describe.skipIf(!corpusPresent)("the great merger (116 to 157)", () => {
  const great = (who: Transmitter, p: Place, opts = {}, change: Change = {}) => ["idgham-mithlayn", "idgham-riwayah", "ikhfa-shafawi", "izhar-riwayah"].flatMap((r) => entries(who, p, r as Annotation["rule"], opts, change)).filter((a) => a.wajh && a.citation.lines[0]! < 160 && a.citation.lines[0]! > 115);
  it("al-Susi merges, al-Duri does not, and a stop undoes it", () => {
    for (const [p, alone] of [[[1, 2, 1], "lrraḥīm"], [[2, 29, 1], "qāl"], [[2, 36, 7], "ʾinnah"], [[2, 51, 4], "baʿd"], [[2, 247, 31], "huw"]] as [Place, string][]) {
      expect(great("susi", p), p.join(":")).toHaveLength(1);
      expect(sound("susi", p, {}, { greatMergerVowel: "sukun" })).toBe(alone);
      expect(great("duri", p), p.join(":")).toEqual([]);
      expect(great("susi", p, stopped(p)), p.join(":")).toEqual([]);
    }
  });
  it("lengths, ishmam and rawm follow the vowel and the letter before (155 to 157)", () => {
    expect(great("susi", [2, 29, 1])[0]?.wajh).toEqual({ selected: "sukun", options: ["sukun"] }); // qala rabbuka: fatha
    expect(great("susi", [2, 29, 17])[0]?.wajh?.options).toEqual(["rawm", "sukun", "ishmam"]); // nahnu nusabbihu: after a still ha
    expect(entries("susi", [2, 29, 1], "madd-arid-lissukun")[0]?.wajh?.options).toEqual(["6 ḥarakāt", "4 ḥarakāt", "2 ḥarakāt"]);
    expect(entries("susi", [2, 29, 1], "madd-arid-lissukun", {}, { maddArid: 4, maddLinStop: 4 })[0]?.counts).toBe(4);
  });
  it("keeps apart after tanwin, a doubled letter and the ta of the speaker (120, 121)", () => {
    const words = (s: number, a: number) => readingOf("susi", s, a).greatMergers ?? [];
    expect(words(10, 99).length).toBe(0); // a-fa-anta tukrihu
    expect(words(78, 40).length).toBe(0); // kuntu turaban
  });
  it("bayyata ta'ifatun merges for both (602)", () => {
    for (const who of BOTH) expect(annotated(who, [4, 80, 0]).annotations.some((a) => a.rule === "idgham-riwayah" && a.citation.lines.includes(602)), who).toBe(true);
  });
  it("words with two ways open to the option (123 to 148)", () => {
    expect(great("susi", [12, 9, 6]).concat(great("susi", [12, 9, 7]), great("susi", [12, 9, 5]))[0]?.wajh?.options).toContain("izhar");
    const clear = annotated("susi", [12, 9, 0], {}, { greatMergerNamed: "izhar" }).annotations.filter((a) => a.rule === "izhar-riwayah");
    expect(clear[0]?.wajh?.selected).toBe("izhar");
  });
});

describe.skipIf(!corpusPresent).each(BOTH)("hamzas, %s", (who) => {
  const cross = (p: Place, opts = {}, change: Change = {}) => entries(who, p, "hamzatayn-kalimatayn", opts, change)[0];
  it("same vowel: the first is dropped, and its alif may be short or long (202 to 208)", () => {
    for (const p of [[4, 43, 26], [2, 30, 11], [46, 31, 13]] as Place[]) {
      expect(cross(p)?.wajh, p.join(":")).toEqual({ selected: "isqat", options: ["isqat"] });
      expect(entries(who, p, "madd-munfasil").at(-1)?.wajh?.options).toEqual(["2 ḥarakāt", "4 ḥarakāt"]);
      expect(cross(p, stopped(p))).toBeUndefined();
      expect(sound(who, p, stopped(p))).toMatch(/āʾ$/u);
    }
  });
  it("different vowels: the second is softened or replaced (209 to 212)", () => {
    for (const [p, ways] of [[[2, 132, 3], ["tashil"]], [[2, 12, 12], ["ibdal"]], [[2, 141, 18], ["tashil", "ibdal"]], [[23, 44, 7], ["tashil"]]] as [Place, string[]][]) {
      expect(cross(p)?.wajh?.options, p.join(":")).toEqual(ways);
      expect(cross(p, started(p)), `start ${p.join(":")}`).toBeUndefined();
      expect(sound(who, p, started(p))).toMatch(/^ʾ/u);
    }
    expect(cross([2, 141, 18], {}, { differentHamzaDammKasr: "ibdal" })?.wajh?.selected).toBe("ibdal");
  });
  it("in one word: softened after an alif; no alif in a'immah; both ways before damma (183 to 201)", () => {
    for (const p of [[2, 5, 5], [6, 20, 18], [13, 5, 4]] as Place[]) expect(entries(who, p, "hamzatayn-kalima")[0]?.wajh?.selected).toBe("tashil-fasl");
    for (const p of [[9, 12, 10], [21, 72, 1], [7, 122, 2]] as Place[]) expect(entries(who, p, "hamzatayn-kalima")[0]?.wajh?.options).toEqual(["tashil-no-fasl"]);
    for (const p of [[3, 15, 1], [38, 7, 0], [54, 25, 0]] as Place[]) {
      expect(entries(who, p, "hamzatayn-kalima")[0]?.wajh).toEqual({ selected: "tashil-no-fasl", options: ["tashil-no-fasl", "tashil-fasl"] });
      expect(sound(who, p, {}, { dammaHamzaFasl: "fasl" })).toMatch(/^ʾā°u/u);
    }
    expect(entries(who, [68, 14, 0], "hamzatayn-kalima")).toEqual([]); // an kana: one hamza (187)
  });
  it("al-la'i: a still ya of six, or softened with four or two (965, 966)", () => {
    for (const p of [[33, 4, 11], [58, 2, 11], [65, 3, 0]] as Place[]) {
      expect(sound(who, p)).toMatch(/lāy$/u);
      expect(sound(who, p, stopped(p))).toMatch(/lāy$/u);
      expect(entries(who, p, "tashil-hamzah", {}, { allai: "tashil" })[0]?.wajh).toEqual({ selected: "tashil-4", options: ["ibdal-6", "tashil-4", "tashil-2"] });
      expect(entries(who, p, "tashil-hamzah", stopped(p), { allai: "tashil", maddBeforeChangedHamza: 2 })[0]?.wajh?.selected).toBe("rawm-tashil-2");
    }
  });
});

describe.skipIf(!corpusPresent)("the still hamza of al-Susi (214 to 225)", () => {
  it("becomes the long vowel of what is before it; al-Duri keeps it", () => {
    for (const [p, susi, duri] of [[[2, 2, 1], "yūminūna", "yuʾminūna"], [[2, 22, 8], "fātū", "faʾtū"], [[2, 125, 28], "wabīsa", "wabiʾsa"]] as [Place, string, string][]) {
      expect([sound("susi", p), sound("duri", p)]).toEqual([susi, duri]);
      expect(entries("susi", p, "ibdal-hamzah")).toHaveLength(1);
    }
  });
  it("stays in the named words and where a stop alone stills it (216 to 221)", () => {
    for (const p of [[2, 53, 12], [18, 16, 13], [90, 20, 2]] as Place[]) expect(entries("susi", p, "ibdal-hamzah"), p.join(":")).toEqual([]);
    expect(sound("susi", [2, 53, 12])).toBe("bāriʾkum");
    expect(entries("susi", [4, 43, 26], "ibdal-hamzah", { stopAt: 26 })).toEqual([]);
  });
  it("after a connecting hamza follows the word before, and the start for both", () => {
    expect(sound("susi", [7, 76, 8])).toBe("ūtinā"); // ya salihu 'tina
    expect(sound("susi", [10, 15, 10])).toBe("āti"); // liqaana 'ti
    for (const who of BOTH) expect(sound(who, [7, 76, 8], { stopAt: 7 })).toBe("ītinā");
    expect(sound("duri", [7, 76, 8])).toBe("ʾtinā");
  });
});

describe.skipIf(!corpusPresent).each(BOTH)("inclination (291 to 338), %s", (who) => {
  const way = (p: Place, opts = {}, change: Change = {}) => [...entries(who, p, "imala-kubra", opts, change), ...entries(who, p, "taqlil", opts, change)][0]?.wajh?.selected;
  it("full after ra and before a final ra with kasra, slight on fu'la and the verse ends", () => {
    for (const p of [[3, 126, 4], [6, 93, 10], [69, 2, 1], [2, 38, 6], [2, 33, 12]] as Place[]) expect(way(p), p.join(":")).toBe("imala");
    for (const p of [[2, 53, 2], [13, 30, 4], [20, 2, 3]] as Place[]) expect(way(p), p.join(":")).toBe("taqlil");
    for (const p of [[2, 4, 1], [69, 10, 6]] as Place[]) expect(way(p), p.join(":")).toBeUndefined(); // ala; al-jariya
  });
  it("an-nas with kasra is inclined by al-Duri alone (331)", () => expect(way([2, 7, 1])).toBe(who === "duri" ? "imala" : undefined));
  it("comes back at a stop before a still letter, and with a dropped tanwin (335 to 337)", () => {
    for (const p of [[2, 82, 12]] as Place[]) expect(way(p)).toBe("taqlil");
    expect(way([14, 51, 0], { stopAt: 0 })).toBe("imala");
    expect(way([14, 51, 0])).toBe(who === "susi" ? "imala" : undefined);
    expect(way([2, 281, 69], { stopAt: 69 })).toBe("taqlil");
  });
  it("ya bushraya has three ways, open first (775, 776)", () => {
    const p: Place = [12, 19, verseWord(who, 12, 19, "yābušr")];
    expect(entries(who, p, "imala-kubra")[0]?.wajh).toEqual({ selected: "fath", options: ["fath", "imala", "taqlil"] });
    expect(way(p, {}, { bushraya: "taqlil" })).toBe("taqlil");
  });
});
const verseWord = (who: Transmitter, s: number, a: number, start: string) => soundedWords(readingOf(who, s, a)).find((w) => w.text.startsWith(start))!.index;

describe.skipIf(!corpusPresent).each(BOTH)("pronouns, %s", (who) => {
  it("the plural mim before a connecting hamza: kasra after ha with kasra, else damma (113 to 115)", () => {
    for (const [p, end] of [[[2, 165, 10], "bihimi"], [[4, 42, 8], "bihimi"], [[5, 109, 12], "ʿalayhimi"], [[3, 51, 3], "minhumu"], [[3, 110, 19], "minhumu"]] as [Place, string][]) {
      expect(sound(who, p), p.join(":")).toBe(end);
      expect(sound(who, p, stopped(p))).toBe(end.slice(0, -1));
    }
  });
  it("the ha: still in the named words, linked between moving letters only (158 to 167)", () => {
    for (const [p, s] of [[[3, 74, 7], "yuʾaddih"], [[4, 114, 13], "nuwallih"], [[42, 18, 14], "nuʾtih"], [[24, 50, 6], "wayattaqih"]] as [Place, string][]) expect(sound(who, p).replace("ū", "uʾ")).toBe(s);
    expect(sound(who, [7, 110, 1])).toBe("ʾarjiʾhu");
    expect(sound(who, [25, 69, 6])).toBe("fīhi");
    expect(sound(who, [39, 8, 12])).toBe("yarḍah");
    if (who === "duri") expect(sound(who, [39, 8, 12], {}, { yardahuHa: "sila" })).toBe("yarḍahū");
  });
});

describe.skipIf(!corpusPresent)("every option does what it says, and what cannot stand together is refused with a reason", () => {
  const CASES: readonly (readonly [Transmitter, Change, Place, string, string, "stop"?])[] = [
    ["duri", { barikum: "ikhtilas" }, [2, 53, 12], "ikhtilas", "bāriʾəkum"], ["duri", { barikum: "ikhtilas" }, [2, 66, 6], "ikhtilas", "yaʾmurəkum"],
    ["susi", { nimma: "sukun" }, [2, 270, 3], "sukun", "faniʿmmā"], ["duri", {}, [4, 57, 17], "ikhtilas", "niʿəmmā"],
    ["duri", { akramani: "ithbat" }, [89, 16, 2], "ithbat", "ʾakramanī"], ["susi", {}, [89, 18, 2], "hadhf", "ʾahānani"],
    ["susi", { bashshirIbad: "fath" }, [39, 16, 11], "fath", "ʿibādiya"], ["susi", {}, [39, 16, 11], "hadhf", "ʿibādi"], ["susi", { bashshirIbad: "fath" }, [39, 16, 11], "ithbat", "ʿibādī", "stop"],
    ["duri", { ataniStop: "hadhf" }, [27, 37, 7], "hadhf", "ʾātān", "stop"], ["duri", {}, [27, 37, 7], "ithbat", "ʾātānī", "stop"], ["duri", {}, [27, 37, 7], "fath", "ʾātāniya"],
    ["duri", { taamanna: "ikhtilas" }, [12, 11, 5], "ikhtilas", "taʾmanənā"],
    ["susi", { raBeforeSakin: "fath" }, [14, 51, 0], "fath", "watara"], ["susi", {}, [14, 51, 0], "imala", "watare"],
    ["duri", { tatraStop: "imala" }, [23, 44, 3], "imala", "tatrē", "stop"], ["duri", {}, [23, 44, 3], "fath", "tatrā", "stop"], ["duri", { kiltaStop: "taqlil" }, [18, 32, 14], "taqlil", "kiltǣ", "stop"],
  ];
  it.each(CASES.map((c) => [...c] as [Transmitter, Change, Place, string, string, "stop"?]))("%s %o at %s: %s, %s", (who, change, p, selected, heard, state) => {
    const opts = state === "stop" ? { stopAt: p[2] } : {}, r = annotated(who, p, opts, change), w = tokenize(r.text, { profile: "kfgqpc" }).words[p[2]]!;
    expect(sound(who, p, opts, change)).toBe(heard);
    const named = r.annotations.filter((x) => x.range[0] >= w.start && x.range[0] < w.end && x.wajh?.selected === selected);
    expect(named.length).toBeGreaterThan(0);
  });
  it("three starts on al-ula (230 to 233)", () => {
    for (const [ulaStart, heard] of [["original", "alʾūlǣ"], ["wasl-naql", "alūlǣ"], ["lam-naql", "lūlǣ"]] as const) {
      const p: Place = [53, 49, 3], all = annotated("duri", p, { stopAt: 2 }, { ulaStart }).annotations;
      expect(all.find((x) => x.wajh?.options.includes("lam-naql"))?.wajh?.selected).toBe(ulaStart);
      expect(sound("duri", p, { stopAt: 2 }, { ulaStart })).toBe(heard.replace(/^a/u, ""));
    }
  });
  it("refuses", () => {
    const run = (who: Transmitter, change: Change, p: Place = [2, 30, 11]) => () => annotated(who, p, {}, change);
    expect(run("susi", { maddMunfasil: 4 })).toThrow(/munfaṣil 2/u);
    expect(run("duri", { maddMunfasil: 4, maddBeforeChangedHamza: 2 })).toThrow(/208/u);
    expect(run("duri", { maddMunfasil: 4, maddBeforeChangedHamza: 2, allai: "tashil" }, [33, 4, 11])).toThrow(/208/u);
    expect(run("duri", { haAntum: 4 }, [3, 65, 0])).toThrow(/not longer/u);
    expect(run("duri", { mimJam: "sila" })).toThrow(/one way for mimJam/u);
    expect(run("susi", { saadDhikr: "izhar" })).toThrow(/one way for saadDhikr/u);
    expect(run("duri", { feminineOpenTaStop: "ta" })).toThrow(/one way for feminineOpenTaStop/u);
  });
});

describe.skipIf(!corpusPresent).each(BOTH)("from surah to surah (100 to 107), %s", (who) => {
  const last = (s: number) => verses[who].filter((v) => v.sura_no === s).at(-1)!.aya_no;
  const BASMALAH = "بِسۡمِ اِ۬للَّهِ اِ۬لرَّحۡمَٰنِ اِ۬لرَّحِيمِ";
  it("a pause, a join, or the basmalah in its three ways, at every boundary but one", () => {
    for (let s = 1; s < 114; s++) for (const way of s === 8 ? ["waqf", "sakt", "wasl"] as const : ["sakt", "wasl", "basmalah"] as const) {
      const change: Change = s === 8 ? { beforeBaraa: way as "waqf" } : { surahBoundary: way as "sakt" }, p: Place = [s, last(s), 0];
      expect(annotated(who, p, {}, change).annotations.find((a) => a.rule === "surah-boundary")?.wajh, `${s} ${way}`)
        .toEqual({ selected: way === "basmalah" ? "basmalah-waqf-waqf" : way, options: s === 8 ? ["waqf", "sakt", "wasl"] : ["sakt", "wasl", "basmalah-waqf-waqf", "basmalah-waqf-wasl", "basmalah-wasl-wasl"] });
      if (way === "basmalah") for (const [afterSurah, afterBasmalah] of [["stop", "stop"], ["stop", "join"], ["join", "join"]] as const)
        expect(annotated(who, p, { basmalah: { text: BASMALAH, afterSurah, afterBasmalah } }, change).basmalah?.annotations.length).toBeGreaterThan(5);
      if (way === "wasl") expect(annotated(who, [s + 1, 1, 0], { previousSurahWasl: true }, change).annotations.length).toBeGreaterThan(0);
    }
  }, 60_000);
  it("no basmalah before al-Tawbah, and none that joins the surah and stops", () => {
    const change: Change = { surahBoundary: "basmalah" };
    expect(() => annotated(who, [8, last(8), 0], { basmalah: { text: BASMALAH, afterSurah: "stop", afterBasmalah: "stop" } }, change)).toThrow(/before Barāʾah/u);
    expect(() => annotated(who, [2, last(2), 0], { basmalah: { text: BASMALAH, afterSurah: "join", afterBasmalah: "stop" } }, change)).toThrow(/Invalid basmalah/u);
  });
  it("al-Susi merges the end of al-Ra'd and Ibrahim into a joined basmalah (118)", () => {
    for (const s of [13, 14]) {
      const joined = annotated(who, [s, last(s), 0], { basmalah: { text: BASMALAH, afterSurah: "join", afterBasmalah: "join" } }, { surahBoundary: "basmalah" });
      expect(joined.annotations.some((a) => a.rule === "idgham-mithlayn" && a.range[1] === [...joined.text].length)).toBe(who === "susi");
      expect(joined.basmalah!.annotations.some((a) => a.rule === "idgham-mithlayn" && a.range[0] === 0)).toBe(who === "susi");
    }
  });
  it("a verse end meets the next verse: al-rahim maliki; two hamzas; a dropped long vowel", () => {
    expect(annotated(who, [1, 2, 0]).annotations.some((a) => a.rule === "idgham-mithlayn")).toBe(who === "susi");
    expect(annotated(who, [1, 2, 0], { mode: "stop" }).annotations.some((a) => a.rule === "idgham-mithlayn")).toBe(false);
    expect(annotated(who, [1, 3, 0]).annotations.some((a) => a.rule === "idgham-mithlayn" && a.range[0] === 0)).toBe(who === "susi");
    expect(annotated(who, [1, 3, 0], { startFresh: true }).annotations.some((a) => a.rule === "idgham-mithlayn" && a.range[0] === 0)).toBe(false);
  });
});
