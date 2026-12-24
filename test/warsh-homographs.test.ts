import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
function classify(s: number, a: number, needle: string, fresh = false) {
  const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus!, startFresh: fresh });
  const cps = [...v.text], w = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => cps.slice(w.start,w.end).join("").includes(needle));
  expect(w).toBeDefined();
  const result = fresh && w!.index > 0 ? annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:w!.index-1}) : v;
  return result.annotations.filter(x => x.range[0] === w!.letters[0]!.start);
}
describe.skipIf(!corpus)("connecting-hamzah homographs", () => {
  it("recognizes the sourced imperatives in their surrounding text", () => {
    for (const [s,a,needle] of [[2,259,"اَ۪جْعَل"],[7,138,"اَ۪جْعَل"],[29,45,"اَ۟تْلُ"]] as const) {
      expect(classify(s,a,needle).some(x => x.rule === "hamzat-wasl")).toBe(true);
      expect(classify(s,a,needle,true).some(x => x.rule === "hamzat-wasl")).toBe(true);
    }
  });
  it("does not read qaṭʿ homographs as waṣl or as an article", () => {
    for (const [s,a,needle] of [[18,91,"اَجْعَل"],[6,152,"اَتْلُ"],[50,24,"اَلْقِيَا"],[102,1,"اَلْه۪يٰكُمُ"]] as const) {
      expect(classify(s,a,needle,true).some(x => x.rule === "hamzat-wasl")).toBe(false);
    }
  });
  it("identifies a connecting alif after a written conjunction", () => {
    for(const [s,a,needle] of [[2,22,"وَادْعُواْ"],[2,33,"وَاسْتَكْبَرَ"],[2,44,"وَاسْتَعِينُواْ"],[3,43,"وَاسْجُدِے"],[3,159,"لَانفَضُّواْ"],[12,73,"تَاللَّهِ"],[11,80,"فَاسْرِ"],[15,65,"فَاسْرِ"],[44,22,"فَاسْرِ"],[18,84,"فَاتَّبَعَ"]] as const){
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes(needle))!;
      expect(word).toBeDefined();
      expect(v.annotations.some(x=>x.rule==="hamzat-wasl"&&x.range[0]===word.letters[1]!.start)).toBe(true);
    }
    const v=annotateVerse(2,21,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("وَأَنزَلَ"))!;
    expect(word).toBeDefined();
    expect(v.annotations.some(x=>x.rule==="hamzat-wasl"&&x.range[0]===word.letters[1]!.start)).toBe(false);
  });
  it("treats both connecting hamzahs of al-ism as waṣl, not naql",()=>{
    const v=annotateVerse(49,11,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>[...v.text].slice(w.start,w.end).join("").includes("لِاسْمُ"))!;
    expect(word).toBeDefined();
    expect(v.annotations.filter(x=>x.rule==="hamzat-wasl"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toHaveLength(2);
    expect(v.annotations.some(x=>x.rule==="naql"&&x.range[0]>=word.start&&x.range[1]<=word.end)).toBe(false);
  });
});

describe.skipIf(!corpus)("a-ushhidū farsh", () => {
  it("softens the second hamzah rather than treating the alif as waṣl", () => {
    const found=classify(43,18,"اَ۟شْهِدُواْ");
    expect(found.some(x=>x.rule==="hamzat-wasl")).toBe(false);
    expect(found.some(x=>x.rule==="hamzatayn-kalima"&&x.wajh?.selected==="tashil"&&x.citation.lines.includes(1022))).toBe(true);
  });
});
