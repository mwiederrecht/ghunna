import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import type { Annotation, RuleId } from "../src/annotation.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
function word(s: number, a: number, part: string, mode: "continue" | "stop" = "continue", stopAtWord = false) {
  const initial = annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode });
  const cps = [...initial.text];
  const found = tokenize(initial.text, { profile: "kfgqpc" }).words.find(w => cps.slice(w.start, w.end).join("").includes(part));
  expect(found, `${s}:${a} ${part}`).toBeDefined();
  const verse = stopAtWord ? annotateVerse(s, a, { riwayah: WARSH_AZRAQ, corpus: corpus!, stopAt: found!.index }) : initial;
  return { word: found!, annotations: verse.annotations.filter(x => x.range[0] >= found!.start && x.range[0] < found!.end) };
}
const has = (annotations: Annotation[], rule: RuleId) => annotations.some(a => a.rule === rule);
describe.skipIf(!corpus)("run 5 letter-level regressions", () => {
  it("does not make the article carrier or naql seat into an extra long vowel", () => {
    for (const [s, a, part] of [[2,32,"وَالَارْضِ"],[3,133,"وَالَارْضُ"],[55,25,"وَالِاكْرَامِ"]] as const) {
      const x = word(s,a,part); expect(has(x.annotations,"naql")).toBe(true);
      expect(x.annotations.filter(a => a.rule === "madd-tabii" && a.range[0] < x.word.letters[3]!.end)).toEqual([]);
    }
    const x = word(2,215,"وَالَاخِرَةِ");
    expect(has(x.annotations,"madd-badal")).toBe(true);
    expect(x.annotations.filter(a => a.rule === "madd-tabii")).toEqual([]);
  });
  it("drops anā in connection and retains it at a stop", () => {
    for (const [s,a,part] of [[5,30,"أَنَا"],[6,57,"أَنَا"],[11,71,"وَأَنَا"]] as const) {
      const connected = word(s,a,part), stopped = word(s,a,part,"continue",true);
      expect(has(connected.annotations,"silent")).toBe(true);
      expect(has(connected.annotations,"madd-tabii")).toBe(false);
      expect(has(stopped.annotations,"silent")).toBe(false);
      expect(has(stopped.annotations,"madd-tabii")).toBe(true);
    }
    expect(has(word(2,257,"أَنَا").annotations,"silent")).toBe(false); // followed by open qaṭʿ hamzah
  });
  it("keeps the plural separator silent while lengthening its wāw", () => {
    for (const part of ["كَانُواْ", "كَفَرُواْ", "ءَامَنُواْ"]) {
      const [s,a] = part === "كَانُواْ" ? [2,9] : part === "كَفَرُواْ" ? [2,5] : [2,8];
      const x = word(s!,a!,part); const waw = x.word.letters.at(-2)!, alif = x.word.letters.at(-1)!;
      expect(x.annotations.some(a => a.rule === "madd-tabii" && a.range[0] === waw.start)).toBe(true);
      expect(x.annotations.some(a => a.rule === "silent" && a.range[0] === alif.start)).toBe(true);
    }
    expect(has(word(24,48,"ا۟وْلَٰ").annotations,"madd-badal")).toBe(false); // wāw in ulāʾika is not sounded
  });
  it("retains the first long vowel before an inclined ending and in yuḥyī", () => {
    for (const [s,a,part] of [[2,59,"مُوس"],[6,51,"يُوح"],[2,257,"يُحْيِ"]] as const) {
      const x = word(s,a,part); expect(has(x.annotations,"madd-tabii")).toBe(true);
    }
    expect(has(word(20,24,"اِ۪شْرَحْ").annotations,"madd-tabii")).toBe(false);
  });
  it("limits the substituted alif before a moving letter to two counts", () => {
    for (const [s,a,part] of [[11,71,"ءَالِدُ"],[67,17,"ءَامِنتُم"]] as const) {
      const x = word(s,a,part); const h = x.annotations.find(a => a.rule === "hamzatayn-kalima")!;
      expect(h.counts).toBe(2); expect(h.wajh).toEqual({ selected: "ibdal", options: ["ibdal", "tashil"] });
      expect(has(x.annotations,"madd-badal")).toBe(false);
    }
    expect(word(2,5,"ءَآنذَرْتَ").annotations.some(a => a.rule === "hamzatayn-kalima" && a.counts === 6)).toBe(true); // next consonant is sākin
  });
  it("distinguishes temporary and transferred kasra for rāʾ", () => {
    for (const [s,a,part] of [[24,31,"اِ۬لِارْبَةِ"],[55,25,"وَالِاكْرَامِ"],[48,11,"خَبِيرا"]] as const)
      expect(has(word(s,a,part).annotations,"ra-tarqiq")).toBe(true);
    expect(has(word(20,24,"اِ۪شْرَحْ").annotations,"ra-tafkhim")).toBe(true);
    const stopped = word(48,11,"خَبِيرا", "continue", true);
    expect(has(stopped.annotations,"ra-tarqiq")).toBe(true);
    expect(has(stopped.annotations,"madd-iwad")).toBe(true);
  });
  it("finds the divine-name lām after li, oath tā, interrogative and tanwīn", () => {
    for (const [s,a,part] of [[1,1,"لِلهِ"],[7,164,"اِ۬للَّهُ"]] as const)
      expect(has(word(s,a,part).annotations,"lam-jalalah-tarqiq")).toBe(true);
    for (const [s,a,part] of [[12,73,"تَاللَّهِ"],[27,61,"ءَآللَّهُ"]] as const)
      expect(has(word(s,a,part).annotations,"lam-jalalah-tafkhim")).toBe(true);
    expect(has(word(1,1,"اِ۬لْعَٰلَمِينَ").annotations,"lam-jalalah-tarqiq")).toBe(false);
    expect(has(word(9,65,"اَبِاللَّهِ").annotations,"lam-jalalah-tarqiq")).toBe(true);
    expect(has(word(82,19,"لِّلهِ", "stop").annotations,"madd-arid-lissukun")).toBe(true);
    // The default sakt at the sūrah boundary gives the preceding word its
    // stop form; choosing waṣl instead retains its natural vowel.
    expect(has(word(82,19,"لِّلهِ").annotations,"madd-arid-lissukun")).toBe(true);
    const joined=annotateVerse(82,19,{riwayah:{...WARSH_AZRAQ,surahBoundary:"wasl"},corpus:corpus!});
    const last=tokenize(joined.text,{profile:"kfgqpc"}).words.at(-1)!;
    expect(joined.annotations.some(a=>a.rule==="madd-tabii"&&a.range[0]>=last.start&&a.range[0]<last.end)).toBe(true);
  });
  it("restores the suppressed inclined alif at a stop", () => {
    for (const [s,a,part] of [[87,1,"اَ۬لَاعْلَي"],[87,11,"اَ۬لَاشْقَي"]] as const) {
      expect(has(word(s,a,part,"stop").annotations,"taqlil")).toBe(true);
      expect(has(word(s,a,part).annotations,"taqlil")).toBe(false);
    }
    const yasla = word(87,12,"يَصْلَى","continue",true);
    expect(has(yasla.annotations,"lam-tarqiq")).toBe(true);
    expect(has(yasla.annotations,"dhawat-al-ya")).toBe(true);
    for (const [s,a,part] of [[20,9,"هُدى"],[20,58,"ضُحى"],[20,127,"مُّسَمّى"]] as const) {
      const x = word(s,a,part,"continue",true);
      expect(x.annotations.some(a => a.rule === "taqlil" || a.rule === "dhawat-al-ya")).toBe(true);
    }
    const qura = word(34,18,"قُرى"); expect(has(qura.annotations,"ra-tafkhim")).toBe(true);
    const quraStop = word(34,18,"قُرى","continue",true); expect(has(quraStop.annotations,"ra-tarqiq")).toBe(true);
    expect(has(word(20,24,"اِ۪شْرَحْ","continue",true).annotations,"taqlil")).toBe(false);
  });
  it("retains iṭbāq when ṭāʾ merges into tāʾ and recognizes feminine-tāʾ mergers", () => {
    for (const [s,a,part] of [[5,30,"بَسَطْت"],[27,22,"أَحَطْت"],[12,80,"فَرَّطْت"]] as const) {
      const x = word(s,a,part), merge = x.annotations.find(a => a.rule === "idgham-riwayah");
      expect(merge?.idghamFamily).toBe("mutajanisayn"); expect(merge?.derivation).toContain("iṭbāq");
    }
    expect(has(word(7,189,"أَثْقَلَت").annotations,"idgham-riwayah")).toBe(true);
    expect(has(word(18,76,"لَتَّخَذ").annotations,"idgham-riwayah")).toBe(true);
    expect(has(word(20,24,"اِ۪شْرَحْ").annotations,"idgham-riwayah")).toBe(false);
  });
  it("sounds qalqalah when a final additional yāʾ is dropped at a stop", () => {
    for (const [s,a,part] of [[14,17,"وَعِيدِ"],[50,14,"وَعِيدِ"],[40,32,"تَّنَادِ"]] as const) {
      const x = word(s,a,part,"stop"); expect(has(x.annotations,"qalqalah-kubra")).toBe(true);
      expect(has(word(s,a,part).annotations,"qalqalah-kubra")).toBe(false);
    }
  });
  it("recognizes an article after la and the interrogative afabi prefix", () => {
    for (const [s,a,part] of [[2,148,"لَلْحَقُّ"],[41,49,"لَلْحُسْن"],[16,72,"أَفَبِالْبَٰطِلِ"]] as const)
      expect(has(word(s,a,part).annotations,"lam-qamariyyah")).toBe(true);
    expect(has(word(6,33,"وَلَلدَّارُ").annotations,"lam-shamsiyyah")).toBe(true);
    expect(has(word(97,3,"اَلْفِ").annotations,"lam-qamariyyah")).toBe(false);
  });
  it("recognizes līn before hamzah across an orthographic alif seat", () => {
    for (const [s,a,part] of [[12,87,"تَاْيْ"],[12,87,"يَاْيْ"],[18,24,"لِشَاْےْ"]] as const)
      expect(has(word(s,a,part).annotations,"madd-lin-mahmuz")).toBe(true);
    expect(has(word(18,24,"يَّشَآءَ").annotations,"madd-lin-mahmuz")).toBe(false); // long alif before hamzah, not līn
  });
  it("marks the three explicitly transmitted medial-hamzah substitutions", () => {
    for (const [s,a,part] of [[2,125,"وَبِيسَ"],[2,92,"بِيسَمَا"],[12,13,"اُ۬لذِّيبُ"]] as const)
      expect(has(word(s,a,part).annotations,"ibdal-hamzah")).toBe(true);
    expect(has(word(20,24,"رَبِّ").annotations,"ibdal-hamzah")).toBe(false); // ordinary consonants, no substituted medial hamzah
  });
  it("lightens the rāʾ governing an inclined alif and the rāʾ in raʾā", () => {
    for (const [s,a,part] of [[23,13,"قَر۪ارٖ"],[3,193,"اَ۬لَابْر۪ارِ"],[6,77,"ر۪ء۪ا"]] as const) {
      const x = word(s,a,part), ra = x.word.letters.find(l => l.base === 0x0631)!;
      expect(x.annotations.some(a => a.rule === "ra-tarqiq" && a.range[0] === ra.start)).toBe(true);
      expect(x.annotations.some(a => a.rule === "ra-tafkhim" && a.range[0] === ra.start)).toBe(false);
    }
    expect(has(word(20,24,"اِ۪شْرَحْ").annotations,"ra-tafkhim")).toBe(true);
  });
  it("never emits two waṣl annotations for an article and retains isri's waṣl", () => {
    const article = word(2,36,"اَ۬لتَّوَّابُ");
    expect(article.annotations.filter(a => a.rule === "hamzat-wasl")).toHaveLength(1);
    for (const [s,a] of [[20,76],[26,52]] as const) {
      const x = word(s,a,"اِ۪سْرِ"); expect(has(x.annotations,"hamzat-wasl")).toBe(true);
      expect(has(x.annotations,"silent")).toBe(false);
    }
    expect(has(word(97,3,"اَلْفِ").annotations,"hamzat-wasl")).toBe(false);
  });
});
