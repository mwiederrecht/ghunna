import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import type { Annotation, RuleId } from "../src/annotation.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse, type AnnotateVerseOptions } from "../src/verse.js";
const file = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(file) ? loadRiwayahCorpus(JSON.parse(readFileSync(file, "utf8"))) : undefined;
const opts = { riwayah: WARSH_AZRAQ };
function inWord(s: number, a: number, needle: string, rule: RuleId, extra: Partial<AnnotateVerseOptions> = {}): Annotation[] {
  const v = annotateVerse(s, a, { ...opts, ...extra, corpus: corpus! });
  const at = v.text.indexOf(needle); expect(at, `${s}:${a} ${needle}`).toBeGreaterThanOrEqual(0);
  const start = [...v.text.slice(0, at)].length, end = start + [...needle].length;
  return v.annotations.filter((x) => x.rule === rule && x.range[0] < end && x.range[1] > start);
}
describe.skipIf(!corpus)("Warsh comparison decisions, sourced from al-Wāfī", () => {
  it("keeps the heavy rāʾ after separated prepositional kasrah (343–344, c189)", () => {
    for (const [s,a,word] of [[2,104,"بِرَحْمَتِهِۦ"],[2,130,"لِرَبِّ"],[2,86,"بِرُوحِ"],[2,226,"بِرَدِّهِنَّ"]] as const) {
      expect(inWord(s,a,word,"ra-tafkhim").length).toBeGreaterThan(0);
      expect(inWord(s,a,word,"ra-tarqiq")).toHaveLength(0);
    }
    expect(annotate("فِرْعَوْنَ", opts).some(x => x.rule === "ra-tarqiq")).toBe(true); // Original kasrah and rāʾ share the word.
  });
  it("does not use article waṣl kasrah, but lightens a moving rāʾ with naql kasrah (343–344, 355–357; c189, c199)", () => {
    for (const text of ["اِ۬لرَّحِيمِ", "اِ۬لرَّفَثُ", "اِ۬لرَّسُولُ"]) {
      expect(annotate(text, {...opts,startFresh:true}).some(x => x.rule === "ra-tafkhim")).toBe(true);
      expect(annotate(text, {...opts,startFresh:true}).some(x => x.rule === "ra-tarqiq")).toBe(false);
    }
    expect(inWord(2,258,"فَانظُرِ","ra-tarqiq").length).toBeGreaterThan(0);
    expect(annotate("فَانظُرِ اِلَىٰ", {...opts,stopAt:0}).some(x => x.rule === "ra-tafkhim")).toBe(true); // Stopping restores sukūn.
    expect(inWord(2,83,"أَقْرَرْتُمْ","ra-tafkhim")).toHaveLength(2); // Both written rāʾs are heavy, including the second sākin one.
  });
  it("recognizes article lām after li- but excludes qat-hamzah verbs and alwān", () => {
    for (const [s,a,word] of [[2,1,"لِّلْمُتَّقِينَ"],[2,23,"لِلْكٰ۪فِرِينَ"],[2,29,"لِلْمَلَٰٓئِكَةِ"]] as const)
      expect(inWord(s,a,word,"lam-qamariyyah").length).toBeGreaterThan(0);
    for (const [s,a,word] of [[4,93,"اَلْق۪ىٰٓ"],[20,64,"اَلْق۪ىٰ"],[7,116,"اَلْقِ"],[16,13,"اَلْوَٰنُهُۥٓ"],[16,69,"اَلْوَٰنُهُۥ"]] as const)
      expect(inWord(s,a,word,"lam-qamariyyah")).toHaveLength(0); // These are not the definite article.
  });
  it("classifies article lām before lām and Allāhumma without a duplicate mithlayn", () => {
    for (const [s,a,word] of [[2,158,"اُ۬للَّٰعِنُونَ"],[2,223,"بِاللَّغْوِ"]] as const) {
      expect(inWord(s,a,word,"lam-shamsiyyah").length).toBeGreaterThan(0);
      expect(inWord(s,a,word,"idgham-mithlayn")).toHaveLength(0);
    }
    expect(inWord(3,26,"اِ۬للَّهُمَّ","lam-jalalah-tarqiq").length).toBeGreaterThan(0);
    expect(inWord(3,26,"اِ۬للَّهُمَّ","idgham-mithlayn")).toHaveLength(0);
    expect(annotate("اِ۪ضْرِب بِّعَصَاكَ",opts).some(x => x.rule === "idgham-mithlayn")).toBe(true);
  });
  it("deletes additional yāʾ at a stop and retains the preceding madd's own cause (421–422, 425, 438; c232, c233, c237)", () => {
    for (const [s,a] of [[14,17],[14,42],[22,42],[28,34]] as const) {
      const v = annotateVerse(s,a,{...opts,corpus:corpus!,mode:"stop"});
      const ya = v.annotations.find(x => x.rule === "ya-zaidah" && x.wajh?.selected === "hadhf")!;
      expect(ya).toBeDefined();
      expect(v.annotations.some(x => x.rule.startsWith("madd-") && x.range[0] <= ya.range[0] && ya.range[0] < x.range[1])).toBe(false);
    }
    expect(inWord(14,17,"وَعِيدِ","madd-arid-lissukun",{mode:"stop"}).length).toBeGreaterThan(0);
    expect(inWord(14,42,"دُعَآء","madd-muttasil",{mode:"stop"}).length).toBeGreaterThan(0); // Connected madd remains stronger.
  });
  it("recognizes ʿāriḍ after inclined alif but retains stronger connected madd (168–170, 176; c113, c115)", () => {
    for (const [s,a,word] of [[2,166,"اَ۬لنّ۪ارِ"],[2,269,"اَنص۪ارٍ"],[3,17,"بِالَاسْح۪ارِ"]] as const)
      expect(inWord(s,a,word,"madd-arid-lissukun",{mode:"stop"}).length).toBeGreaterThan(0);
    expect(inWord(2,166,"اَ۬لنّ۪ارِ","madd-arid-lissukun",{mode:"continue"})).toHaveLength(0);
    expect(inWord(3,5,"اِ۬لسَّمَآءِ","madd-muttasil",{mode:"stop"}).some(x => x.counts === 6)).toBe(true);
    expect(inWord(3,5,"اِ۬لسَّمَآءِ","madd-arid-lissukun",{mode:"stop"})).toHaveLength(0);
  });
  it("adds six-count lāzim on same-vowel ibdāl before an original sākin (176, 206–207; c115, c129)", () => {
    for (const [s,a,word] of [[2,30,"هَٰٓؤُلَآءِ ان"],[4,5,"اُ۬لسُّفَهَآءَ امْوَٰلَكُمُ"],[4,22,"اَ۬لنِّسَآءِ الَّا"],[4,24,"اَ۬لنِّسَآءِ الَّا"],[7,46,"تِلْقَآءَ اصْحَٰبِ"]] as const)
      expect(inWord(s,a,word,"madd-lazim-kalimi-mukhaffaf").length + inWord(s,a,word,"madd-lazim-kalimi-muthaqqal").length).toBeGreaterThan(0);
    const alt = {riwayah:{...WARSH_AZRAQ,doubleHamzaWords:"tashil" as const}};
    expect(inWord(2,30,"هَٰٓؤُلَآءِ ان","madd-lazim-kalimi-mukhaffaf",alt)).toHaveLength(0);
    const w = inWord(2,30,"هَٰٓؤُلَآءِ ان","hamzatayn-kalimatayn")[0]!.wajh!;
    expect(w.options).toContain("ibdal-ya");
    const yaChoice = {riwayah:{...WARSH_AZRAQ,haulaiIn:"ibdal-ya" as const}};
    expect(inWord(2,30,"هَٰٓؤُلَآءِ ان","hamzatayn-kalimatayn",yaChoice)[0]!.wajh?.selected).toBe("ibdal-ya");
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, haulaiIn: "bad" as never } })).toThrow(/haulaiIn/);
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, bighaiIn: "bad" as never } })).toThrow(/bighaiIn/);
    expect(() => annotate("بِسْمِ", { riwayah: { ...WARSH_AZRAQ, sameHamzaMovingSakin: 4 as never } })).toThrow(/sameHamzaMovingSakin/);
    for (const selected of ["tashil","ibdal-ya","ibdal-2","ibdal-6"] as const) {
      const choice = {riwayah:{...WARSH_AZRAQ,bighaiIn:selected}};
      expect(inWord(24,33,"اَ۬لْبِغَآءِ انَ","hamzatayn-kalimatayn",choice)[0]!.wajh?.selected).toBe(selected);
    }
    for (const [s,a,word] of [[33,32,"اَ۬لنِّسَآءِ انِ"],[33,50,"لِلنَّبِےٓءِ انَ"]] as const) {
      const short = {riwayah:{...WARSH_AZRAQ,sameHamzaMovingSakin:2 as const}};
      expect(inWord(s,a,word,"hamzatayn-kalimatayn",short)[0]!.counts).toBe(2);
      expect(inWord(s,a,word,"hamzatayn-kalimatayn")[0]!.counts).toBe(6);
    }
  });
  it("derives the missing naql shapes, including tanwīn before badal (226; c142)", () => {
    for (const text of ["قُلَ اَتَّخَذتُّمْ","وَلَوَ اَنَّهُمُۥٓ","أَلَمْ تَعْلَمَ اَنَّ","بَلَداً اٰمِناٗ"]) {
      expect(annotate(text,opts).some(x=>x.rule === "naql")).toBe(true);
    }
    for (const a of [105, 106]) expect(inWord(2,a,"تَعْلَمَ اَنَّ","naql").length).toBeGreaterThan(0);
    expect(annotate("قُلَ اَتَّخَذتُّمْ",{...opts,stopAt:0}).some(x=>x.rule === "naql")).toBe(false);
    expect(annotate("قَالَ اَنَّ",opts).some(x=>x.rule === "naql")).toBe(false); // The preceding lām is originally moving.
    expect(annotate("مِنَ اَتَّخَذتُّمْ",opts).some(x=>x.rule === "naql")).toBe(false); // This declarative form has hamzat al-waṣl, not an interrogative qaṭʿ hamzah.
  });
  it("recognizes written wāw/alif ibdāl and explicitly states selected hamzatayn treatment (183–184, 214–215; c119, c133)", () => {
    expect(inWord(2,47,"يُوخَذُ","ibdal-hamzah").length).toBeGreaterThan(0);
    expect(inWord(2,66,"يَامُرُكُمُۥٓ","ibdal-hamzah").length).toBeGreaterThan(0);
    expect(inWord(2,22,"فَاتُواْ","ibdal-hamzah").length).toBeGreaterThan(0);
    expect(annotate("مُوقِنُونَ",opts).some(x=>x.rule === "ibdal-hamzah")).toBe(false); // Wāw is a root letter.
    for (const selected of ["ibdal","tashil"] as const) {
      const a = annotate("ءَآنذَرْتَهُمُۥٓ",{riwayah:{...WARSH_AZRAQ,doubleHamzaFath:selected}});
      expect(a.some(x=>x.rule === (selected === "ibdal" ? "ibdal-hamzah" : "tashil-hamzah") && x.wajh?.selected === selected)).toBe(true);
    }
  });
  it("keeps the sourced cross-word tashīl and handles the within-word hamzahs in 6:20 (183–184, 209–212; c119, c131)", () => {
    for (const [s,a,word] of [[2,132,"شُهَدَآءَ ا۪ذْ"],[5,15,"الْبَغْضَآءَ ا۪لَىٰ"],[5,103,"اَشْيَآءَ ا۪ن"]] as const)
      expect(inWord(s,a,word,"hamzatayn-kalimatayn").some(x=>x.wajh?.selected === "tashil")).toBe(true);
    expect(inWord(6,20,"أَئِنَّكُمْ","hamzatayn-kalima").some(x=>x.wajh?.selected === "tashil")).toBe(true);
    expect(inWord(54,25,"اَ۟لْقِيَ","hamzatayn-kalima").some(x=>x.wajh?.selected === "tashil")).toBe(true);
    expect(annotate("جَآءَ ا۪ذْ",{...opts,stopAt:0}).some(x=>x.rule === "hamzatayn-kalimatayn")).toBe(false);
  });
  it("identifies the family of the common mergers and the written wāw-līn junction (274–276; c168)", () => {
    expect(inWord(2,60,"عَصَواْ وَّكَانُواْ","idgham-mithlayn").length).toBeGreaterThan(0);
    for (const [s,a,word] of [[2,255,"قَد تَّبَيَّنَ"],[3,68,"وَدَّت طَّآئِفَةٞ"],[3,71,"وَقَالَت طَّآئِفَةٞ"],[3,122,"هَمَّت طَّآئِفَتَٰنِ"],[2,231,"اَرَدتُّمُۥٓ"]] as const)
      expect(inWord(s,a,word,"idgham-riwayah").some(x=>x.idghamFamily === "mutajanisayn")).toBe(true);
    expect(annotate("بَل لَّا",opts).some(x=>x.rule === "idgham-riwayah" && x.idghamFamily === "mithlayn")).toBe(true);
    expect(annotate("قَالُواْ وَأَقْبَلُواْ",opts).some(x=>x.rule === "idgham-mithlayn")).toBe(false); // A long wāw is not merged.
  });
});
