import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize, type Word } from "../src/tokenizer.js";
import { annotate } from "../src/engine.js";
import { ALEF, HAMZA, LAM, MEEM, REH, SEEN, SMALL_YEH, TEH, YEH } from "../src/chars.js";
import { weakPluralWasl } from "../src/riwayat/warsh/wasl-forms.js";
import { pronominalHaStop } from "../src/riwayat/warsh/stop-vowel.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
const base = { riwayah: WARSH_AZRAQ, corpus: corpus! };
function wordAt(surah: number, ayah: number, predicate: (w: Word) => boolean): Word {
  const verse = annotateVerse(surah, ayah, base);
  const word = tokenize(verse.text, { profile: "kfgqpc" }).words.find(predicate);
  if (!word) throw new Error(`word not found at ${surah}:${ayah}`);
  return word;
}
function stop(s: number, a: number, w: Word, riwayah = WARSH_AZRAQ) {
  return annotateVerse(s, a, { corpus: corpus!, riwayah, stopAt: w.index }).annotations;
}
function fresh(s: number, a: number, w: Word, riwayah = WARSH_AZRAQ) {
  return annotateVerse(s, a, { corpus: corpus!, riwayah, ...(w.index ? { stopAt: w.index - 1 } : { startFresh: true }) }).annotations;
}

describe.skipIf(!corpus)("stop and fresh-start corrections", () => {
  it("starts on the article at each stop whose independent word alignment is unavailable", () => {
    for (const [s,a,index] of [[2,282,14],[3,145,19],[4,145,14],[4,161,17],[9,44,2],[9,61,3],
      [9,73,2],[9,108,0],[10,5,20],[21,87,7],[22,13,7],[24,12,4],[33,53,30],[33,58,2],[33,73,9],
      [48,5,1],[57,12,2],[85,10,3]] as const) {
      const verse=annotateVerse(s,a,base), word=tokenize(verse.text,{profile:"kfgqpc"}).words[index]!;
      expect(word, `${s}:${a}:${index}`).toBeDefined();
      const onset=fresh(s,a,word).find(x=>x.rule==="hamzat-wasl" && x.range[0]===word.start);
      expect.soft(onset?.derivation, `${s}:${a}:${index}`).toMatch(/starting|fresh start/);
      expect.soft(onset?.confidence, `${s}:${a}:${index}`).toBe("certain");
    }
  });
  it("restores the final long vowel of ilā before a connecting alif", () => {
    const w = wordAt(6,71,w => tanwinSkeleton(w) === "الي");
    expect(stop(6,71,w).some(a => a.rule === "madd-tabii" && a.counts === 2 && a.range[0] >= w.start && a.range[1] <= w.end)).toBe(true);
  });
  it("restores the length and inclination of mūsā and narā before waṣl", () => {
    for (const [s,a,key] of [[40,53,"موسي"],[2,54,"نري"]] as const) {
      const w = wordAt(s,a,w => tanwinSkeleton(w) === key), result = stop(s,a,w);
      expect(result.some(x => x.rule === "madd-tabii" && x.counts === 2 && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a} length`).toBe(true);
      expect(result.some(x => ["taqlil", "dhawat-al-ya"].includes(x.rule) && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a} inclination`).toBe(true);
    }
  });
  it("offers stop-induced length after the inclined alif of hudāya", () => {
    const w = wordAt(2,37,w => tanwinSkeleton(w) === "هداي");
    const a = stop(2,37,w).find(a => a.rule === "madd-arid-lissukun" && a.range[0] >= w.start && a.range[1] <= w.end);
    expect(a?.wajh?.options).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
  });
  it("restores inclination before tanwīn in adhā and ghuzzā", () => {
    for (const [s,a,key] of [[2,195,"اذي"],[3,156,"غزي"]] as const) {
      const w = wordAt(s,a,w => tanwinSkeleton(w) === key);
      expect(stop(s,a,w).some(x => ["taqlil", "dhawat-al-ya"].includes(x.rule) && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a}`).toBe(true);
    }
  });
  it("retains the transmitted madd at stops on an-nabiyyīn, raʾāhu and la-ātin", () => {
    for (const [s,a,p,rule] of [
      [2,60,(w:Word) => tanwinSkeleton(w).startsWith("النبي") && w.letters.at(-1)?.base === 0x0646,"madd-muttasil"],
      [27,41,(w:Word) => tanwinSkeleton(w) === "رااه","madd-arid-lissukun"],
      [6,135,(w:Word) => tanwinSkeleton(w) === "لات","madd-arid-lissukun"],
    ] as const) {
      const w = wordAt(s,a,p);
      expect(stop(s,a,w).some(x => x.rule === rule && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a}`).toBe(true);
    }
    const nabiyyin = wordAt(2,60,w => tanwinSkeleton(w).startsWith("النبي") && w.letters.at(-1)?.base === 0x0646);
    const finalYa = nabiyyin.letters.at(-2)!;
    expect(stop(2,60,nabiyyin).some(x => x.rule === "madd-arid-lissukun" && x.range[0] <= finalYa.start && x.range[1] >= finalYa.end)).toBe(true);
    const rahu = wordAt(27,41,w => tanwinSkeleton(w) === "رااه");
    const rawm = stop(27,41,rahu,{ ...WARSH_AZRAQ, stopVowel: "rawm" });
    expect(rawm.some(x => x.rule === "madd-badal" && x.range[0] >= rahu.start && x.range[1] <= rahu.end)).toBe(true);
    expect(rawm.some(x => x.rule === "madd-arid-lissukun" && x.range[0] >= rahu.start && x.range[1] <= rahu.end)).toBe(false);
  });
  it("uses kasrah for ittaqū and iqḍū, but ḍammah for passive uttubiʿū", () => {
    for (const [s,a,key] of [[2,277,"اتقوا"],[3,102,"اتقوا"],[4,1,"اتقوا"],[10,71,"اقضوا"]] as const) {
      const w = wordAt(s,a,w => tanwinSkeleton(w) === key);
      expect(fresh(s,a,w).find(x => x.rule === "hamzat-wasl" && x.range[0] === w.start)?.derivation, `${s}:${a}`).toContain("kasrah");
    }
    const passive = wordAt(2,165,w => tanwinSkeleton(w) === "اتبعوا" && w.letters[1]?.vowel === "damma");
    expect(fresh(2,165,passive).find(x => x.rule === "hamzat-wasl" && x.range[0] === passive.start)?.derivation).toContain("ḍammah");
  });
  it("keeps a two-count replacement on fresh iʾti and uʾtumina", () => {
    for (const [s,a,index] of [[10,15,10],[2,282,15]] as const) {
      const initial = annotateVerse(s,a,base), w = tokenize(initial.text,{profile:"kfgqpc"}).words[index]!;
      const replacement = w.letters[1]!;
      expect(fresh(s,a,w).some(x => x.rule === "madd-badal" && x.range[0] === replacement.start && x.counts === 2), `${s}:${a}`).toBe(true);
    }
  });
  it("does not create madd on al-akhi and keeps the stop rāʾ in shakūr heavy", () => {
    const akhi = wordAt(4,23,w => tanwinSkeleton(w) === "الاخ");
    expect(stop(4,23,akhi).some(a => a.rule === "madd-arid-lissukun" && a.range[0] >= akhi.start && a.range[1] <= akhi.end)).toBe(false);
    const alan = wordAt(2,70,w => tanwinSkeleton(w) === "الن");
    expect(stop(2,70,alan).some(a => a.rule === "madd-arid-lissukun" && a.range[0] >= alan.start && a.range[1] <= alan.end)).toBe(true);
    const shakur = wordAt(42,30,w => tanwinSkeleton(w) === "شكور");
    const ra = shakur.letters.at(-1)!;
    expect(stop(42,30,shakur).find(a => (a.rule === "ra-tarqiq" || a.rule === "ra-tafkhim") && a.range[0] === ra.start)?.rule).toBe("ra-tafkhim");
  });
  it("distinguishes the incidental plural ḍammah from an original one", () => {
    const word = (text: string) => tokenize(text, { profile: "kfgqpc" }).words[0]!;
    for (const text of ["اِمْشُوا", "اِقْضُوا", "اِبْنُوا", "اِمْضُوا", "اِتَّقُوا", "اِيتُونِي"]) {
      expect(weakPluralWasl(word(text)), text).toBe(true);
    }
    expect(weakPluralWasl(word("اُكْتُبُوا"))).toBe(false);
    expect(weakPluralWasl(word("اُوتُوا"))).toBe(false);
  });
  it("does not use a written silence mark for the two new lexical decisions", () => {
    const start = tokenize("اِيتُونِي", { profile: "kfgqpc" }).words[0]!;
    start.letters[1]!.silent = "always";
    expect(weakPluralWasl(start)).toBe(true);
    const ha = tokenize("وَشَرَوْهُ", { profile: "kfgqpc" }).words[0]!;
    const waw = ha.letters.at(-2)!;
    waw.sukun = false;
    waw.silent = "always";
    expect(pronominalHaStop(ha)?.restricted).toBe(true);
  });
  it("uses kasrah in plural weak-final imperatives imshū and ītūnī", () => {
    for (const [s,a,p] of [[38,5,(w:Word) => w.letters[1]?.base === MEEM && w.letters[2]?.base === 0x0634],
                           [12,50,(w:Word) => w.letters[1]?.base === YEH && w.letters[2]?.base === TEH]] as const) {
      const w = wordAt(s,a,p);
      expect(fresh(s,a,w).find(x => x.rule === "hamzat-wasl" && x.range[0] === w.start)?.derivation, `${s}:${a}`).toContain("kasrah");
    }
  });
  it("retains stop-induced madd when the additional yāʾ drops in ātāniya", () => {
    const w = wordAt(27,37,w => w.letters[0]?.base === HAMZA && w.letters.at(-1)?.base === SMALL_YEH);
    const madd = stop(27,37,w).find(x => x.rule === "madd-arid-lissukun" && x.range[0] >= w.start && x.range[1] <= w.end);
    // Al-Qāḍī, al-Budūr on al-Baqarah's wa-bi-l-ākhirah: with a
    // four-count badal, the following ʿāriḍ is four or six. The first alif
    // in ātāniya is that preceding badal, including at this internal stop.
    expect(madd?.wajh?.options).toEqual(["4 ḥarakāt", "6 ḥarakāt"]);
    expect(() => stop(27,37,w,{ ...WARSH_AZRAQ, maddArid: 2 })).toThrow(/al-Qāḍī/);
    const relaxed=stop(27,37,w,{ ...WARSH_AZRAQ, maddArid: 2, stricterTahrirat: false })
      .find(x => x.rule === "madd-arid-lissukun" && x.range[0] >= w.start && x.range[1] <= w.end);
    expect(relaxed?.wajh?.options).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
  });
  it("offers both rāʾ weights where the additional yāʾ is omitted", () => {
    for (const [s,a] of [[54,16],[54,18],[54,21],[54,30],[54,37],[54,39],[89,4]] as const) {
      const w = wordAt(s,a,w => w.letters.at(-1)?.base === SMALL_YEH && w.letters.at(-2)?.base === REH);
      const ra = w.letters.at(-2)!;
      const ann = stop(s,a,w).find(x => (x.rule === "ra-tarqiq" || x.rule === "ra-tafkhim") && x.range[0] === ra.start);
      expect(ann?.wajh?.options, `${s}:${a}`).toEqual(expect.arrayContaining(["tarqiq", "tafkhim"]));
      expect(ann?.wajh?.selected).toBe(s===89 ? "tarqiq" : "tafkhim");
      const light = (x: typeof ann) => x?.range[0]===ra.start && x.rule==="ra-tarqiq";
      expect(annotateVerse(s,a,base).annotations.some(light)).toBe(true);
      const rawm = { ...WARSH_AZRAQ, stopVowel: "rawm" as const };
      expect(stop(s,a,w,rawm).find(light)?.wajh).toEqual({selected:"tarqiq",options:["tarqiq"]});
      expect(() => stop(s,a,w,{...rawm,raZaidahStop:"tafkhim"})).toThrow(/rawm/);
      for (const selected of ["tarqiq", "tafkhim"] as const) {
        const choice = stop(s,a,w,{ ...WARSH_AZRAQ, raZaidahStop: selected })
          .find(x => (x.rule === "ra-tarqiq" || x.rule === "ra-tafkhim") && x.range[0] === ra.start);
        expect(choice?.wajh?.selected, `${s}:${a}`).toBe(selected);
      }
    }
    const near = wordAt(67,18,w => w.letters.at(-1)?.base === SMALL_YEH && w.letters.at(-2)?.base === REH);
    const ra = near.letters.at(-2)!;
    const stillLight = stop(67,18,near,{ ...WARSH_AZRAQ, raZaidahStop: "tafkhim" })
      .find(x => (x.rule === "ra-tarqiq" || x.rule === "ra-tafkhim") && x.range[0] === ra.start);
    expect(stillLight?.rule).toBe("ra-tarqiq");
    expect(stillLight?.wajh?.options ?? []).not.toContain("tafkhim");
  });
  it("offers the original stop vowel on doubled yāʾ and after a dropped added yāʾ", () => {
    for (const [s,a,p,expectIshmam] of [
      [3,1,(w:Word) => w.letters.at(-1)?.base === YEH && !!w.letters.at(-1)?.shadda,true],
      [9,37,(w:Word) => w.letters.at(-1)?.base === YEH && !!w.letters.at(-1)?.shadda,true],
      [54,16,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH,false],
      [89,4,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH,false],
      [2,185,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH,false],
      [89,16,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH,false],
      [27,37,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH && w.letters.some(l => l.base === 0x062f && l.shadda),false],
    ] as const) {
      const w = wordAt(s,a,p), a1 = stop(s,a,w).find(x => x.rule === "waqf-vowel" && x.range[0] >= w.start && x.range[1] <= w.end);
      expect(a1?.wajh?.options, `${s}:${a}`).toContain("rawm");
      if (expectIshmam) {
        expect(a1?.wajh?.options, `${s}:${a}`).toContain("ishmam");
        expect(a1?.confidence, `${s}:${a}`).toBe("certain");
      }
    }
  });
  it("recognizes the two pronominal hāʾ endings in 2:74", () => {
    for (const [key, options] of [["يحرفونه", ["sukun", "rawm", "ishmam"]],
                                 ["عقلوه", ["sukun", "rawm (allow-all)", "ishmam (allow-all)"]]] as const) {
      const w = wordAt(2,74,w => tanwinSkeleton(w) === key);
      expect(stop(2,74,w).find(a => a.rule === "waqf-vowel" && a.range[0] >= w.start)?.wajh?.options, key).toEqual(options);
      const rawm = stop(2,74,w,{ ...WARSH_AZRAQ, stopVowel: "rawm", stopHaKinayah: "allow-all" });
      expect(rawm.some(a => a.rule === "rawm" && a.range[0] >= w.start && a.range[1] <= w.end), key).toBe(true);
    }
  });
  it("distinguishes original case vowels on final yāʾ or wāw from junction vowels", () => {
    const blind = wordAt(2,17,w => w.letters.at(-1)?.base === YEH && w.letters.at(-1)?.tanwin === "damm");
    expect(stop(2,17,blind).find(a => a.rule === "waqf-vowel" && a.range[0] >= blind.start)?.wajh?.options)
      .toEqual(["sukun", "rawm", "ishmam"]);
    const laghw = wordAt(2,223,w => tanwinSkeleton(w) === "باللغو");
    expect(stop(2,223,laghw).find(a => a.rule === "waqf-vowel" && a.range[0] >= laghw.start)?.wajh?.options)
      .toEqual(["sukun", "rawm"]);
    for (const [s,a,p] of [[2,157,(w:Word) => w.letters.length === 2 && w.letters.at(-1)?.base === 0x0648 && w.letters.at(-1)?.vowel === "kasra"],
                           [2,181,(w:Word) => w.letters.length === 2 && w.letters.at(-1)?.base === 0x0648 && w.letters.at(-1)?.vowel === "kasra"],
                           [2,72,(w:Word) => w.letters[0]?.base === YEH && w.letters.at(-1)?.base === YEH && w.letters.at(-1)?.vowel === "kasra"]] as const) {
      const w = wordAt(s,a,p);
      expect(stop(s,a,w).some(x => x.rule === "waqf-vowel" && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a}`).toBe(false);
    }
  });
  it("restores the long vowel of yuḥyī before a waṣl word when stopping", () => {
    for (const [s,a] of [[2,72],[22,6],[30,49],[36,77],[42,7],[57,16]] as const) {
      const w = wordAt(s,a,w => w.letters[0]?.base === YEH && w.letters.at(-1)?.base === YEH && w.letters.at(-1)?.vowel === "kasra");
      const last = w.letters.at(-1)!;
      expect(stop(s,a,w).some(x => x.rule === "madd-tabii" && x.range[0] === last.start && x.counts === 2), `${s}:${a}`).toBe(true);
      const connected = annotateVerse(s,a,base).annotations;
      expect(connected.some(x => x.rule === "madd-tabii" && x.range[0] === last.start), `${s}:${a}`).toBe(false);
    }
    for (const [s,a,key] of [[2,259,"تحي"],[3,48,"واحي"],[36,11,"نحي"]] as const) {
      const w = wordAt(s,a,w => tanwinSkeleton(w) === key), last = w.letters.at(-1)!;
      expect(stop(s,a,w).some(x => x.rule === "madd-tabii" && x.range[0] === last.start && x.counts === 2), `${s}:${a}`).toBe(true);
    }
    for (const [s,a,key] of [[30,18,"ويحي"],[30,49,"لمحي"],[41,38,"لمحي"]] as const) {
      const w = wordAt(s,a,w => tanwinSkeleton(w) === key), last = w.letters.at(-1)!;
      expect.soft(stop(s,a,w).some(x => x.rule === "madd-tabii" && x.range[0] === last.start && x.counts === 2), `${s}:${a}`).toBe(true);
    }
    const jussive = annotate("لَمْ يُحْيِ اللَّهُ", { riwayah: WARSH_AZRAQ, stopAt: 1 });
    const jussiveWord = tokenize("لَمْ يُحْيِ اللَّهُ", { profile: "kfgqpc" }).words[1]!;
    expect(jussive.some(a => a.rule === "madd-tabii" && a.range[0] >= jussiveWord.start && a.range[1] <= jussiveWord.end)).toBe(false);
  });
  it("supports selecting rawm and ishmām without creating stop-induced lengthening for rawm", () => {
    for (const [s,a,p] of [[54,16,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH],
                           [89,4,(w:Word) => w.letters.at(-1)?.base === SMALL_YEH],
                           [27,37,(w:Word) => w.letters[0]?.base === HAMZA && w.letters.at(-1)?.base === SMALL_YEH]] as const) {
      const w = wordAt(s,a,p), result = stop(s,a,w,{ ...WARSH_AZRAQ, stopVowel: "rawm" });
      expect(result.some(x => x.rule === "rawm" && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a}`).toBe(true);
      expect(result.some(x => x.rule === "madd-arid-lissukun" && x.range[0] >= w.start && x.range[1] <= w.end), `${s}:${a}`).toBe(false);
      if (s === 27) expect(result.some(x => x.rule === "madd-tabii" && x.range[0] >= w.start && x.range[1] <= w.end && x.counts === 2)).toBe(true);
    }
    const hayy = wordAt(3,1,w => w.letters.at(-1)?.base === YEH && !!w.letters.at(-1)?.shadda);
    expect(stop(3,1,hayy,{ ...WARSH_AZRAQ, stopVowel: "ishmam" }).some(a => a.rule === "ishmam" && a.range[0] >= hayy.start && a.range[1] <= hayy.end)).toBe(true);
    expect(annotate("الْحَيَّ", { riwayah: WARSH_AZRAQ, mode: "stop" }).some(a => a.rule === "waqf-vowel")).toBe(false);
  });
  it("offers both starting points for al-ism", () => {
    const w = wordAt(49,11,w => w.letters[0]?.base === ALEF && w.letters[1]?.base === LAM && w.letters[2]?.base === ALEF && w.letters[3]?.base === SEEN);
    const a = fresh(49,11,w).find(x => x.rule === "hamzat-wasl" && x.range[0] === w.start);
    expect(a?.wajh?.options).toEqual(["hamzat-wasl", "lam"]);
  });
  it("restricts the badal after starting on the article lām in al-īmān", () => {
    const w = wordAt(9,23,w => w.letters[0]?.base === ALEF && w.letters[1]?.base === LAM && w.letters[2]?.base === ALEF && w.letters[3]?.base === YEH);
    const riwayah = { ...WARSH_AZRAQ, startOnNaqlArticle: "lam" as const, maddBadal: 6 as const };
    const a = fresh(9,23,w,riwayah).find(x => x.rule === "madd-badal" && x.range[0] >= w.start && x.range[1] <= w.end);
    expect(a?.counts).toBe(2);
    expect(a?.wajh?.options).toEqual(["2 ḥarakāt"]);
  });
});
