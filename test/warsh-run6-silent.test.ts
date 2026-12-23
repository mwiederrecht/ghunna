import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse, getVerseText } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { ALEF, DAD, HAMZA_FAMILY, HAMZAT_WASL, LAM, NOON, WAW } from "../src/chars.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
const opts = { riwayah: WARSH_AZRAQ };
function silentFirstWaw(text: string) {
  const word = tokenize(text,{profile:"kfgqpc"}).words[0]!;
  const waw = word.letters.find(l => l.base === 0x0648 && l.sukun)!;
  return annotate(text,opts).some(a=>a.rule==="silent"&&a.range[0]===waw.start);
}
describe("the orthographic wāw of ulū and related words", () => {
  it("marks the first wāw as silent in the transmitted forms", () => {
    for (const text of ["أُوْلُواْ", "أُوْلِے", "أُوْلَٰتُ", "أُوْلَٰٓئِكَ", "أُوْلَآءِ", "يَٰٓأُوْلِے"]) expect(silentFirstWaw(text)).toBe(true);
  });
  it("keeps the original long wāw of al-ūlā", () => {
    expect(silentFirstWaw("اَ۬لُّاول۪ىٰ")).toBe(false); // al-ūlā is a different lexical form
    expect(silentFirstWaw("أَوْلِيَآئِكُم")).toBe(false); // awliyāʾ begins with pronounced līn wāw
  });
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json") || !existsSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json"))("corroborates ulāʾi and vocative yā ulī in Qālūn", () => {
  const warsh = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  const qaloon = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
  for (const [s, a, offset] of [[2,178,41],[2,196,253],[3,119,15],[5,102,114],[20,82,15],[59,2,387],[65,10,72]] as const) {
    const v = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: warsh });
    const word = tokenize(v.text, { profile: "kfgqpc" }).words.find(w => w.start <= offset && offset < w.end)!;
    const firstWaw = word.letters.find(l => l.start === offset)!;
    const confidence = s === 3 || s === 20 ? "certain" : "flagged";
    expect(v.annotations.find(x => x.rule === "silent" && x.range[0] === offset)?.confidence, `${s}:${a}`).toBe(confidence);
    const parallel = tokenize(qaloon.get(s, a)!, { profile: "kfgqpc" }).words[word.index]!;
    const qw = parallel.letters.findIndex(l => l.base === WAW && l.sukun);
    expect(qw, `${s}:${a}`).toBeGreaterThan(0);
    expect(parallel.letters[qw + 1]?.base).toBe(LAM);
    expect(parallel.letters[qw - 1]?.vowel).toBe(word.letters[word.letters.indexOf(firstWaw) - 1]?.vowel);
  }
});

it("keeps disputed alif and yāʾ seats explicitly flagged", () => {
  // Ibn al-Jazarī, al-Nashr vol. 1 p. 457, records opposite rasm analyses.
  for (const text of ["بِأَيْيْدٖ", "بِأَييِّكُمُ", "أَفَإِيْنْ"]) {
    const annotations = annotate(text, opts);
    const dispute = annotations.find(a => a.rule === "silent" && a.derivation.includes("al-Nashr"));
    expect(dispute?.confidence, text).toBe("flagged");
    expect(dispute?.derivation).toContain("alif");
    expect(dispute?.derivation).toContain("yāʾ");
    expect(annotations.some(a => a.rule.startsWith("madd-") && a.range[0] < dispute!.range[1] && dispute!.range[0] < a.range[1]), text).toBe(false);
  }
  expect(annotate("بِأَيْدِيهِمْ", opts).some(a => a.rule === "silent" && a.confidence === "flagged")).toBe(false);
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("retains the disputed nabaʾi, malāʾihi and saʾurīkum seats as flagged", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  for (const [s, ayah, offset] of [[6,35,182],[7,102,81],[10,75,75],[10,83,97],[11,97,24],
    [23,47,24],[28,32,177],[43,45,69],[7,145,160],[21,37,35]] as const) {
    const verse = annotateVerse(s, ayah, { riwayah: WARSH_AZRAQ, corpus });
    const annotations = verse.annotations;
    const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => w.start <= offset && offset < w.end)!;
    const a = annotations.find(x => x.rule === "silent" && x.derivation.includes("al-Nashr") && x.range[0] >= word.start && x.range[1] <= word.end);
    expect(a?.confidence, `${s}:${ayah}@${offset}`).toBe("flagged");
    expect(a?.derivation).toContain("al-Nashr");
    expect(a!.range[0]).toBeGreaterThan(offset); // the sounded hamzah is retained
    expect(annotations.some(x => x.rule.startsWith("madd-") && x.range[0] < a!.range[1] && a!.range[0] < x.range[1]), `${s}:${ayah}`).toBe(false);
  }
});

it("recognizes the extra alif in standalone aḏbaḥ while retaining a normal hamzah",()=>{
  const text="لَأَاْذْبَحَنَّهُۥ";
  const word=tokenize(text,{profile:"kfgqpc"}).words[0]!;
  const alif=word.letters.find((l,i)=>i>0&&l.base===0x0627&&word.letters[i-1]?.base===0x0623)!;
  expect(annotate(text,opts).find(a=>a.rule==="silent"&&a.range[0]===alif.start)?.confidence).toBe("certain");
  expect(annotate("لَأَذْبَحَنَّهُۥ",opts).some(a=>a.rule==="silent")).toBe(false); // no additional alif
});

it("marks a final long vowel omitted before a connecting hamzah", () => {
  // Al-Budūr, al-Baqarah, on qālū al-āna: the written madd letter is
  // omitted before the article even when the lām receives naql.
  const sourceArticle = (surah: number, ayah: number, final: number) => tokenize(getVerseText(surah, ayah)).words.find(w =>
    w.letters[0]?.base === HAMZAT_WASL && w.letters[1]?.base === LAM &&
    !!w.letters[2] && HAMZA_FAMILY.has(w.letters[2].base) && w.letters.at(-1)?.base === final)!;
  const alan = sourceArticle(2, 71, NOON), ard = sourceArticle(84, 3, DAD);
  expect(alan).toBeDefined();
  expect(ard).toBeDefined();
  for (const [text, source] of [["فِي اَ۬لْبَيْتِ", undefined], ["قَالُواْ اَ۬لَانَ", alan]] as const) {
    const words = tokenize(text, { profile: "kfgqpc" }).words;
    const madd = words[0]!.letters.filter(l => l.base === 0x064a || l.base === 0x0648).at(-1)!;
    const context = source ? { ...opts, alignedSourceWords: [undefined, source] } : opts;
    const joined = annotate(text, context);
    expect(joined.some(a => a.rule === "hamzat-wasl" && a.range[0] === words[1]!.start)).toBe(true);
    expect(joined.some(a => a.rule === "silent" && a.range[0] === madd.start && a.range[1] === madd.end)).toBe(true);
    expect(annotate(text, { ...context, stopAt: 0 }).some(a => a.rule === "silent" && a.range[0] === madd.start)).toBe(false);
  }
  const alifText = "إِذَا اَ۬لَارْضُ";
  const alifWord = tokenize(alifText, { profile: "kfgqpc" }).words[0]!;
  const alif = alifWord.letters.at(-1)!;
  expect(annotate(alifText, { ...opts, alignedSourceWords: [undefined, ard] }).some(a => a.rule === "silent" && a.range[0] === alif.start)).toBe(true);
  const noWasl = "فِي كِتَٰبٖ";
  const ya = tokenize(noWasl, { profile: "kfgqpc" }).words[0]!.letters.at(-1)!;
  expect(annotate(noWasl, opts).some(a => a.rule === "silent" && a.range[0] === ya.start)).toBe(false);
});


it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json") || !existsSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json"))("corroborates the thirteen elisions without a matching aligned Tanzil form", () => {
  const warsh = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  const qaloon = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")));
  const refs = [[2,282,132],[8,2,7],[8,66,11],[21,87,70],[24,57,73],[33,1,11],[33,53,278],
    [37,17,16],[55,53,67],[60,12,12],[65,1,11],[66,1,11],[85,10,22]] as const;
  for (const [s,a,offset] of refs) {
    const verse = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:warsh});
    const words = tokenize(verse.text,{profile:"kfgqpc"}).words;
    const word = words.find(w=>w.start<=offset&&offset<w.end)!;
    const label = verse.annotations.find(x=>x.rule==="silent"&&x.range[0]===offset&&x.derivation.startsWith("this word-final long vowel"));
    expect(label?.confidence,`${s}:${a}`).toBe("certain");
    const target = word.letters.find(l=>l.start===offset)!;
    expect(verse.annotations.some(x=>x.rule.startsWith("madd-")&&x.range[0]<=target.start&&target.start<x.range[1]),`${s}:${a} conflicting madd`).toBe(false);
    const qaloonWords = tokenize(qaloon.get(s,a)!,{profile:"kfgqpc"}).words;
    const parallel = qaloonWords[word.index]!;
    let i = parallel.letters.length-1;
    if (parallel.letters[i]?.base===ALEF && parallel.letters[i-1]?.base===WAW && parallel.letters[i-2]?.vowel==="damma") i--;
    expect(parallel.letters[i]?.base,`${s}:${a} vowel`).toBe(target.base);
    expect(parallel.letters[i-1]?.vowel,`${s}:${a} preceding vowel`).toBe(word.letters[word.letters.indexOf(target)-1]?.vowel);
    expect(qaloonWords[word.index+1]?.letters[0]?.base,`${s}:${a} connecting alif`).toBe(ALEF);
  }
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("never simultaneously lengthens a vowel omitted before waṣl", () => {
  const rows: Array<{sura_no:number; aya_no:number}> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
  const corpus = loadRiwayahCorpus(rows), conflicts: string[] = [];
  let elisions = 0;
  for (const row of rows) {
    const anns = annotateVerse(row.sura_no, row.aya_no, { riwayah: WARSH_AZRAQ, corpus }).annotations;
    for (const silent of anns.filter(a => a.rule === "silent" && a.derivation.startsWith("this word-final long vowel"))) {
      elisions++;
      if (anns.some(a => a.rule.startsWith("madd-") && a.range[0] < silent.range[1] && silent.range[0] < a.range[1]))
        conflicts.push(`${row.sura_no}:${row.aya_no}@${silent.range[0]}`);
    }
  }
  expect(elisions).toBeGreaterThan(2000);
  expect(conflicts).toEqual([]);
}, 180_000);
