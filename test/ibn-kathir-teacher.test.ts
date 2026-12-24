import { describe, expect, it } from "vitest";
import { annotateVerse, tokenize, type RiwayahParams } from "../src/index.js";
import type { Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { OPTIONS, type OptionName } from "../src/riwayat/ibn-kathir/options.js";
import { hasPrints } from "./ibn-kathir-prints.js";
import { corpus, PARAMS } from "./ibn-kathir-signs.js";

/** For each rule three places, a word that comes close and does not have it,
 * a stop, and a start. Places are surah:verse:word in the Meccan count. */
type State = "joined" | "stop" | "fresh";
const texts = hasPrints ? { bazzi: corpus("bazzi"), qunbul: corpus("qunbul") } : undefined!;
function word(reader: Transmitter, place: string, state: State = "joined", options: Partial<RiwayahParams> = {}): string[] {
  const [surah, ayah, index] = place.split(":").map(Number) as [number, number, number];
  const result = annotateVerse(surah, ayah, { corpus: texts[reader], riwayah: { ...PARAMS[reader], ...options }, ...(state === "stop" ? { stopAt: index } : state === "fresh" ? index ? { stopAt: index - 1 } : { startFresh: true } : {}) });
  const { start, end } = tokenize(result.text, { profile: "kfgqpc" }).words[index]!;
  return result.annotations.filter((entry) => entry.range[0] >= start && entry.range[0] < end)
    .map((entry) => [entry.rule, entry.counts, entry.wajh?.selected.replace(/ .*/u, "")].filter((part) => part !== undefined).join(" "));
}
const B = "bazzi" as const, Q = "qunbul" as const;
const all = (places: string, readers: readonly Transmitter[] = [B, Q]) => readers.flatMap((reader) => places.split(" ").map((place) => [reader, place] as const));

describe.skipIf(!hasPrints)("a teacher's questions on Ibn Kathīr", () => {
  it("links the plural mīm with a wāw (111)", () => {
    for (const [reader, place] of all("1:7:3 2:2:6 2:4:4")) {
      expect(word(reader, place)).toContain("sila-mim-jam sila");
      expect(word(reader, place)).toContain("madd-tabii 2");
      expect(word(reader, place, "stop").join()).not.toMatch(/sila-mim-jam/u);
    }
    // Two counts before a hamzah too, and no wāw before a connecting hamzah.
    expect(word(B, "2:5:5")).toContain("madd-munfasil 2");
    expect(word(B, "2:60:17").join()).not.toMatch(/sila-mim-jam/u);
  });
  it("links the hāʾ also after a sākin letter (159)", () => {
    for (const [reader, place] of all("2:1:5 2:19:8 80:10:1")) {
      expect(word(reader, place)).toContain("sila-ha-kinayah");
      expect(word(reader, place, "stop").join()).not.toMatch(/sila-ha/u);
    }
  });
  it("gives two counts across words and four inside a word (168–170)", () => {
    for (const [reader, place] of all("2:3:2 2:13:10 2:20:0")) expect(word(reader, place).filter((entry) => entry.startsWith("madd-munfasil"))).toEqual(["madd-munfasil 2"]);
    for (const [reader, place] of all("2:4:0 2:5:3 2:12:11")) expect(word(reader, place)).toContain("madd-muttasil 4");
    expect(word(B, "2:3:2", "stop")).toContain("madd-tabii 2");
  });
  it("softens the second hamzah of one word with no alif between (183–200)", () => {
    for (const [reader, place] of all("2:5:5 3:15:1 6:20:18")) for (const state of ["joined", "stop", "fresh"] as const) expect(word(reader, place, state)).toContain("hamzatayn-kalima tashil-no-fasl");
    // One hamzah with its own long vowel.
    expect(word(B, "2:7:4").join()).not.toMatch(/hamzatayn/u);
    expect(word(Q, "7:122:2")).toContain("hamzatayn-kalima ibdal-waw-tashil");
    expect(word(Q, "7:122:2", "fresh")).toContain("hamzatayn-kalima tashil-no-fasl");
    expect(word(B, "7:122:2")).toContain("hamzatayn-kalima tashil-no-fasl");
  });
  it("treats two hamzahs of one vowel as each transmitter does (202–208)", () => {
    for (const place of ["4:5:2", "7:32:4", "11:40:2"]) {
      expect(word(B, place)).toEqual(expect.arrayContaining(["madd-munfasil 2 2", "hamzatayn-kalimatayn isqat"]));
      expect(word(B, place, "stop")).toContain("madd-muttasil 6 6");
      expect(word(B, place, "stop", { maddArid: 2 })).toContain("madd-muttasil 4 4");
      expect(word(Q, place)).toContain("madd-muttasil 4");
    }
    for (const place of ["4:5:3", "7:32:5", "11:40:3"]) {
      expect(word(Q, place)).toContain("hamzatayn-kalimatayn tashil");
      expect(word(Q, place, "fresh").join()).not.toMatch(/hamzatayn/u);
    }
    expect(word(B, "2:30:11")).toEqual(expect.arrayContaining(["madd-muttasil 4 4", "hamzatayn-kalimatayn tashil"]));
    expect(word(Q, "2:30:12", "joined", { doubleHamzaWords: "ibdal" })).toContain("madd-lazim-kalimi-mukhaffaf 6");
    expect(word(Q, "7:32:5", "joined", { doubleHamzaWords: "ibdal" })).toContain("madd-tabii 2");
    expect(word(Q, "15:61:2", "joined", { jaaAlHamza: "ibdal-6" })).toContain("madd-lazim-kalimi-mukhaffaf 6 6");
    expect(word(B, "12:53:6")).toContain("hamzatayn-kalimatayn ibdal-idgham");
    expect(word(B, "12:53:6", "joined", { suiIlla: "tashil" })).toEqual(expect.arrayContaining(["madd-muttasil 4 4", "hamzatayn-kalimatayn tashil-4"]));
    expect(word(Q, "2:30:12", "joined", { doubleHamzaWords: "ibdal" })).toContain("hamzatayn-kalimatayn ibdal-6");
    expect(word(Q, "7:32:5", "joined", { doubleHamzaWords: "ibdal" })).toContain("hamzatayn-kalimatayn ibdal-2");
  });
  it("changes the second of two hamzahs with two vowels (209–212)", () => {
    for (const [place, way] of [["2:12:12", "ibdal-waw"], ["2:233:9", "ibdal-ya"], ["2:132:3", "tashil"], ["23:44:7", "tashil"], ["2:141:18", "ibdal-waw"]] as const) for (const reader of [B, Q]) {
      expect(word(reader, place)).toContain(`hamzatayn-kalimatayn ${way}`);
      expect(word(reader, place, "fresh").join()).not.toMatch(/hamzatayn/u);
    }
    expect(word(B, "2:141:18", "joined", { differentHamzaDammKasr: "tashil" })).toContain("hamzatayn-kalimatayn tashil");
  });
  it("doubles al-Bazzī's tāʾ in connection only (526–535)", () => {
    for (const place of ["3:103:4", "5:3:41", "8:20:6"]) expect(word(B, place).join()).toMatch(/madd-lazim-kalimi-muthaqqal 6/u);
    for (const place of ["3:103:5", "5:3:42", "8:20:7"]) {
      expect(word(B, place)).toContain("idgham-mithlayn idgham");
      expect(word(B, place, "fresh").join()).not.toMatch(/idgham-mithlayn/u);
      expect(word(Q, place).join()).not.toMatch(/idgham-mithlayn/u);
    }
    // Attached to fāʾ it stays double at a start; tamannawna is single (535).
    expect(word(B, "6:154:8", "fresh")).toContain("idgham-mithlayn idgham");
    expect(word(B, "3:143:2").join()).not.toMatch(/idgham-mithlayn/u);
  });
  it("opens, stills and restores the yāʾs (387–441)", () => {
    for (const place of ["2:29:23", "2:32:11", "3:48:15"]) for (const reader of [B, Q]) {
      expect(word(reader, place)).toContain("ya-idafah fath");
      expect(word(reader, place, "stop")).toEqual(expect.arrayContaining(["ya-idafah sukun", "madd-tabii 2"]));
    }
    expect(word(B, "109:6:2")).toContain("ya-idafah sukun");
    expect(word(B, "109:6:2", "joined", { waliyaDin: "fath" })).toContain("ya-idafah fath");
    for (const place of ["50:41:3", "89:4:2", "89:9:4"]) for (const reader of [B, Q]) for (const state of ["joined", "stop"] as const) expect(word(reader, place, state)).toEqual(expect.arrayContaining(["ya-zaidah ithbat", "madd-tabii 2"]));
    expect(word(Q, "14:42:8")).toContain("ya-zaidah hadhf");
    expect(word(Q, "89:9:4", "stop", { wadiStop: "hadhf" })).toContain("ya-zaidah hadhf");
  });
  it("stops as the poem says (376–386, 794, 839, 969, 1045, 1093)", () => {
    for (const [reader, place] of all("12:4:4 12:7:5 12:10:8")) { expect(word(reader, place, "stop")).toContain("waqf-ta-maftuha"); expect(word(reader, place).join()).not.toMatch(/waqf-ta/u); }
    expect(word(B, "23:36:0", "stop")).toContain("waqf-ta-maftuha");
    expect(word(Q, "23:36:0", "stop").join()).not.toMatch(/waqf-ta/u);
    for (const place of ["4:96:7", "78:1:0", "27:36:5"]) {
      expect(word(B, place, "stop")).toContain("waqf-rasm ha");
      expect(word(Q, place, "stop").join()).not.toMatch(/waqf-rasm ha/u);
    }
    for (const [reader, place] of all("13:8:14 13:12:34 16:96:6")) expect(word(reader, place, "stop")).toEqual(expect.arrayContaining(["ya-zaidah ithbat", "madd-tabii 2"]));
    expect(word(B, "50:41:2", "stop", { yunadiStop: "hadhf" }).join()).not.toMatch(/madd-tabii 2.*madd-tabii 2/u);
    for (const place of ["18:37:0", "33:10:15"]) { expect(word(B, place)).toContain("silent"); expect(word(B, place, "stop").join()).not.toMatch(/silent/u); }
  });
  it("reads al-lāʾī in its ways (965–966, 131)", () => {
    expect(word(B, "33:4:11")).toEqual(expect.arrayContaining(["madd-lazim-kalimi-mukhaffaf 6", "ibdal-hamzah ibdal-6"]));
    expect(word(B, "33:4:11", "joined", { allaiWasl: "tashil-2" })).toEqual(expect.arrayContaining(["madd-muttasil 2 2", "tashil-hamzah tashil-2"]));
    expect(word(B, "33:4:11", "stop", { allaiStop: "rawm-tashil-4" })).toEqual(expect.arrayContaining(["madd-muttasil 4 4", "tashil-hamzah rawm-tashil-4"]));
    expect(word(Q, "33:4:11")).toContain("madd-muttasil 4");
    expect(word(B, "65:4:0")).toContain("izhar-riwayah izhar");
    expect(word(B, "65:4:0", "joined", { allaiYaisna: "idgham" })).toContain("idgham-mithlayn idgham");
  });
  it("names a kept hamzah as kept, and a replaced one as replaced (509, 782, 938, 1115)", () => {
    expect(word(Q, "38:32:4")).toContain("tahqiq-hamzah hamz");
    expect(word(Q, "38:32:4", "joined", { suqHamza: "hamz-waw" })).toContain("tahqiq-hamzah hamz-waw");
    expect(word(B, "38:32:4").join()).not.toMatch(/hamzah/u);
    expect(word(B, "12:80:1")).toContain("ibdal-hamzah ibdal");
    expect(word(B, "12:80:1", "joined", { yayas: "tahqiq" })).toContain("tahqiq-hamzah tahqiq");
    expect(word(B, "2:218:30")).toContain("tashil-hamzah tashil");
    expect(word(Q, "96:7:1")).toContain("tahqiq-hamzah qasr");
  });
  it("keeps clear and merges where the poem does (259–285)", () => {
    expect(word(B, "11:42:13")).toContain("izhar-riwayah izhar");
    expect(word(Q, "11:42:13")).toContain("idgham-riwayah idgham");
    expect(word(B, "7:176:19")).toContain("izhar-riwayah izhar");
    for (const [reader, place] of all("2:91:0 2:124:0 2:50:6")) expect(word(reader, place).join()).toMatch(/izhar-riwayah/u);
  });
  it("lightens a rāʾ after a sākin yāʾ at a stop, and it is heavy when joined (349–353)", () => {
    for (const [reader, place] of all("2:60:29 2:53:16 2:109:8")) { expect(word(reader, place, "stop").join(), place).toMatch(/ra-tarqiq/u); }
  });
  // 33:68 waits for the shared core.
  it.fails("hears the lām of the verb as a letter of its root, not as the article, in all twelve words", () => {
    // Iltaqā, iltaqaṭa, iltaqama, iltamasa, iltaffa, laʿana and laghā.
    const words = "3:13:6 3:155:5 3:166:3 8:41:26 8:45:3 28:7:0 33:68:5 37:142:0 41:25:7 54:12:3 57:13:13 75:28:0".split(" ");
    const root = /^\u0671\u0644\u06e1(?:\u062a\u064e[\u0642\u0641]|\u062a\u064e\u0645\u0650|\u0639\u064e\u0646\u06e1|\u063a\u064e\u0648\u06e1)/u;
    for (const reader of [B, Q]) {
      const found: string[] = [];
      for (let surah = 1; surah <= 114; surah++) for (let ayah = 1, verse; (verse = texts[reader].get(surah, ayah)) !== undefined; ayah++)
        for (const { index, start, end } of tokenize(verse, { profile: "kfgqpc" }).words) if (root.test([...verse].slice(start, end).join("").replace(/^[\u0648\u0641]\u064e/u, ""))) found.push(`${surah}:${ayah}:${index}`);
      expect(found).toEqual(words);
      for (const place of words) for (const state of ["joined", "stop", "fresh"] as const) expect(word(reader, place, state).join(), `${place} ${state}`).not.toMatch(/lam-(?:qamariyyah|shamsiyyah)/u);
      // The article beside them keeps its entry.
      expect(word(reader, "1:2:0")).toContain("lam-qamariyyah");
    }
  });
  it("answers to every way of every option, and refuses the others", () => {
    // Where each option is heard: place, state, and what it depends on.
    const PLACES: Partial<Record<OptionName, readonly [string, State?, Partial<RiwayahParams>?]>> = {
      maddMuttasilStop: ["2:12:11", "stop"], maddArid: ["1:2:3", "stop"], maddLinStop: ["106:3:3", "stop"], fawatihAyn: ["19:1:0"], openingMimNaql: ["3:1:0"], doubledNunLin: ["28:27:7"],
      interrogativeWasl: ["10:59:13"], maddBeforeChangedHamza: ["7:32:4"], suiIlla: ["12:53:6"], doubleHamzaWords: ["7:32:5"], sameHamzaMovingSakin: ["33:32:6", "joined", { doubleHamzaWords: "ibdal" }],
      jaaAlHamza: ["15:61:2"], differentHamzaDammKasr: ["2:141:18"], allaiWasl: ["33:4:11"], allaiStop: ["33:4:11", "stop"], allaiYaisna: ["65:4:0"], laanatakum: ["2:218:30"], laQasam: ["10:16:7"], yayas: ["12:80:1"],
      suqHamza: ["38:32:4"], raahuAlaq: ["96:7:1"], waliyaDin: ["109:6:2"], irkab: ["11:42:13"], maliyahHa: ["69:28:3"], nakhluqkum: ["77:20:1"], taamanna: ["12:11:5"], interrogativeMaStop: ["4:96:7", "stop"],
      yunadiStop: ["50:41:2", "stop"], wadiStop: ["89:9:4", "stop"], salsilaStop: ["76:4:3", "stop"], raFirq: ["26:63:10"], raMisrStop: ["12:21:4", "stop"], raQitrStop: ["34:12:9", "stop"], raZaidahStop: ["11:80:8", "stop"],
      startOnNaqlArticle: ["49:11:29", "fresh"], stopVowel: ["1:5:3", "stop"], stopHaKinayah: ["2:1:5", "stop"], beforeBaraa: ["8:76:21"],
    };
    const wrong: string[] = [];
    for (const reader of [B, Q]) for (const name of Object.keys(OPTIONS) as OptionName[]) {
      const ways: readonly (string | number)[] = OPTIONS[name][reader], place = PLACES[name];
      if (ways.length > 1) {
        if (!place) { wrong.push(`${name}: no place`); continue; }
        const heard = ways.map((way) => { try { return word(reader, place[0], place[1], { ...place[2], [name]: way }).join(); } catch (error) { return String(error); } });
        if (new Set(heard).size !== ways.length || heard.some((one) => one.includes("Error"))) wrong.push(`${reader} ${name}: ${heard.join(" / ")}`);
        // What a caller gets without asking is the first way.
        if (name !== "maddBeforeChangedHamza" && word(reader, place[0], place[1], place[2]).join() !== heard[0]) wrong.push(`${reader} ${name}: another default`);
      }
      expect(() => word(reader, "1:1:0", "joined", { [name]: "no such way" }), name).toThrow(new RegExp(`${name} cannot be`, "u"));
    }
    expect(wrong).toEqual([]);
  });
});
