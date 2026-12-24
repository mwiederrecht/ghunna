import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { SHUBAH, type RiwayahParams } from "../src/riwayah.js";
import { loadRiwayahCorpus, type RiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { SHUBAH_OPTIONS } from "../src/riwayat/shubah/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", present = existsSync(path);
const corpus: RiwayahCorpus | undefined = present ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
type Way = Omit<AnnotateVerseOptions, "corpus" | "riwayah"> & { params?: Partial<RiwayahParams> };

/** The entries on one word, sūrah:āyah:word. */
function word(place: string, { params, ...way }: Way = {}): Annotation[] {
  const [surah, ayah, index] = place.split(":").map(Number) as [number, number, number];
  const { text, annotations } = annotateVerse(surah, ayah, { corpus: corpus!, riwayah: { ...SHUBAH, ...params }, ...way });
  const { start, end } = tokenize(text, { profile: "kfgqpc" }).words[index]!;
  return annotations.filter((a) => a.range[0] >= start && a.range[0] < end);
}
const rules = (place: string, way?: Way) => word(place, way).map((a) => a.rule);
const get = (place: string, rule: string, way?: Way) => word(place, way).find((a) => a.rule === rule);
/** Stop on the word itself. */
const stop = (place: string): Way => ({ stopAt: Number(place.split(":")[2]) });
/** Start on the word itself. */
const start = (place: string): Way => place.endsWith(":0") ? { startFresh: true } : { stopAt: Number(place.split(":")[2]) - 1 };
const count = (list: readonly string[], rule: string) => list.filter((r) => r === rule).length;

describe.skipIf(!present)("Shuʿbah from the outside", () => {
  it("inclines raʾā, both letters (646), and leaves raʾat, raʾaw and tarāʾā open (649)", () => {
    for (const place of ["6:76:4", "11:70:1", "53:18:1", "21:36:1", "96:7:1"]) {
      expect(count(rules(place), "imala-kubra"), place).toBe(2);
      expect(rules(place)).toContain("ra-tarqiq");
      expect(count(rules(place, stop(place)), "imala-kubra"), place).toBe(2);
      expect(count(rules(place, start(place)), "imala-kubra"), place).toBe(2);
    }
    for (const place of ["27:44:5", "10:54:13", "26:61:1", "8:48:16"]) expect(rules(place), place).not.toContain("imala-kubra");
  });
  it("inclines only the rāʾ before a still letter, and the whole word at a stop (648, 649)", () => {
    for (const place of ["6:77:1", "6:78:1", "16:85:1", "16:86:1", "18:53:0", "33:22:1"]) {
      expect(count(rules(place), "imala-kubra"), place).toBe(1);
      expect(rules(place).some((r) => r.startsWith("madd-")), place).toBe(false);
      expect(count(rules(place, stop(place)), "imala-kubra"), place).toBe(2);
      expect(rules(place, stop(place)), place).toContain("madd-badal");
    }
  });
  it("inclines the single words of 309 to 323 and not their neighbours", () => {
    for (const place of ["8:17:11", "9:109:16", "17:72:4", "17:72:8", "17:83:5", "83:14:2"]) {
      expect(rules(place), place).toContain("imala-kubra");
      expect(rules(place, stop(place)), place).toContain("imala-kubra");
      expect(rules(place, start(place)), place).toContain("imala-kubra");
    }
    for (const place of ["20:124:11", "20:125:4", "41:51:5", "13:19:10", "11:41:6"]) expect(rules(place), place).not.toContain("imala-kubra");
  });
  it("inclines suwan and sudan at a stop only (309, 875)", () => {
    for (const place of ["20:58:13", "75:36:4"]) {
      expect(rules(place), place).not.toContain("imala-kubra");
      expect(rules(place, { mode: "stop" }), place).toEqual(expect.arrayContaining(["madd-tabii", "imala-kubra"]));
    }
    expect(rules("20:59:7", { mode: "stop" })).not.toContain("imala-kubra");
  });
  it("inclines adrā with its rāʾ (740) and the opening letters (738 to 740)", () => {
    for (const place of ["10:16:8", "69:3:1", "104:5:1"]) expect(rules(place), place).toEqual(expect.arrayContaining(["imala-kubra", "ra-tarqiq"]));
    expect(rules("21:109:7")).not.toContain("imala-kubra");
    for (const [place, n] of [["10:1:0", 1], ["13:1:0", 1], ["19:1:0", 2], ["20:1:0", 2], ["26:1:0", 1], ["27:1:0", 1], ["36:1:0", 1], ["40:1:0", 1], ["42:1:0", 1], ["42:2:0", 0], ["38:1:0", 0], ["2:1:0", 0]] as const)
      expect(count(rules(place), "imala-kubra"), place).toBe(n);
  });
  it("merges akhadhtu (283) and keeps ʿudhtu, nabadhtuhā and labithta clear (279, 282)", () => {
    for (const place of ["2:51:6", "18:77:21", "35:26:1", "23:110:0"]) for (const way of [{}, stop(place), start(place)])
      expect(get(place, "idgham-riwayah", way), place).toMatchObject({ idghamFamily: "mutajanisayn", citation: { lines: [283] } });
    for (const place of ["40:27:3", "20:96:11", "2:259:24"]) {
      expect(rules(place), place).toContain("izhar-riwayah");
      expect(rules(place), place).not.toContain("idgham-riwayah");
    }
  });
  it("merges the nūn of yā sīn and nūn into wāw (281), unless he stops there", () => {
    for (const place of ["36:1:0", "68:1:0"]) expect(rules(place), place).toContain("idgham-bighunnah");
    expect(rules("36:1:0", { mode: "stop" })).not.toContain("idgham-bighunnah");
    expect(rules("68:1:0", { stopAt: 0 })).not.toContain("idgham-bighunnah");
    expect(rules("36:2:0")).toContain("idgham-bighunnah");
    expect(rules("36:2:0", { startFresh: true })).not.toContain("idgham-bighunnah");
  });
  it("does not pause where Ḥafṣ does (830, 831)", () => {
    expect(rules("75:27:1")).toContain("idgham-bila-ghunnah");
    expect(rules("83:14:1")).toContain("idgham-riwayah");
    expect(rules("18:1:10")).toContain("ikhfa-haqiqi");
    for (const place of ["75:27:1", "83:14:1", "18:1:10", "36:52:5"]) expect(rules(place), place).not.toContain("sakt");
    expect(rules("75:27:1", { stopAt: 1 })).not.toContain("idgham-bila-ghunnah");
    // māliyah halaka is no pause of Ḥafṣ's own: all readers have both ways (276).
    expect(get("69:28:3", "sakt")?.wajh).toEqual({ selected: "sakt", options: ["sakt", "idgham"] });
  });
  it("stills or shortens the pronoun hāʾ of 159 to 162 and links the others", () => {
    for (const place of ["3:75:7", "4:115:13", "4:115:16", "42:20:14", "24:52:6", "25:69:6", "7:111:1", "27:28:3"]) expect(rules(place), place).not.toContain("sila-ha-kinayah");
    for (const place of ["2:26:29", "20:75:1", "99:7:5", "18:2:5"]) {
      expect(rules(place), place).toContain("sila-ha-kinayah");
      expect(rules(place, stop(place)), place).not.toContain("sila-ha-kinayah");
    }
    expect(rules("39:7:12")).toContain("qasr-ha-kinayah");
  });
  it("rounds the lips at ladnihī (832) and ladnī (847)", () => {
    expect(get("18:2:5", "ishmam-vowel")?.wajh).toEqual({ selected: "ishmam", options: ["ishmam"] });
    expect(get("18:76:11", "ishmam-vowel")?.wajh).toEqual({ selected: "ishmam", options: ["ishmam", "ikhtilas"] });
    expect(rules("18:76:11")).toContain("qalqalah-sughra");
    expect(rules("18:76:11", { params: { ladunni: "ikhtilas" } })).not.toContain("qalqalah-sughra");
    expect(rules("18:65:11")).not.toContain("ishmam-vowel");
  });
  it("starts iʾtūnī with a long yāʾ, and other changed verbs with their own vowel", () => {
    for (const place of ["18:96:0", "18:96:15"]) {
      expect(get(place, "madd-badal", start(place)), place).toMatchObject({ counts: 2 });
      expect(rules(place), place).not.toContain("madd-badal");
    }
    const vowel = (place: string, params: Partial<RiwayahParams> = {}) => get(place, "hamzat-wasl", { ...start(place), params })?.derivation.split(" ").at(-1);
    expect(["5:107:11", "24:55:11", "40:46:8", "58:11:15"].map((p) => vowel(p))).toEqual(["ḍammah", "ḍammah", "ḍammah", "ḍammah"]);
    expect(vowel("58:11:15", { unshuzu: "kasr" })).toBe("kasrah");
    expect(vowel("18:96:0")).toBe("kasrah");
  });
  it("opens his possessive yāʾs in connection only, and stills those of Ḥafṣ", () => {
    for (const place of ["2:124:17", "61:6:21", "43:68:0"]) {
      expect(get(place, "ya-idafah")?.wajh?.selected, place).toBe("fath");
      expect(get(place, "ya-idafah", stop(place))?.wajh?.selected, place).toBe("sukun");
      expect(rules(place, stop(place)), place).toContain("madd-tabii");
    }
    for (const place of ["5:28:8", "10:72:7", "11:29:6"]) expect(get(place, "madd-munfasil")?.counts, place).toBe(4);
    for (const place of ["2:125:17", "109:6:2", "20:18:9"]) expect(get(place, "ya-idafah")?.wajh?.selected, place).toBe("sukun");
  });
  it("leaves the yāʾ out of ātāni (429), joined and stopped", () => {
    expect(rules("27:36:7")).toEqual(["madd-badal", "madd-tabii"]);
    expect(rules("27:36:7", { stopAt: 7 })).toEqual(["madd-badal", "madd-arid-lissukun", "waqf-vowel"]);
  });
  it("sounds the alif of al-ẓunūnā joined (969), and drops the alifs that are read at a stop only", () => {
    for (const place of ["33:10:15", "33:66:10", "33:67:7"]) for (const way of [{}, { mode: "stop" as const }]) expect(count(rules(place, way), "madd-tabii"), place).toBe(2);
    for (const place of ["18:38:0", "2:258:20", "18:34:7", "109:4:1"]) {
      expect(rules(place), place).toContain("silent");
      expect(rules(place).filter((r) => r === "madd-munfasil"), place).toEqual([]);
      expect(rules(place, stop(place)).filter((r) => r === "silent"), place).toEqual([]);
      expect(rules(place, stop(place)), place).toContain("madd-tabii");
    }
  });
  it("gives salāsilan and qawārīran tanwīn, and an alif at the stop (1093 to 1095)", () => {
    for (const [place, joined] of [["76:4:3", "idgham-bighunnah"], ["76:15:7", "ikhfa-haqiqi"], ["76:16:0", "idgham-bighunnah"]] as const) {
      expect(rules(place), place).toContain(joined);
      expect(rules(place, place === "76:15:7" ? { mode: "stop" } : stop(place)), place).toContain("madd-iwad");
    }
  });
  it("hears no long vowel in a verb that ends in an open wāw before its silent alif", () => {
    for (const place of ["47:31:6", "2:237:17", "13:30:9", "18:14:11", "30:39:4"]) {
      const last = word(place).filter((a) => a.rule.startsWith("madd-") && /[وا]/u.test(a.trigger.letters));
      expect(last, place).toEqual([]);
      expect(rules(place), place).toContain("silent");
      expect(rules(place, stop(place)), place).toContain("madd-tabii");
    }
  });
  it("keeps the long wāw of masʾūlūna and the still yāʾ of bi-aydin", () => {
    expect(rules("37:24:2")).toEqual(["madd-badal", "madd-tabii"]);
    for (const place of ["2:5:0", "3:18:8", "5:100:11", "65:4:14"]) expect(rules(place), place).toContain("silent");
    expect(count(rules("51:47:2"), "silent")).toBe(1);
    expect(rules("51:47:2", { stopAt: 2 })).toContain("madd-lin");
  });
  it("sounds both hamzahs, and the lām of the Name by the vowel before it", () => {
    for (const place of ["7:123:2", "41:44:8", "68:14:0", "7:81:0", "56:66:0"]) expect(rules(place).some((r) => /hamzatayn|tashil/u.test(r)), place).toBe(false);
    expect(rules("48:10:21")).toContain("lam-jalalah-tarqiq");
    expect(rules("48:10:21", { stopAt: 20 })).toContain("lam-jalalah-tafkhim");
    for (const place of ["6:143:9", "10:51:6", "27:59:8"]) expect(get(place, "hamzatayn-kalima")?.wajh, place).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
    expect(rules("10:51:6", { params: { interrogativeWasl: "tashil" } })).not.toContain("madd-lazim-kalimi-mukhaffaf");
  });
  it("follows his vowels in the weight of rāʾ and in the length before a hamzah", () => {
    for (const place of ["3:15:18", "41:29:4", "77:6:2", "18:19:22"]) expect(rules(place), place).toContain("ra-tafkhim");
    expect(rules("5:16:5")).toContain("ra-tarqiq");
    for (const place of ["2:98:7", "3:37:8", "17:7:11", "24:35:15", "34:52:5"]) expect(get(place, "madd-muttasil")?.counts, place).toBe(4);
    expect(rules("3:37:8").filter((r) => r === "madd-munfasil")).toEqual([]);
  });
  it("gives length first at a stop, then the middle, short last (176, 180, 181: for all)", () => {
    for (const [place, rule] of [["1:2:3", "madd-arid-lissukun"], ["106:4:6", "madd-lin"]] as const) {
      const found = get(place, rule, stop(place));
      expect(found?.counts, place).toBe(6);
      expect([found?.wajh?.selected, ...found?.wajh?.options ?? []].map((way) => way?.[0]), place).toEqual(["6", "6", "4", "2"]);
    }
  });
  it("names both ways of a word, the preferred first, and reads the chosen one", () => {
    const places: Partial<Record<keyof RiwayahParams, readonly [string, string][]>> = {
      nimma: [["2:271:3", "idgham-riwayah"], ["4:58:17", "idgham-riwayah"]], annaha: [["6:109:16", "farsh"]], bais: [["7:165:14", "farsh"]],
      ladunni: [["18:76:11", "ishmam-vowel"]], atuni: [["18:96:15", "farsh"]], munshaat: [["55:24:2", "farsh"]], unshuzu: [["58:11:15", "farsh"], ["58:11:16", "farsh"]],
      interrogativeWasl: [["6:144:7", "hamzatayn-kalima"]], taamanna: [["12:11:5", "taamanna"]], nakhluqkum: [["77:20:1", "idgham-riwayah"]], maliyahHa: [["69:28:3", ""]],
      raFirq: [["26:63:10", ""]], raMisrStop: [["12:21:4", ""]], raQitrStop: [["34:12:9", ""]], raZaidahStop: [["89:4:2", ""], ["11:81:8", ""], ["20:77:5", ""]],
      fawatihAyn: [["19:1:0", ""], ["42:2:0", ""]], openingMimNaql: [["3:1:0", ""]], maddArid: [["1:2:3", "madd-arid-lissukun"]], maddLinStop: [["106:4:6", "madd-lin"]],
      maddMuttasilStop: [["2:19:3", "madd-muttasil"]], stopVowel: [["1:5:3", "waqf-vowel"]],
    };
    for (const [key, sites] of Object.entries(places) as [keyof RiwayahParams, [string, string][]][]) for (const [place, rule] of sites) {
      const values = SHUBAH_OPTIONS[key]!, stops = /Stop$|stopVowel|maddArid/u.test(key), way: Way = stops ? stop(place) : {};
      const seen = values.map((value) => word(place, { ...way, params: { [key]: value } }));
      expect(new Set(seen.map((s) => JSON.stringify(s))).size, `${key} changes ${place}`).toBe(values.length);
      expect(JSON.stringify(word(place, way)), `${key}: the first is the default`).toBe(JSON.stringify(seen[0]));
      if (rule) expect(seen.map((s) => s.find((a) => a.rule === rule && a.wajh)?.wajh?.options.length), key).toEqual(values.map(() => values.length));
    }
  });
  it("refuses what he does not read, and says why", () => {
    expect(() => word("2:2:0", { params: { maddMunfasil: 2 } })).toThrow(/one way there, 4/u);
    expect(() => word("2:2:0", { params: { mimJam: "sila" } })).toThrow(/another recitation/u);
    expect(() => word("2:2:0", { params: { fawatihAyn: 5 as 4 } })).toThrow("Shuʿbah has fawatihAyn 6 or 4");
    expect(() => word("2:2:0", { params: { surahBoundary: "wasl" } })).toThrow(/surahBoundary/u);
  });
  it("joins two sūrahs with the basmalah in its three ways, and none before Barāʾah (100, 105 to 107)", () => {
    const text = corpus!.get(1, 1)!, end = (surah: number, ayah: number, performance: AnnotateVerseOptions["basmalah"]) =>
      annotateVerse(surah, ayah, { corpus: corpus!, riwayah: SHUBAH, ...(performance ? { basmalah: performance } : {}) });
    const joined = end(112, 4, { text, afterSurah: "join", afterBasmalah: "join" });
    expect(joined.annotations.map((a) => a.rule)).toContain("iqlab");
    expect(joined.basmalah!.annotations.map((a) => a.rule)).not.toContain("madd-arid-lissukun");
    expect(end(112, 4, { text, afterSurah: "stop", afterBasmalah: "stop" }).basmalah!.annotations.map((a) => a.rule)).toContain("madd-arid-lissukun");
    expect(end(112, 4, { text, afterSurah: "stop", afterBasmalah: "join" }).annotations.map((a) => a.rule)).toContain("qalqalah-kubra");
    expect(() => end(112, 4, { text, afterSurah: "join", afterBasmalah: "stop" })).toThrow();
    expect(() => end(8, 75, { text, afterSurah: "stop", afterBasmalah: "stop" })).toThrow(/Barāʾah/u);
    expect(rules("8:75:21", { params: { beforeBaraa: "wasl" } })).toContain("iqlab");
    expect(rules("8:75:21", { params: { beforeBaraa: "sakt" } })).toContain("waqf-vowel");
  });
  it("joins a verse to the next: radmani ʾtūnī (855) and the kasra of tanwīn", () => {
    expect(rules("18:95:11")).not.toContain("izhar-halqi");
    expect(rules("18:95:11", { mode: "stop" })).toContain("madd-iwad");
    expect(rules("112:1:3", { mode: "stop" })).toContain("qalqalah-kubra");
  });
});

describe.skipIf(!present)("the words shown to the reader", () => {
  it("say of every sound what is read", () => {
    const wrong: string[] = [];
    for (const mode of ["continue", "stop"] as const) for (let surah = 1; surah <= 114; surah++) for (let ayah = 1; corpus!.get(surah, ayah) !== undefined; ayah++) {
      const { text, annotations } = annotateVerse(surah, ayah, { corpus: corpus!, riwayah: SHUBAH, mode });
      for (const a of annotations) {
        const at = `${surah}:${ayah} ${mode} ${a.rule}: ${a.derivation}`, chars = [...text].slice(a.range[0], a.range[1]).join("");
        const said = [a.derivation, a.name.english, a.trigger.description].flatMap((t) => [...t.matchAll(/\((\d)(?:–(\d))? counts\)/gu)]);
        if (said.some((m) => m[2] || Number(m[1]) !== a.counts)) wrong.push(at);
        if (!text.includes(a.trigger.letters)) wrong.push(`${at} [${a.trigger.letters}]`);
        const inclined = annotations.some((b) => b.rule === "imala-kubra" && b.range[0] >= a.range[0] && b.range[0] <= a.range[1] + 1);
        if (a.rule === "ra-tarqiq" && inclined && !/incline/u.test(a.derivation) && !chars.includes("ِ")) wrong.push(at);
        if (a.rule === "ra-tarqiq" && /incline/u.test(a.derivation) && !inclined && surah !== 9) wrong.push(at);
        if (a.wajh && !a.wajh.options.includes(a.wajh.selected)) wrong.push(at);
        if (/Ḥafṣ|Qālūn|Nāfiʿ|Warsh|\{|undefined/u.test(a.derivation)) wrong.push(at);
      }
    }
    expect(wrong).toEqual([]);
  }, 60_000);
});
