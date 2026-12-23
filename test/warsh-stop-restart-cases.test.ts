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
    expect(madd?.wajh?.options).toEqual(["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"]);
  });
  it("offers both rāʾ weights where the additional yāʾ is omitted", () => {
    for (const [s,a] of [[54,16],[89,4]] as const) {
      const w = wordAt(s,a,w => w.letters.at(-1)?.base === SMALL_YEH && w.letters.at(-2)?.base === REH);
      const ra = w.letters.at(-2)!;
      const ann = stop(s,a,w).find(x => (x.rule === "ra-tarqiq" || x.rule === "ra-tafkhim") && x.range[0] === ra.start);
      expect(ann?.wajh?.options, `${s}:${a}`).toEqual(expect.arrayContaining(["tarqiq", "tafkhim"]));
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
