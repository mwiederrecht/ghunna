import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN, type RiwayahParams } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
function at(s: number, a: number, w: number, params: Partial<RiwayahParams> = {}, stopAt?: number) {
  const {text,annotations} = annotateVerse(s,a,{corpus,riwayah:{...QALUN,...params}, ...(stopAt === undefined ? {} : {stopAt})});
  const word = tokenize(text,{profile:"kfgqpc"}).words[w]!;
  return annotations.filter(i => i.range[0] >= word.start && i.range[0] < word.end);
}
describe("Public Qālūn performances", () => {
  it("replaces or softens interrogative waṣl, with no separation (192–194)", () => {
    for (const [s,a,w] of [[6,144,9],[6,145,7],[10,59,13],[27,61,8]] as const) {
      for (const stop of [undefined,w-1,w]) {
        const full = at(s,a,w,{},stop), soft = at(s,a,w,{interrogativeWasl:"tashil"},stop);
        expect(full, String(s)).toContainEqual(expect.objectContaining({rule:"madd-lazim-kalimi-muthaqqal",counts:6}));
        expect(full).toContainEqual(expect.objectContaining({rule: "hamzatayn-kalima"}));
        expect(soft).toContainEqual(expect.objectContaining({rule: "hamzatayn-kalima"}));
        expect(soft.some(i => i.rule.startsWith("madd-lazim"))).toBe(false);
      }
    }
    expect(at(10,59,4).some(i => i.rule === "ibdal-hamzah")).toBe(false);
  });
  it("identifies the mixed vowel and the transferred vowel, with and without a stop", () => {
    for (const [s,a,w] of [[11,76,4],[29,33,5],[67,28,3]] as const) for (const stop of [undefined,w-1,w])
      expect(at(s,a,w,{},stop)).toContainEqual(expect.objectContaining({rule:"ishmam-vowel"}));
    expect(at(28,34,8)).toContainEqual(expect.objectContaining({rule:"naql"}));
    expect(at(41,43,8)).toContainEqual(expect.objectContaining({rule:"hamzatayn-kalima"}));
    expect(at(17,7,11)).toContainEqual(expect.objectContaining({rule:"madd-muttasil",counts:4}));
  });
  it("names both ways of rabbī in Fuṣṣilat 1017 and removes the junction at a stop", () => {
    for (const selected of ["fath","sukun"] as const) {
      const ways = at(41,49,18,{rabbiFussilat:selected});
      expect(ways).toContainEqual(expect.objectContaining({rule:"ya-idafah",wajh:{selected,options:["fath","sukun"]}}));
      expect(ways.some(i=>i.rule==="madd-munfasil")).toBe(selected==="sukun");
      expect(at(41,49,18,{rabbiFussilat:selected},18)).toContainEqual(expect.objectContaining({rule:"ya-idafah",wajh:{selected:"sukun",options:["sukun"]}}));
    }
  });
  it("observes the two lengths of hā antum in Ghayth at Āl ʿImrān 66 and 119", () => {
    expect(at(3,65,0,{maddMunfasil:4,haAntum:2})).toContainEqual(expect.objectContaining({rule:"madd-munfasil",counts:2}));
    expect(()=>at(3,65,0,{maddMunfasil:2,haAntum:4})).toThrow(RangeError);
    expect(()=>at(3,119,0,{mimJam:"sila",haAntum:4})).toThrow(RangeError);
    expect(at(3,119,0,{maddMunfasil:4})).toContainEqual(expect.objectContaining({rule:"madd-munfasil",counts:4}));
  });
  it("permits the three basmalah performances and separates text ranges (100, 105–107)", () => {
    const text = "بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ";
    const perform = (afterSurah:"join"|"stop",afterBasmalah:"join"|"stop") =>
      annotateVerse(112,4,{corpus,riwayah:QALUN,basmalah:{text,afterSurah,afterBasmalah}});
    for (const [a,b] of [["join","join"],["stop","stop"],["stop","join"]] as const) {
      const result = perform(a,b);
      expect(result.annotations.some(i => i.rule === "iqlab")).toBe(a==="join");
      expect(result.basmalah!.followingVerse.surah).toBe(113);
      for (const r of [result,result.basmalah!,result.basmalah!.followingVerse]) {
        expect(r.annotations.length).toBeGreaterThan(0);
        expect(r.annotations.every(i=>i.range[1]<=[...r.text].length)).toBe(true);
      }
    }
    expect(()=>perform("join","stop")).toThrow(RangeError);
  });
});

describe("Source alternatives and independent controls", () => {
  it("pairs the yāʾs of al-dāʿi idhā daʿāni in both ways (436, Ghayth and Budūr on 2:186)", () => {
    for (const w of [8,10]) for (const daaiDaani of ["hadhf","ithbat"] as const) {
      const joined = at(2,185,w,{daaiDaani});
      expect(joined).toContainEqual(expect.objectContaining({rule:"ya-zaidah",wajh:{selected:daaiDaani,options:["hadhf","ithbat"]}}));
      if (w === 8) expect(joined.some(i=>i.rule==="madd-munfasil")).toBe(daaiDaani==="ithbat");
      expect(at(2,185,w,{daaiDaani},w)).toContainEqual(expect.objectContaining({rule:"ya-zaidah",wajh:{selected:"hadhf",options:["hadhf"]}}));
    }
  });
  it("distinguishes the retained yāʾ in al-Aʿrāf from the connected yāʾ in al-Isrāʾ (430)", () => {
    expect(at(7,178,4,{},4).some(i=>i.rule==="ya-zaidah")).toBe(false);
    expect(at(7,178,4,{},4)).toContainEqual(expect.objectContaining({rule:"madd-tabii",counts:2}));
    expect(at(17,97,4,{},4)).toContainEqual(expect.objectContaining({rule:"ya-zaidah",wajh:{selected:"hadhf",options:["hadhf"]}}));
  });
  it("names the five reduced vowels under their selected merger performance", () => {
    for (const [s,a,w,p] of [[2,270,3,"nimma"],[4,57,17,"nimma"],[4,153,12,"taaddu"],[10,35,21,"yahiddi"],[36,48,7,"yakhissimun"]] as const)
      for (const selected of ["ikhtilas","sukun"])
        expect(at(s,a,w,{[p]:selected})).toContainEqual(expect.objectContaining({rule:"idgham-riwayah",wajh:{selected,options:["ikhtilas","sukun"]}}));
  });
  it("keeps the two rāʾ weights at yasr and prefers light (al-Nashr II, 110)", () => {
    for (const selected of ["tarqiq","tafkhim"] as const) {
      const params = selected === "tarqiq" ? {} : {raZaidahStop:selected};
      expect(at(89,4,2,params,2)).toContainEqual(expect.objectContaining({rule:"ra-"+selected,wajh:{selected,options:["tarqiq","tafkhim"]}}));
    }
  });
  it("protects fresh results from mutation and from a previous choice at the same location", () => {
    const opts = {corpus,riwayah:QALUN};
    const prior = annotateVerse(3,65,opts);
    const copy = structuredClone(prior);
    prior.annotations[0]!.range[0] = 999;
    expect(annotateVerse(3,65,opts)).toEqual(copy);
    expect(annotateVerse(3,65,{corpus,riwayah:{...QALUN,maddMunfasil:4}})).not.toEqual(copy);
    expect(annotateVerse(3,65,opts)).toEqual(copy);
  });
});

it("links the final hāʾ of al-Bayyinah and al-Zalzalah only when joining to the basmalah", () => {
  for (const [s,a,w] of [[98,8,20],[99,9,5]] as const) {
    const pos = tokenize(corpus.get(s,a)!,{profile:"kfgqpc"}).words[w]!.start;
    for (const afterSurah of ["join","stop"] as const) {
      const {annotations} = annotateVerse(s,a,{corpus,riwayah:QALUN,
        basmalah:{text:"بِسْمِ اِ۬للَّهِ اِ۬لرَّحْمَٰنِ اِ۬لرَّحِيمِ",afterSurah,afterBasmalah:"join"}});
      expect(annotations.some(i=>i.rule==="sila-ha-kinayah"&&i.range[0]>=pos)).toBe(afterSurah==="join");
    }
  }
});

describe("Ordinary words between alignment anchors", () => {
  it("stops on the closed feminine ending of kalimatu, following Nāfiʿ's rasm (376–378)", () => {
    expect(at(7,136,12,{},12)).toContainEqual(expect.objectContaining({rule:"waqf-ta-marbuta"}));
    expect(at(7,136,12).some(a=>a.rule==="waqf-ta-marbuta")).toBe(false);
  });
  it("keeps long ī before the hamzah of wa-jīʾa without a support alif (168–170)", () => {
    for (const stop of [undefined,5,6])
      expect(at(39,66,6,{},stop)).toContainEqual(expect.objectContaining({rule:"madd-muttasil",counts:stop===6?6:4}));
  });
  it("treats wa-an law as two words and prevents a merger across a stop (286–288)", () => {
    for (const [s,a,w,rule] of [[72,16,0,"idgham-bila-ghunnah"],[20,62,5,"idgham-bighunnah"]] as const) {
      expect(at(s,a,w)).toContainEqual(expect.objectContaining({rule}));
      expect(at(s,a,w,{},w).some(i=>i.rule===rule)).toBe(false);
    }
  });
});

it("opens the hāʾ and yāʾ of Maryam unless the other way is chosen (al-Wāfī on 741)", () => {
  for (const stop of [undefined,0])
    expect(at(19,1,0,{},stop).filter(i=>i.rule==="taqlil").map(i=>i.wajh!.selected)).toEqual(["fath","fath"]);
});
