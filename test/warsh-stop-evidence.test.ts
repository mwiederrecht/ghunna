import { ALEF, WAW } from "../src/chars.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { waslFormKey } from "../src/riwayat/common/wasl-key.js";
import { PLURAL_OBJECT_STEMS } from "../src/riwayat/warsh/plural-object-forms.js";
import { STOP_VOWEL_EVIDENCE } from "../src/riwayat/warsh/stop-vowel-evidence.js";
import { stopVowelFormKey } from "../src/riwayat/warsh/stop-vowel-key.js";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { pronominalHaStop, soundedFollowingOnset } from "../src/riwayat/warsh/stop-vowel.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;

describe.skipIf(!corpus)("independent evidence for stopping", () => {
  it("restores ʿiwaḍ on the independently identified internal tanwīn forms", () => {
    for (const [s,a,key] of [
      [3,48,"طارا"],[5,40,"جزاا"],[5,112,"طارا"],[9,83,"جزاا"],[9,96,"جزاا"],
      [23,18,"ماا"],[32,17,"جزاا"],[41,27,"جزاا"],[43,10,"ماا"],[46,13,"جزاا"],[56,26,"جزاا"],
    ] as const) {
      const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
      const verse = annotateVerse(s,a,base);
      const words = tokenize(verse.text,{ profile: "kfgqpc" }).words;
      const word = words.find((w,i) => tanwinSkeleton(w) === key && words[i + 1]?.letters[0]?.base === 0x0628)!;
      expect(word, `${s}:${a} word`).toBeDefined();
      const result = annotateVerse(s,a,{ ...base, stopAt: word.index });
      const annotation = result.annotations.find(x => x.rule === "madd-iwad" && x.range[0] >= word.start && x.range[1] <= word.end);
      expect.soft(annotation?.counts, `${s}:${a} length`).toBe(2);
      expect.soft(annotation?.confidence, `${s}:${a} evidence`).toBe("certain");
      expect.soft(result.annotations.some(x => x.rule === "iqlab" && x.range[0] >= word.start && x.range[0] < word.end), `${s}:${a} stop`).toBe(false);
      expect.soft(result.annotations.some(x => x.rule === "madd-muttasil" && x.counts === 6 && x.range[0] >= word.start && x.range[1] <= word.end), `${s}:${a} preceding madd`).toBe(true);
    }
  });
  it("confirms fatḥ-tanwīn in the four endings before bāʾ", () => {
    for (const [surah, ayah] of [[4,136], [4,156], [25,10], [48,11]] as const) {
      const result = annotateVerse(surah, ayah, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
      const word = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
      const annotation = result.annotations.find(a => a.rule === "madd-iwad" && a.range[0] >= word.start);
      expect(annotation?.confidence, `${surah}:${ayah}`).toBe("certain");
      expect(annotation?.counts).toBe(2);
      expect(annotation?.citation).toEqual({ text: "shatibiyyah", lines: [385] });
    }
  });
  it("does not treat a standalone single fatḥah as proven tanwīn", () => {
    const result = annotate("سَبِيلاَ بَصِيرًا", { riwayah: WARSH_AZRAQ, stopAt: 0 });
    expect(result.find(a => a.rule === "madd-iwad")?.confidence).not.toBe("certain");
  });
  it("finds the two named pronominal hāʾ forms in their Warsh spellings", () => {
    for (const [surah, ayah, skeleton] of [[12, 20, "وشروه"], [33, 37, "تخشيه"]] as const) {
      const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
      const verse = annotateVerse(surah, ayah, base);
      const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === skeleton)!;
      expect(word, `${surah}:${ayah}`).toBeDefined();
      const result = annotateVerse(surah, ayah, { ...base, stopAt: word.index });
      expect(result.annotations.some(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end), `${surah}:${ayah}`).toBe(true);
    }
  });
});

it("excludes the passing kasrah in the imperative falyanẓur", () => {
  const result = annotate("فَلْيَنْظُرِ الْإِنسَانُ", { riwayah: WARSH_AZRAQ, stopAt: 0 });
  expect(result.some(a => a.rule === "waqf-vowel")).toBe(false);
  expect(() => annotate("فَلْيَنْظُرِ الْإِنسَانُ", { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm" }, stopAt: 0 })).toThrow(RangeError);
  expect(annotate("يَنْتَهِ الْقَوْمُ", { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm" }, stopAt: 0 }).some(a => a.rule === "rawm")).toBe(true);
  expect(() => annotate("لِاهُ بَيْتٌ", { riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm" }, stopAt: 0 })).toThrow(RangeError);
  for (const text of ["وَبَشِّرِ الَّذِينَ", "أَمِ الْقَوْمُ", "لَمَنِ اشْتَرَاهُ", "وَقَالَتِ الْيَهُودُ", "فَلْيَتَوَكَّلِ الْمُؤْمِنُونَ", "وَلَقَدِ اسْتُهْزِئَ", "وَلَكِنِ الْبِرُّ", "لَئِنِ اتَّبَعْتَ", "فَاصْبِرِ إِنَّ", "يُضْلِلِ اللَّهُ", "كَانَتُ اُمُّكِ"]) {
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel"), text).toBe(false);
  }
  expect(annotate("أُمِّ رَحْمَةٍ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel")).toBe(true);
  for (const text of ["أَسْتَغْفِرُ اللَّهَ", "فَأُرْسِلُ الْمَلَائِكَةَ"]) {
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel"), text).toBe(true);
  }
});

it.skipIf(!corpus)("separates imperative and particle junction vowels from original noun vowels", () => {
  for (const [s,a,key] of [[2,24,"وبشر"],[2,101,"لمن"],[3,28,"يتخذ"],[3,142,"يعلم"],[4,114,"يشاقق"],
    [6,122,"يذكر"],[7,176,"فاقصص"],[13,32,"ياياس"],[18,29,"فليكفر"],[18,71,"اقل"],[18,41,"لم"],
    [19,44,"تعبد"],[46,16,"اامن"],[49,14,"يدخل"],[69,18,"هاام"],[73,1,"قم"],[77,25,"نجعل"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{...base, stopAt:word.index});
    expect.soft(stopped.annotations.some(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end),key).toBe(false);
  }
  for (const [s,a,key] of [[1,3,"يوم"],[1,7,"غير"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{...base, stopAt:word.index});
    expect.soft(stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.confidence,key).toBe("certain");
  }
});

it.skipIf(!corpus)("establishes the case vowels of common nouns and the nominative of Ibrāhīm", () => {
  for (const [s,a,key] of [[2,84,"اشد"],[2,86,"بروح"],[2,118,"اصحب"],[2,126,"ابرهيم"],[2,163,"خلق"],
    [2,205,"مرضات"],[2,212,"يقول"],[2,254,"العلي"],[2,256,"ولي"],[3,7,"ام"],[3,23,"كتب"],
    [2,274,"يقوم"],[3,72,"بيد"],[3,76,"بعهد"],[3,103,"بحبل"],[3,121,"تبوا"],
    [2,204,"اتق"],[2,213,"وابن"],[2,282,"فليود"],[3,37,"زكرياا"],[4,14,"يعص"],[5,111,"علم"],[7,25,"ايت"],[7,178,"يهد"],
    [5,77,"ياكلن"],[6,94,"غمرت"],[7,39,"سم"],[7,72,"ارض"],[7,158,"الامي"],[9,82,"رسول"],[10,5,"نفصل"],
    [11,41,"بسم"],[11,42,"يبني"],[14,7,"باييم"],[15,10,"شيع"],[16,61,"يواخذ"],[16,79,"جو"],[19,27,"ابوك"],[19,91,"يكاد"],
    [20,108,"للحي"],[22,19,"خصمن"],[22,62,"الغني"],[26,9,"ايت"],[26,196,"زبر"],[27,37,"ااتين"],
    [33,1,"النبيا"],[35,43,"السيا"],[37,64,"اصل"],[39,53,"جنب"],[40,8,"تق"],[40,11,"العلي"],[40,27,"بيوم"],[40,29,"باس"],
    [46,16,"يستغيثن"],[62,9,"يوم"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key &&
      !(s === 5 && a === 111 && key === "علم" && w.letters.at(-1)?.vowel !== "damma"))!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{...base, stopAt:word.index});
    expect.soft(stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.confidence,key).toBe("certain");
  }
  const imperative = annotate("وَاخْتَلِفِ الْقَوْمَ", { riwayah: WARSH_AZRAQ, stopAt: 0 });
  expect(imperative.find(a => a.rule === "waqf-vowel")?.confidence).not.toBe("certain");
  const build = annotate("وَابْنِ الْفُلْكَ", { riwayah: WARSH_AZRAQ, stopAt: 0 });
  expect(build.find(a => a.rule === "waqf-vowel")?.confidence).not.toBe("certain");
  const name = annotate("سَمِّ الْخَيْطَ", { riwayah: WARSH_AZRAQ, stopAt: 0 });
  expect(name.find(a => a.rule === "waqf-vowel")?.confidence).not.toBe("certain");
});

it.skipIf(!corpus)("removes junction vowels from opening mīm and feminine past tāʾ", () => {
  for (const [s,a,key] of [[3,1,"الم"],[2,249,"لفسدت"],[2,264,"فااتت"],[7,36,"دخلت"],[30,1,"غلبت"],[62,10,"قضيت"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{...base, stopAt:word.index});
    expect.soft(stopped.annotations.some(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end),key).toBe(false);
  }
  const noun = annotate("رَحْمَتِ اللَّهِ", { riwayah: WARSH_AZRAQ, stopAt: 0 });
  expect(noun.some(a => a.rule === "waqf-vowel")).toBe(true);
  expect(annotate("أَخَذْتُ الْكِتَابَ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel")).toBe(true);
  expect(annotate("أَلَمٍ شَدِيدٍ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel")).toBe(true);
  expect(annotate("أَلَمُ الرَّجُلِ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel")).toBe(true);
  for (const [s,a,key] of [[6,60,"ظلمت"],[35,26,"اخذت"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    expect(annotateVerse(s,a,{...base,stopAt:word.index}).annotations.some(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end),key).toBe(true);
  }
});

it("excludes al-Wāfī's other imperative junction vowels", () => {
  for (const text of ["وَأَنْذِرِ النَّاسَ", "وَاذْكُرِ اسْمَ رَبِّكَ", "وَانْحَرِ إِنَّ", "فَلْيَحْذَرِ الَّذِينَ", "وَاقْتَرِبِ"]) {
    const word = tokenize(text, { profile: "kfgqpc" }).words[0]!;
    const result = annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 });
    expect(result.some(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end), text).toBe(false);
  }
});

it.skipIf(!corpus)("does not offer rawm for the junction kasrah on waqtarib", () => {
  const result = annotateVerse(96,20,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.some(a => a.rule === "waqf-vowel")).toBe(false);
  expect(result.annotations.some(a => a.rule === "qalqalah-kubra")).toBe(true);
});

it("distinguishes mīm al-jamʿ from an original mīm in aḥkam and ḥukm", () => {
  for (const text of ["بِأَحْكَمِ الْحَاكِمِينَ", "حُكْمٍ"]) {
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel"), text).toBe(true);
  }
  for (const text of ["عَلَيْكُمُ الْقِتَالُ", "عَلَيْهِمِ الْقِتَالُ", "أَنْتُمُ الْأَعْلَوْنَ"]) {
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel"), text).toBe(false);
  }
});

it("recognizes a declinable final wāw and excludes junction vowels on aw and law", () => {
  expect(annotate("لَهْوِ الْحَيَاةِ", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel")).toBe(true);
  for (const text of ["أَوِ الْبَيْتَ", "وَلَوِ افْتَدَى"]) {
    expect(annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel"), text).toBe(false);
  }
});

it.skipIf(!corpus)("offers rawm on the original final yāʾ of al-hady, al-khizy and al-raʾy", () => {
  for (const [s,a,key] of [[2,195,"الهدي"],[9,63,"الخزي"],[11,27,"الراي"],[11,65,"خزي"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
    const verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{ profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, `${s}:${a}`).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    expect(stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options, `${s}:${a}`)
      .toContain("rawm");
  }
  expect(annotate("يُحْيِ الْمَوْتَى", { riwayah: WARSH_AZRAQ, stopAt: 0 }).some(a => a.rule === "waqf-vowel")).toBe(false);
});

it.skipIf(!corpus)("distinguishes original case vowels in baghy, waḥy, ʿumy and ghaly from dual junction vowels", () => {
  for (const [s,a,key] of [[16,90,"والبغي"],[42,36,"البغي"],[21,45,"بالوحي"],[27,83,"العمي"],[44,43,"كغلي"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    const options = stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options;
    expect.soft(options, `${s}:${a}`).toContain("rawm");
    if (s === 42) expect.soft(options, `${s}:${a}`).toContain("ishmam");
  }
  for (const [s,a,key] of [[11,114,"طرفي"],[12,39,"يصحبي"],[34,16,"ذواتي"],[49,1,"يدي"],[73,18,"ثلثي"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    expect.soft(stopped.annotations.some(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end), `${s}:${a}`).toBe(false);
  }
});

it.skipIf(!corpus)("does not offer rawm for the transferred vowel on inḥar", () => {
  const result = annotateVerse(108,2,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.some(a => a.rule === "waqf-vowel")).toBe(false);
});

it.skipIf(!corpus)("confirms the stop-induced madd on ānin", () => {
  const result = annotateVerse(55, 43, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  const word = tokenize(result.text, { profile: "kfgqpc" }).words.at(-1)!;
  expect(result.annotations.find(a => a.rule === "madd-arid-lissukun" && a.range[0] >= word.start)?.confidence).toBe("certain");
});

it.skipIf(!corpus)("confirms an aligned original final ḍammah when no junction can introduce it", () => {
  const result = annotateVerse(2, 31, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence).toBe("certain");
});

it.skipIf(!corpus)("confirms an original case vowel before a sounded qaṭʿ hamzah", () => {
  const result = annotateVerse(1, 3, { riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
  expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence).toBe("certain");
});

it.skipIf(!corpus)("confirms grammatical endings before a connecting hamzah", () => {
  for (const [s,a] of [[1,4],[2,195],[3,15],[3,16],[3,58],[3,182]] as const) {
    const result = annotateVerse(s,a,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
    expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence, `${s}:${a}`).toBe("certain");
  }
});

it.skipIf(!corpus)("confirms the readings named in al-Taysīr and the independent tanwīn vowel", () => {
  for (const [s,a] of [[11,70],[15,54],[8,76]] as const) {
    const result = annotateVerse(s,a,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
    expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence, `${s}:${a}`).toBe("certain");
  }
});

it.skipIf(!corpus)("confirms written case vowels before a sounded consonant", () => {
  for (const [s,a] of [[2,165],[12,41],[13,16]] as const) {
    const result = annotateVerse(s,a,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
    const vowel = result.annotations.find(a => a.rule === "waqf-vowel");
    expect(vowel?.confidence, `${s}:${a}`).toBe("certain");
    expect(vowel?.derivation, `${s}:${a}`).toMatch(/following sounded onset|grammatical or fixed vowel/);
  }
});

it.skipIf(!corpus)("confirms explicit tanwīn and a sounded qaṭʿ onset in the Warsh text", () => {
  for (const [s,a] of [[45,10],[85,22],[74,24]] as const) {
    const result = annotateVerse(s,a,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
    expect(result.annotations.find(a => a.rule === "waqf-vowel")?.confidence, `${s}:${a}`).toBe("certain");
  }
});

it.skipIf(!corpus)("confirms the remaining source-identified verse-end nouns", () => {
  for (const [s,a] of [[9,112],[39,16],[43,8],[96,3],[45,36],[50,45],[59,24],[64,18],[109,6]] as const) {
    const result = annotateVerse(s,a,{ riwayah: WARSH_AZRAQ, corpus: corpus!, mode: "stop" });
    const vowel = result.annotations.find(a => a.rule === "waqf-vowel");
    expect(vowel?.confidence, `${s}:${a}`).toBe("certain");
    expect(vowel?.derivation, `${s}:${a}`).toMatch(/al-Wāfī/);
  }
});

it("keeps a matching short vowel unconfirmed before an initial alif", async () => {
  const { stopVowelConfidence } = await import("../src/riwayat/warsh/stop-vowel.js");
  const [word, next] = tokenize("قَدِ الْإِنسَانُ", { profile: "kfgqpc" }).words;
  const source = tokenize("قَدِ", { profile: "kfgqpc" }).words[0]!;
  expect(stopVowelConfidence(word!, source, next)).toBe("flagged");
  const [verb, bareAlif] = tokenize("يَفْعَلُ ا", { profile: "kfgqpc" }).words;
  const sourceVerb = tokenize("يَفْعَلُ", { profile: "kfgqpc" }).words[0]!;
  expect(stopVowelConfidence(verb!, sourceVerb, bareAlif)).toBe("flagged");
  const [noun, nextNoun] = tokenize("رَجُلُ الْقَوْمِ", { profile: "kfgqpc" }).words;
  const independentNoun = tokenize("رَجُلُ").words[0]!;
  const independentWasl = tokenize("ٱلْقَوْمِ").words[0]!;
  expect(stopVowelConfidence(noun!, independentNoun, nextNoun)).toBe("flagged");
  expect(stopVowelConfidence(noun!, independentNoun, nextNoun, false, independentWasl)).toBe("certain");
  const { alignedWaslDammaEvidence } = await import("../src/riwayat/warsh/stop-vowel.js");
  const pluralMim = tokenize("عَلَيْهِمُ").words[0]!;
  expect(alignedWaslDammaEvidence(pluralMim, nextNoun, independentWasl)).toBe(false);
});

it("restores inclination in al-Wāfī's examples before tanwīn or a following sākin", () => {
  for (const text of ["مُصَلًّى", "مُصَفًّى", "مَوْلًى", "مُوسَى الْهُدَى", "طَغَى الْمَاءُ", "الْمَوْتَى الْأَوَّلِينَ", "النَّجْوَى الَّتِي"]) {
    const result = annotate(text, { riwayah: WARSH_AZRAQ, stopAt: 0 });
    expect(result.some(a => a.rule === "dhawat-al-ya" && a.waqfDependent), text).toBe(true);
  }
});

it("uses an aligned fatḥ-tanwīn at a stop even without a following bāʾ", () => {
  const original = tokenize("سَبِيلًا").words[0]!;
  const result = annotate("سَبِيلاَ", { riwayah: WARSH_AZRAQ, mode: "stop", alignedSourceWords: [original] });
  expect(result.find(a => a.rule === "madd-iwad")?.confidence).toBe("certain");
});

it("recognizes al-Wāfī's pronominal hāʾ examples without treating root hāʾ as a suffix", () => {
  const options = (text: string, approach: "restricted" | "allow-all" = "restricted") =>
    annotate(text, { riwayah: { ...WARSH_AZRAQ, stopHaKinayah: approach }, mode: "stop" })
      .find(a => a.rule === "waqf-vowel")?.wajh?.options;
  expect(options("تَخْشَاهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("وَشَرَوْهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("وَشَرَوْهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("عَنْهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("لَدَيْهِ")).toEqual(["sukun", "rawm (allow-all)"]);
  expect(options("اِتَّخَذُوهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("اِقْتُلُوهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("دَخَلْتُمُوهُ")).toEqual(["sukun", "rawm (allow-all)", "ishmam (allow-all)"]);
  expect(options("أَنْزَلْنَاهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("يَرْضَهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("مَحِلَّهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("إِنَّهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("اِنْهِ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(pronominalHaStop(tokenize("فَوَاكِهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(options("فَوَاكِهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("إِلَٰهٍ")).toEqual(["sukun", "rawm"]);
  expect(options("إِلَٰهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("إِلَٰهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(pronominalHaStop(tokenize("أَلَهُ", { profile: "kfgqpc" }).words[0]!)).not.toBeNull();
  for (const text of ["رَسُولِهِ", "قَوْمِهِ", "فَضْلِهِ", "عِبَادِهِ", "ءَايَٰتِهِ", "رَحْمَتِهِ", "سَبِيلِهِ"]) {
    expect(options(text, "allow-all"), text).toEqual(["sukun", "rawm"]);
  }
  expect(options("سُبْحَانَهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("اضْرِبُوهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("فَعَلُوهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("يَتَمَنَّوْهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("عَقِبَيْهِ", "allow-all")).toEqual(["sukun", "rawm"]);
  expect(options("يُعِيدُهُ", "allow-all")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("مَالِهِ", "allow-all")).toEqual(["sukun", "rawm"]);
  // Abū Shāmah, p. 105: its hāʾ is treated like the pronoun's.
  expect(pronominalHaStop(tokenize("هَذِهِ", { profile: "kfgqpc" }).words[0]!)).not.toBeNull();
  expect(options("هَذِهِ")).toEqual(["sukun", "rawm (allow-all)"]);
  expect(options("وَجْهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("وُجُوهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(options("وُجُوهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("اَللَّهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(pronominalHaStop(tokenize("نَفْقَهُ", { profile: "kfgqpc" }).words[0]!)).toBeNull();
  expect(options("نَفْقَهُ")).toEqual(["sukun", "rawm", "ishmam"]);
  expect(options("يَنْتَهِ")).toEqual(["sukun", "rawm"]); // the root hāʾ of intahā, 372
});

it.skipIf(!corpus)("recognizes sourced hāʾ pronouns in internal stops", () => {
  for (const [s, a, key, options] of [
    [2,16,"حوله",["sukun", "rawm", "ishmam"]],
    [2,22,"مثله",["sukun", "rawm (allow-all)"]],
    [2,26,"ميثقه",["sukun", "rawm (allow-all)"]],
    [2,27,"اليه",["sukun", "rawm (allow-all)"]],
  ] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
    const verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    expect(stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options, key).toEqual(options);
  }
});

it.skipIf(!corpus)("offers the two hāʾ opinions on additional possessive and object suffixes", () => {
  for (const [s,a,key] of [[2,234,"قدره"],[4,165,"بعلمه"],[3,7,"تاويله"],[11,39,"يخزيه"],[12,18,"قميصه"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
    const verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    const options = stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options;
    expect.soft(options, `${s}:${a} ${key}`).toContain("rawm (allow-all)");
  }
});

it.skipIf(!corpus)("treats the hāʾ of fawākih as lexical in its shortened spelling", () => {
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
  const verse = annotateVerse(23,19,base);
  const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "فوكه")!;
  expect(word).toBeDefined();
  expect(pronominalHaStop(word)).toBeNull();
  const stopped = annotateVerse(23,19,{ ...base, stopAt: word.index });
  const vowel = stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end);
  expect(vowel?.wajh?.options).toContain("rawm");
});

it.skipIf(!corpus)("distinguishes lexical hāʾ in tukrihu and wajhi and yantahi from the pronoun", () => {
  for (const [s,a,key] of [[10,99,"تكره"],[76,9,"لوجه"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    expect(pronominalHaStop(word), key).toBeNull();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    expect.soft(stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options, key).toContain("rawm");
  }
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(33,60,base);
  const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === "ينته")!;
  expect(word).toBeDefined();
  // The kasrah of the root hāʾ stood before the dropped yāʾ, so it lasts (372).
  expect(annotateVerse(33,60,{...base, stopAt:word.index}).annotations.find(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)?.wajh?.options).toEqual(["sukun", "rawm"]);
});

it.skipIf(!corpus)("uses sukūn alone on arjih for Warsh", () => {
  // Al-Taysīr, al-Aʿrāf: the hāʾ is silent at a stop except in the
  // readings that connect it with ḍammah.
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(7,110,base);
  const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === "ارجه")!;
  expect(word).toBeDefined();
  const stopped = annotateVerse(7,110,{...base, stopAt:word.index});
  expect(stopped.annotations.some(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end)).toBe(false);
});

it.skipIf(!corpus)("recognizes additional independently aligned object and possessive hāʾ forms", () => {
  for (const [s,a,key] of [[2,95,"بمزحزحه"],[12,47,"سنبله"],[20,38,"فليلقه"],[68,16,"سنسمه"],
    [2,257,"اتيه"],[3,115,"تكفروه"],[12,62,"لفتيته"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    expect(pronominalHaStop(word), key).not.toBeNull();
    const stopped = annotateVerse(s,a,{...base, stopAt:word.index});
    expect.soft(stopped.annotations.some(x => x.rule === "waqf-vowel" && x.range[0] >= word.start && x.range[1] <= word.end),key).toBe(true);
  }
});

it.skipIf(!corpus)("keeps the unwritten yāʾ omitted in nunajj and yunād at a Warsh stop", () => {
  // Al-Taysīr, Yūnus, and al-Nashr II, 137–139 distinguish readings that
  // restore these unwritten yāʾs from the script-based Warsh stop.
  for (const [s,a,key] of [[10,103,"ننج"],[50,41,"يناد"]] as const) {
    const base = { riwayah: WARSH_AZRAQ, corpus: corpus! }, verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{profile:"kfgqpc"}).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const last=word.letters.at(-1)!, stopped=annotateVerse(s,a,{...base,stopAt:word.index});
    const vowel=stopped.annotations.find(x => x.rule === "waqf-vowel" && x.range[0] === last.start);
    expect.soft(vowel?.confidence,key).toBe("certain");
    expect.soft(vowel?.wajh?.options,key).toContain("rawm");
    expect.soft(stopped.annotations.some(x => x.rule === "madd-tabii" && x.range[0] === last.start),key).toBe(false);
    expect.soft(stopped.annotations.some(x => x.rule === "qalqalah-kubra" && x.range[0] === last.start),key).toBe(true);
  }
});

it.skipIf(!corpus)("recognizes the pronominal hāʾ of anzalnāhu in its Warsh spelling", () => {
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
  const verse = annotateVerse(97,1,base);
  const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w).startsWith("انزلن"))!;
  expect(word).toBeDefined();
  const stopped = annotateVerse(97,1,{ ...base, stopAt: word.index });
  expect(stopped.annotations.find(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end)?.wajh?.options)
    .toEqual(["sukun", "rawm", "ishmam"]);
});

it.skipIf(!corpus)("recognizes faʿalūhu from the independently occurring plural stem", () => {
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
  const verse = annotateVerse(4,65,base);
  const word = tokenize(verse.text,{ profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === "فعلوه")!;
  expect(word).toBeDefined();
  const stopped = annotateVerse(4,65,{ ...base, stopAt: word.index });
  const vowel = stopped.annotations.find(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end);
  expect(vowel?.wajh?.options).toContain("ishmam (allow-all)");
});

it.skipIf(!corpus)("offers the original vowel after a moving consonant even without deciding hāʾ's morphology", () => {
  const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
  for (const [s,a,key] of [[2,90,"ورااه"],[3,58,"خلقه"],[2,245,"اصطفيه"]] as const) {
    const verse = annotateVerse(s,a,base);
    const word = tokenize(verse.text,{ profile: "kfgqpc" }).words.find(w => tanwinSkeleton(w) === key)!;
    expect(word, key).toBeDefined();
    const stopped = annotateVerse(s,a,{ ...base, stopAt: word.index });
    const vowel = stopped.annotations.find(a => a.rule === "waqf-vowel" && a.range[0] >= word.start && a.range[1] <= word.end);
    expect.soft(vowel?.confidence, key).toBe("certain");
    expect.soft(vowel?.wajh?.options, key).toEqual(["sukun", "rawm", "ishmam"]);
    if (!vowel) continue;
    const rawm = annotateVerse(s,a,{ ...base, riwayah: { ...WARSH_AZRAQ, stopVowel: "rawm" }, stopAt: word.index });
    expect(rawm.annotations.some(x => x.rule === "rawm" && x.range[0] >= word.start && x.range[1] <= word.end), key).toBe(true);
    if (key === "اصطفيه") {
      expect(rawm.annotations.some(x => x.rule === "madd-arid-lissukun" && x.range[0] >= word.start && x.range[1] <= word.end)).toBe(false);
      expect(rawm.annotations.some(x => x.rule === "madd-tabii" && x.counts === 2 && x.range[0] >= word.start && x.range[1] <= word.end)).toBe(true);
    }
  }
});

it("can reconstruct each plural stem and locate each cited ending before a sounded onset", () => {
  const missingStems = new Set(PLURAL_OBJECT_STEMS);
  const missingVowels = new Map(STOP_VOWEL_EVIDENCE);
  for (const line of CORPUS_LINES.split("\n")) {
    const [s, a, text] = line.split("|");
    if (!text) continue;
    const words = tokenize(text).words;
    for (const word of words) {
      if (word.letters.at(-1)?.base === ALEF && word.letters.at(-2)?.base === WAW)
        missingStems.delete(waslFormKey({ ...word, letters: word.letters.slice(0, -1) }));
      if (!soundedFollowingOnset(words[word.index + 1])) continue;
      const key = stopVowelFormKey(word);
      if (missingVowels.get(key) === `${s}:${a}`) missingVowels.delete(key);
    }
  }
  expect([...missingStems]).toEqual([]);
  expect([...missingVowels]).toEqual([]);
}, 30_000);
