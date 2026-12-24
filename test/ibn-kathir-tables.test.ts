import { IDAFA_RECAPS } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { describe, expect, it } from "vitest";
import { REPEATED_INTERROGATIONS } from "../src/riwayat/ibn-kathir/repeated-interrogation.js";
import { ALLAI, ALLAI_YAISNA } from "../src/riwayat/ibn-kathir/allai.js";
import { SELECTED_FARSH, LIN_LENGTH_DISAGREEMENT } from "../src/riwayat/ibn-kathir/selected-farsh.js";
import { BAZZI_DOUBLED_TA, BAZZI_DISPUTED_TA, BEFORE_DOUBLED_TA } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";
import { CROSS_HAMZAS, CROSS_HAMZA_SPECIALS, BAZZI_LENGTH_PAIRS } from "../src/riwayat/ibn-kathir/cross-hamzas.js";
import { SELECTED_USUL } from "../src/riwayat/ibn-kathir/selected-usul.js";
import { linkingSuffix, linkReading, haVowel } from "../src/riwayat/ibn-kathir/pronouns.js";
import { doubledTa } from "../src/riwayat/ibn-kathir/bazzi-doubled-ta.js";
import { lexicalStop, stoppedMadd } from "../src/riwayat/ibn-kathir/stops.js";
import { crossHamzaWays } from "../src/riwayat/ibn-kathir/cross-hamzas.js";
import { inWordHamzas } from "../src/riwayat/ibn-kathir/in-word-hamzas.js";
import { TAKBIR } from "../src/riwayat/ibn-kathir/takbir.js";

const entry = (id: string) => {
  const item = SELECTED_USUL.find(x => x.id === id);
  if (!item) throw new Error(`missing ${id}`);
  return item;
};

describe("selected Ibn Kathir readings", () => {
  it("records the unnamed remaining readers in the opening farsh", () => {
    for (const [id, lines, reading] of [
      ["bima-kanu-yukadhdhibun", [446], "ya-damma-kaf-fath-dhal-shadda"],
      ["qila-and-related-pure-kasra", [447, 448], "pure-kasra"],
      ["huwa-hiya-prefixed", [449, 450], "huwa-ha-damma-hiya-ha-kasra"],
      ["faazallahuma", [451], "lam-shadda-no-preceding-alif"],
    ] as const) {
      const item = SELECTED_FARSH.find(x => x.id === id)!;
      expect(item.lines).toEqual(lines);
      expect(item.bazzi).toEqual([reading]);
      expect(item.qunbul).toEqual([reading]);
    }
  });
  it("keeps mim sila in connection but not before a sakin or at a stop", () => {
    for (const transmitter of ["bazzi", "qunbul"] as const) {
      expect(entry("mim-jam-moving")[transmitter]).toEqual(["mim-damma-with-waw"]);
      expect(entry("mim-jam-sakin")[transmitter]).toEqual(["mim-damma-without-waw"]);
      expect(entry("mim-jam-stop")[transmitter]).toEqual(["mim-sukun"]);
      expect(entry("ha-kinaya-before-sakin")[transmitter]).toEqual(["short-ha"]);
      expect(entry("ha-kinaya-before-moving")[transmitter]).toEqual(["ha-with-sila"]);
    }
  });
  it("retains transmitter-specific sirat and irkab alternatives", () => {
    expect(entry("sirat").bazzi).toEqual(["sad"]);
    expect(entry("sirat").qunbul).toEqual(["sin"]);
    expect(entry("irkab-maana").bazzi).toEqual(["izhar", "idgham"]);
    expect(entry("irkab-maana").qunbul).toEqual(["idgham"]);
    expect(entry("yuadhdhib-man-baqara").bazzi).toEqual(["izhar"]);
  });
  it("keeps the two-word hamza cases and constrained lengths distinct", () => {
    expect(new Set(CROSS_HAMZAS.map(x => `${x.first}-${x.second}`)).size).toBe(8);
    const same = CROSS_HAMZAS.find(x => x.id === "same-fath")!;
    expect(same.bazzi[0]).toMatchObject({ first: "dropped", second: "realized", precedingCounts: [2, 4] });
    expect(same.qunbul.map(x => x.second)).toEqual(["softened", "alif", "alif"]);
    for (const id of ["same-fath", "same-kasr", "same-damm"]) {
      expect(CROSS_HAMZAS.find(x => x.id === id)!.qunbul.every(x => x.precedingCounts?.[0] === 4)).toBe(true);
    }
    expect(BAZZI_LENGTH_PAIRS.every(x => x.munfasil === 2)).toBe(true);
    expect(CROSS_HAMZA_SPECIALS.find(x => x.id === "jaa-ala")!.ways).toHaveLength(3);
  });
  it("distinguishes the open-ta and hayhat stops and the optional ha", () => {
    expect(entry("feminine-open-ta-stop").bazzi).toEqual(["ha"]);
    expect(entry("feminine-open-ta-stop").qunbul).toEqual(["ha"]);
    expect(entry("hayhat-stop").bazzi).toEqual(["ha"]);
    expect(entry("hayhat-stop").qunbul).toEqual(["ta"]);
    expect(entry("interrogative-ma-stop").bazzi).toEqual(["added-ha", "no-added-ha"]);
    expect(entry("interrogative-ma-stop").qunbul).toEqual(["no-added-ha"]);
  });
  it("keeps the differing stops on salasila and the two qawarir separate", () => {
    const salasila = SELECTED_FARSH.find(x => x.id === "salasila")!;
    expect(salasila.lines).toEqual([1093, 1094, 1095]);
    expect(salasila.bazzi).toEqual(["connected-no-tanwin-stop-no-alif", "connected-no-tanwin-stop-alif"]);
    expect(salasila.qunbul).toEqual(["connected-no-tanwin-stop-no-alif"]);
    const qawarir = SELECTED_FARSH.find(x => x.id === "qawarira-first-second")!;
    expect(qawarir.bazzi).toEqual(["first-tanwin-stop-alif-second-no-tanwin-stop-no-alif"]);
    expect(qawarir.qunbul).toEqual(qawarir.bazzi);
  });
  it("records the repeated-interrogation exception in al-Ankabut", () => {
    expect(REPEATED_INTERROGATIONS).toHaveLength(11);
    expect(REPEATED_INTERROGATIONS.filter(x => x.first === "statement").map(x => x.surah)).toEqual([29]);
    expect(REPEATED_INTERROGATIONS.every(x => x.second === "interrogative")).toBe(true);
  });
  it("keeps al-lai performance, lengths and the merger disagreement paired", () => {
    expect(ALLAI.bazzi.connected).toEqual([
      { hamza: "sakin-ya", precedingCounts: [6] },
      { hamza: "tashil", precedingCounts: [4, 2] },
    ]);
    expect(ALLAI.bazzi.stopped[0]).toMatchObject({ hamza: "sakin-ya", performance: "sukun", precedingCounts: [6] });
    expect(ALLAI.bazzi.stopped[1]).toMatchObject({ hamza: "tashil", performance: "rawm", precedingCounts: [4, 2] });
    expect(ALLAI.qunbul.connected).toEqual([{ hamza: "realized", precedingCounts: [4] }]);
    expect(ALLAI.qunbul.stopped).toEqual([
      { hamza: "realized", performance: "sukun", precedingCounts: [4, 6] },
      { hamza: "realized", performance: "rawm", precedingCounts: [4] },
    ]);
    expect(ALLAI_YAISNA.status).toBe("route-disagreement-unresolved");
    expect(ALLAI_YAISNA.disagreement).toHaveLength(2);
  });
  it("keeps the documented lin-length disagreement visible", () => {
    expect(LIN_LENGTH_DISAGREEMENT.selected.counts).toEqual([6, 4]);
    expect(LIN_LENGTH_DISAGREEMENT.additional.counts).toEqual([2]);
    for (const id of LIN_LENGTH_DISAGREEMENT.entries) {
      const reading = SELECTED_FARSH.find(x => x.id === id)!;
      expect(reading.bazzi).toEqual(["lin-6", "lin-4"]);
      expect(reading.qunbul).toEqual(reading.bazzi);
    }
    expect(entry("fawatih-ayn").bazzi).toEqual(["6", "4"]);
    expect(entry("fawatih-mim-allah").qunbul).toEqual(["6", "2"]);
  });
  it("records the Quran naql and transmitter split in khutuwat", () => {
    const quran = SELECTED_FARSH.find(x => x.id === "quran")!;
    expect(quran.lines).toEqual([502]);
    expect(quran.bazzi).toEqual(["ra-naql-no-hamza"]);
    expect(quran.qunbul).toEqual(quran.bazzi);
    const khutuwat = SELECTED_FARSH.find(x => x.id === "khutuwat")!;
    expect(khutuwat.bazzi).toEqual(["ta-sukun"]);
    expect(khutuwat.qunbul).toEqual(["ta-damma"]);
  });
  it("records the thirty-one doubled ta sites separately from disputed route exclusions", () => {
    expect(BAZZI_DOUBLED_TA).toHaveLength(31);
    expect(new Set(BAZZI_DOUBLED_TA.map(x => `${x.surah}:${x.phrase}`)).size).toBe(31);
    expect(BAZZI_DOUBLED_TA.every(x => x.bazzi === "doubled-in-connection" && x.qunbul === "single")).toBe(true);
    expect(BAZZI_DISPUTED_TA.map(x => x.selected)).toEqual(["single", "single"]);
    expect(BEFORE_DOUBLED_TA.longVowel.selected).toBe("retain-and-lengthen-to-6");
    expect(BEFORE_DOUBLED_TA.consonantalSakinOrTanwin.selected).toBe("retain-sukun");
    expect(BEFORE_DOUBLED_TA.consonantalSakinOrTanwin.disagreement).toContain("al-Jabari");
  });
  it("carries poem locations and nonempty transmitter readings", () => {
    expect(new Set(SELECTED_USUL.map(x => x.id)).size).toBe(SELECTED_USUL.length);
    for (const item of SELECTED_USUL) {
      expect(item.lines.length).toBeGreaterThan(0);
      expect(item.bazzi.length).toBeGreaterThan(0);
      expect(item.qunbul.length).toBeGreaterThan(0);
    }
    expect(new Set(SELECTED_FARSH.map(x => x.id)).size).toBe(SELECTED_FARSH.length);
    for (const item of SELECTED_FARSH) {
      expect(item.lines.length).toBeGreaterThan(0);
      expect(item.bazzi.length).toBeGreaterThan(0);
      expect(item.qunbul.length).toBeGreaterThan(0);
    }
  });
});


describe("source rules applied before print evidence", () => {
  it("derives plural mim and pronominal ha without a link sign (111–115, 158–167, 276)", () => {
    for (const word of ["عَلَيْهِمْ", "تَرَكْتُمْ", "أَشْرَكْتُمُ", "لَكُم"]) {
      expect(linkingSuffix(word)).toBe("mim");
      expect(linkingSuffix(word+"ۥ")).toBe("mim");
    }
    for (const word of ["يَحْكُمُ", "يَكْتُمُ", "وَجْهُ", "ٱللَّهُ", "نَفْقَهُ", "يَنتَهِ"]) expect(linkingSuffix(word)).toBeUndefined();
    for (const word of ["عَنْهُ", "فِيهِ", "فِتْنَتَهُ", "زَوْجِهِ", "يُوَجِّههُّ"]) expect(linkingSuffix(word)).toBe("ha");
    expect(linkingSuffix("هَٰذِهِ")).toBe("demonstrative");
    expect(haVowel("عَلَيْهُ")).toBe("kasra");
    expect(haVowel("أَرْجِئْهُ")).toBe("damma");
    for (const suffix of ["mim","ha","demonstrative"] as const) {
      expect(linkReading(suffix,"stop")).toMatchObject({ vowel:"sukun", counts:0 });
      expect(linkReading(suffix,"sakin").carrier).toBeUndefined();
      expect(linkReading(suffix,"moving").counts).toBe(2);
      expect(linkReading(suffix,"hamza")).toMatchObject({counts:2,cause:"munfasil"});
    }
    expect(linkReading("ha","bazzi-ta")).toMatchObject({counts:6,carrier:"waw",cause:"lazim"});
  });

  it("only a preceding attached fa or lam survives a fresh start at the word (526–535, Ghayth on 49:13)", () => {
    for (const site of BAZZI_DOUBLED_TA) {
      const { surah, ayah, word } = site;
      expect(doubledTa("qunbul",surah,ayah,word,false)).toBeUndefined();
      expect(!!doubledTa("bazzi",surah,ayah,word,true)).toBe([6,49].includes(surah) && /^(fatafarraqa|li-?ta)/.test(site.phrase));
      const joined = doubledTa("bazzi",surah,ayah,word,false)!;
      expect(joined.retainHaLink).toBe(surah===80);
      if (joined.retainSukun) expect(joined.precedingCounts).toBeUndefined();
    }
    expect(BAZZI_DOUBLED_TA.filter(site => ["sakin","tanwin"].includes(site.before))).toHaveLength(10);
  });

  it("keeps both interrogative substitutions apart from the ordinary softening and from 225", () => {
    for (const reader of ["bazzi","qunbul"] as const) {
      for (const form of ["fath","kasr","damm","a-imma","an-yuta","a-ajami","adhhabtum"] as const)
        expect(inWordHamzas(reader,form,true)).toMatchObject({first:"realized",second:["softened"],separator:false});
      expect(inWordHamzas(reader,"article",false).second).toEqual(["alif-6","softened"]);
      expect(inWordHamzas(reader,"an-kana",false).second).toEqual([]);
      expect(inWordHamzas(reader,"sakin",false).second).toEqual(["long-vowel-matching-first"]);
      expect(inWordHamzas(reader,"amantum-shuara",false)).toMatchObject({first:"realized",thirdAlif:true});
      for (const form of ["amantum-araf","amintum-mulk"] as const) {
        expect(inWordHamzas(reader,form,false).first).toBe(reader==="qunbul"?"waw":"realized");
        expect(inWordHamzas(reader,form,true).first).toBe("realized");
      }
    }
    expect(inWordHamzas("qunbul","amantum-taha",true)).toMatchObject({first:"dropped",second:["realized"],thirdAlif:true});
  });

  it("constrains length by the following sound, including the exceptional alternatives in Wafi 206–208", () => {
    for (const v of ["fath","kasr","damm"] as const) {
      for (const state of ["moving","sakin"] as const) {
        const ways = crossHamzaWays("qunbul",v,v,state,true);
        expect(ways.map(x=>x.replacementCounts)).toEqual([undefined,[state==="moving"?2:6]]);
        expect(crossHamzaWays("bazzi",v,v,state,true)[0]?.precedingCounts).toEqual(v==="fath"?[2,4]:[4,2]);
      }
    }
    expect(crossHamzaWays("qunbul","fath","fath","aal",true).map(w=>w.replacementCounts)).toEqual([undefined,[2],[6]]);
    expect(crossHamzaWays("qunbul","kasr","kasr","in-ittaqaytunna",true).map(w=>w.replacementCounts)).toEqual([undefined,[6],[2]]);
    expect(crossHamzaWays("bazzi","kasr","kasr","bi-s-sui-illa",true).map(w=>w.first)).toEqual(["waw-merged","softened"]);
    for (const c of CROSS_HAMZAS) for (const r of ["bazzi","qunbul"] as const) {
      expect(crossHamzaWays(r,c.first,c.second,"moving",false)).toEqual([{ first:"realized",second:"realized" }]);
    }
  });

  it("uses interrogative ma after a prefix, distinguishes open ta and restores the four indefinite endings", () => {
    for (const word of ["فَلِمَ","فَبِمَ","لِمَ","مِمَّ","عَمَّ","فِيمَ","بِمَ"]) {
      expect(lexicalStop("bazzi",word)?.ways).toEqual(["added-ha","no-added-ha"]);
      expect(lexicalStop("qunbul",word)?.ways).toEqual(["no-added-ha"]);
    }
    for (const word of ["لَمْ","بِمَا","فِيمَا","أَوَلَمْ","جَنَّاتِ"]) expect(lexicalStop("bazzi",word)).toBeUndefined();
    for (const r of ["bazzi","qunbul"] as const) {
      expect(lexicalStop(r,"هَيۡهَاتَ")?.ways).toEqual([r==="bazzi"?"ha":"ta"]);
      expect(lexicalStop(r,"رَحۡمَتَ",true)?.ways).toEqual(["ha"]);
      expect(lexicalStop(r,"يَٰأَبَتِ")?.ways).toEqual(["ha"]);
      for (const word of ["هَادٍ","وَالٍ","وَاقٍ","بَاقٍ"])
        expect(lexicalStop(r,word)?.ways).toEqual(["connected-tanwin-stop-ya"]);
    }
  });

  it("ties the first and final takbir to the same account (1127–1133)", () => {
    expect(TAKBIR.sequences).toEqual([{ first:"after-93",last:"after-114" },{first:"before-93",last:"before-114"}]);
    expect(TAKBIR.qunbul.formulas).toEqual(["allahu akbar"]);
    expect(TAKBIR.joined.pronounHa).toBe("no-sila");
  });
});

it("accounts for the farsh chapter, including its recaps, repeated questions and doubled ta", () => {
  const lines = new Set<number>();
  for (const row of [...SELECTED_FARSH, ...SELECTED_USUL, ...BAZZI_DOUBLED_TA,
    ...BAZZI_DISPUTED_TA, ...REPEATED_INTERROGATIONS, ...IDAFA_RECAPS, ALLAI])
    for (const line of row.lines) lines.add(line);
  const missing: number[] = [];
  for (let line = 445; line <= 1120; line++) if (!lines.has(line)) missing.push(line);
  expect(missing).toEqual([]);
});

it("distinguishes the three hāʾs in 1079 and the performance at 69:28–29", () => {
  const phrase = SELECTED_FARSH.find(x=>x.id==="maliyah-halaka")!;
  expect(phrase.lines).toEqual([276,1079]);
  expect(phrase.bazzi).toEqual(["idgham","sakt-izhar"]);
  expect(phrase.qunbul).toEqual(phrase.bazzi);
  expect(SELECTED_FARSH.find(x=>x.id==="takhfa-maliyah-hiyah")?.scope).toContain("sultaniyah");
  expect(entry("ta-sin-mim").qunbul).toEqual(["idgham-with-ghunna"]);
});

it("retains an established hamza's cause at a stop and restricts rawm and ishmam", () => {
  expect(stoppedMadd("muttasil","damm")).toMatchObject({sukun:[4,6], rawm:[4], ishmam:[4,6]});
  expect(stoppedMadd("muttasil","kasr")).toMatchObject({sukun:[4,6], rawm:[4], ishmam:[]});
  expect(stoppedMadd("arid","fath")).toMatchObject({sukun:[6,4,2], rawm:[], ishmam:[]});
  expect(stoppedMadd("arid","damm").rawm).toEqual([2]);
});
