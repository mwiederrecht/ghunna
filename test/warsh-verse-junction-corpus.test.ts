import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, HEH, IKHFA_LETTERS, KAF, LAM_REH, MEEM, NOON, SEEN, SMALL_WAW, SMALL_YEH, TEH, THROAT_LETTERS, WAW, YANMU, YEH } from "../src/chars.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { openingWords } from "../src/riwayat/warsh/fawatih.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { isSakin, tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const rows: { sura_no: number; aya_no: number }[] = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
const corpus = rows.length ? loadRiwayahCorpus(rows) : undefined;
const family = new Set(["izhar-halqi", "idgham-bighunnah", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi", "izhar-shafawi", "ikhfa-shafawi", "idgham-shafawi"]);

describe.skipIf(!corpus)("plain-consonant verse junction census", () => {
  it("assigns exactly one matching nūn, tanwīn or mīm rule to each eligible ending", async () => {
    let checked = 0;
    const counts = new Map<string, number>();
    const failures: string[] = [];
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    for (const [i, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (i % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!;
      const following = corpus!.get(surah, ayah + 1) ?? corpus!.get(surah + 1, 1);
      if (!following) continue;
      const word = tokenize(text, { profile: "kfgqpc" }).words.at(-1), first = tokenize(following, { profile: "kfgqpc" }).words[0]?.letters[0];
      const last = word?.letters.at(-1), prev = word?.letters.at(-2);
      if (!word || !last || !first || first.base === ALEF || HAMZA_FAMILY.has(first.base)) continue;
      const carrier = last.tanwin ? last : last.base === ALEF && prev?.tanwin ? prev : last;
      const isNoon = !!carrier.tanwin || carrier.base === NOON && isSakin(carrier);
      const isMim = !isNoon && carrier.base === MEEM && isSakin(carrier);
      if (!isNoon && !isMim) continue;
      const expected = isMim ? first.base === MEEM ? "idgham-shafawi" : first.base === BEH ? "ikhfa-shafawi" : "izhar-shafawi" :
        THROAT_LETTERS.has(first.base) ? "izhar-halqi" : YANMU.has(first.base) ? "idgham-bighunnah" : LAM_REH.has(first.base) ? "idgham-bila-ghunnah" : first.base === BEH ? "iqlab" : IKHFA_LETTERS.has(first.base) ? "ikhfa-haqiqi" : undefined;
      if (!expected) continue;
      checked++;
      counts.set(expected, (counts.get(expected) ?? 0) + 1);
      const result = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const found = result.annotations.filter(a => family.has(a.rule) && a.range[0] === carrier.start);
      if ((found.length !== 1 || found[0]?.rule !== expected) && failures.length < 25) failures.push(`${surah}:${ayah} expected ${expected}: ${found.map(a => a.rule).join(",") || "none"}`);
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      const stoppedCrossing = stopped.annotations.filter(a => family.has(a.rule) && a.range[0] === carrier.start);
      if (stoppedCrossing.length && failures.length < 25) failures.push(`${surah}:${ayah} stop: ${stoppedCrossing.map(a => a.rule).join(",")}`);
    }
    console.log(`Checked ${checked} eligible junctions: ${[...counts].sort().map(([rule, count]) => `${rule}=${count}`).join(", ")}`);
    expect(checked).toBeGreaterThan(500);
    expect(failures).toEqual([]);
  }, 600000);
  it("derives source-confirmed tanwīn and nūn naql before qaṭʿ across the corpus", async () => {
    const tanzil = new Map<string, string>();
    for (const line of CORPUS_LINES.split("\n")) {
      const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
      tanzil.set(line.slice(0, second), line.slice(second + 1));
    }
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    let checked = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!;
      const within = corpus!.get(surah, ayah + 1);
      const nextText = within ?? corpus!.get(surah + 1, 1);
      if (!nextText) continue;
      const parsed = tokenize(text, { profile: "kfgqpc" }), word = parsed.words.at(-1)!;
      if (openingWords(parsed, { verseRef: { surah, ayah } }).some(w => w.index === word.index)) continue;
      const source = alignedTanzilWords(corpus!, tanzil, surah, ayah)?.[word.index];
      const nextWord = tokenize(nextText, { profile: "kfgqpc" }).words[0]!;
      const nextSource = alignedTanzilWords(corpus!, tanzil, within ? surah : surah + 1, within ? ayah + 1 : 1)?.[0];
      if (!source || !nextSource || tanwinSkeleton(source) !== tanwinSkeleton(word) ||
          tanwinSkeleton(nextSource) !== tanwinSkeleton(nextWord) || !HAMZA_FAMILY.has(nextSource.letters[0]?.base ?? -1)) continue;
      const last = source.letters.at(-1), previous = source.letters.at(-2);
      const tanwin = !!last?.tanwin || last?.base === ALEF && !!previous?.tanwin;
      const noon = last?.base === NOON && (last.sukun || !last.vowel && !last.tanwin && !last.shadda);
      if (!tanwin && !noon) continue;
      const targetLast = word.letters.at(-1)!, targetPrior = word.letters.at(-2);
      // A tanwīn written with the small mīm keeps its fatḥah on the alif (4:136).
      const carrier = targetLast.tanwin || targetLast.vowel ? targetLast : targetLast.base === ALEF && targetPrior && (targetPrior.tanwin || last?.base === ALEF && previous?.tanwin) ? targetPrior : targetLast;
      checked++;
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      if (!joined.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start) && failures.length < 25) failures.push(`${surah}:${ayah} missing naql`);
      if (stopped.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start && a.waqfDependent) && failures.length < 25) failures.push(`${surah}:${ayah} stop naql`);
    }
    console.log(`Checked ${checked} source-confirmed tanwīn/nūn junctions before qaṭʿ`);
    expect(checked).toBeGreaterThan(20);
    expect(failures).toEqual([]);
  }, 600000);

  it("also covers source-confirmed endings whose written signs differ", async () => {
    const tanzil = new Map<string, string>();
    for (const line of CORPUS_LINES.split("\n")) {
      const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
      tanzil.set(line.slice(0, second), line.slice(second + 1));
    }
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    let checked = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!, parsed = tokenize(text, { profile: "kfgqpc" }), word = parsed.words.at(-1)!;
      const nextText = corpus!.get(surah, ayah + 1) ?? corpus!.get(surah + 1, 1);
      if (!nextText || openingWords(parsed, { verseRef: { surah, ayah } }).some(w => w.index === word.index)) continue;
      const source = alignedTanzilWords(corpus!, tanzil, surah, ayah)?.[word.index];
      const next = tokenize(nextText, { profile: "kfgqpc" }).words[0]?.letters[0];
      if (!source || tanwinSkeleton(source) !== tanwinSkeleton(word) || !next || next.base === ALEF || HAMZA_FAMILY.has(next.base)) continue;
      const last = source.letters.at(-1), previous = source.letters.at(-2);
      const tanwin = !!last?.tanwin || last?.base === ALEF && !!previous?.tanwin;
      const noon = !tanwin && last?.base === NOON && (last.sukun || !last.vowel && !last.tanwin && !last.shadda);
      const mim = !tanwin && last?.base === MEEM && (last.sukun || !last.vowel && !last.tanwin && !last.shadda);
      if (!tanwin && !noon && !mim) continue;
      const targetLast = word.letters.at(-1)!, targetPrior = word.letters.at(-2);
      const carrier = targetLast.tanwin || targetLast.vowel ? targetLast : targetLast.base === ALEF && targetPrior && (targetPrior.tanwin || last?.base === ALEF && previous?.tanwin) ? targetPrior : targetLast;
      const expected = mim ? next.base === MEEM ? "idgham-shafawi" : next.base === BEH ? "ikhfa-shafawi" : "izhar-shafawi" :
        THROAT_LETTERS.has(next.base) ? "izhar-halqi" : YANMU.has(next.base) ? "idgham-bighunnah" : LAM_REH.has(next.base) ? "idgham-bila-ghunnah" : next.base === BEH ? "iqlab" : IKHFA_LETTERS.has(next.base) ? "ikhfa-haqiqi" : undefined;
      if (!expected) continue;
      checked++;
      const result = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const found = result.annotations.filter(a => family.has(a.rule) && a.range[0] === carrier.start);
      if ((found.length !== 1 || found[0]?.rule !== expected) && failures.length < 30) failures.push(`${surah}:${ayah} expected ${expected}: ${found.map(a => a.rule).join(",") || "none"}`);
    }
    console.log(`Checked ${checked} source-confirmed endings before ordinary consonants`);
    expect(checked).toBeGreaterThan(500);
    expect(failures).toEqual([]);
  }, 600000);

  it("vowels source-confirmed tanwīn before a following article, not at a stop", async () => {
    const tanzil = new Map<string, string>();
    for (const line of CORPUS_LINES.split("\n")) {
      const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
      tanzil.set(line.slice(0, second), line.slice(second + 1));
    }
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    let checked = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!, word = tokenize(text, { profile: "kfgqpc" }).words.at(-1)!;
      const within = corpus!.get(surah, ayah + 1), nextText = within ?? corpus!.get(surah + 1, 1);
      if (!nextText) continue;
      const source = alignedTanzilWords(corpus!, tanzil, surah, ayah)?.[word.index];
      const nextSurah = within ? surah : surah + 1, nextAyah = within ? ayah + 1 : 1;
      const nextSource = alignedTanzilWords(corpus!, tanzil, nextSurah, nextAyah)?.[0];
      const nextWord = tokenize(nextText, { profile: "kfgqpc" }).words[0]!;
      if (!source || !nextSource || tanwinSkeleton(source) !== tanwinSkeleton(word) ||
          nextSource.letters[0]?.base !== HAMZAT_WASL || HAMZA_FAMILY.has(nextSource.letters[2]?.base ?? -1)) continue;
      const last = source.letters.at(-1), previous = source.letters.at(-2);
      if (!last?.tanwin && !(last?.base === ALEF && previous?.tanwin)) continue;
      const first = annotateVerse(nextSurah, nextAyah, { corpus: corpus!, riwayah, startFresh: true });
      const head = first.annotations.find(a => a.rule === "hamzat-wasl" && a.range[0] === nextWord.letters[0]?.start);
      if (!head || !head.derivation.includes("article") && !head.derivation.includes("relative pronoun")) continue;
      const targetLast = word.letters.at(-1)!, targetPrior = word.letters.at(-2);
      const carrier = targetLast.tanwin || targetLast.vowel ? targetLast : targetLast.base === ALEF && targetPrior && (targetPrior.tanwin || last?.base === ALEF && previous?.tanwin) ? targetPrior : targetLast;
      checked++;
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      const ism = nextSource.letters[2]?.base === HAMZAT_WASL && nextSource.letters[3]?.base === SEEN && nextSource.letters[4]?.base === MEEM;
      const expected = ism ? "idgham-bila-ghunnah" : "hamzat-wasl";
      if (!joined.annotations.some(a => a.rule === expected && a.range[0] === carrier.start && (ism || a.derivation.includes("kasrah"))) && failures.length < 25) failures.push(`${surah}:${ayah} missing ${expected}`);
      if (stopped.annotations.some(a => a.rule === expected && a.range[0] === carrier.start && a.waqfDependent) && failures.length < 25) failures.push(`${surah}:${ayah} stop ${expected}`);
    }
    console.log(`Checked ${checked} source-confirmed tanwīn junctions before articles`);
    expect(checked).toBeGreaterThan(10);
    expect(failures).toEqual([]);
  }, 600000);

  it("vowels source-confirmed tanwīn or sākin nūn before a connecting hamzah in a non-article", async () => {
    const tanzil = new Map<string, string>();
    for (const line of CORPUS_LINES.split("\n")) {
      const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
      tanzil.set(line.slice(0, second), line.slice(second + 1));
    }
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    let checked = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!, word = tokenize(text, { profile: "kfgqpc" }).words.at(-1)!;
      const within = corpus!.get(surah, ayah + 1), nextText = within ?? corpus!.get(surah + 1, 1);
      if (!nextText) continue;
      const source = alignedTanzilWords(corpus!, tanzil, surah, ayah)?.[word.index];
      const nextSurah = within ? surah : surah + 1, nextAyah = within ? ayah + 1 : 1;
      const nextSource = alignedTanzilWords(corpus!, tanzil, nextSurah, nextAyah)?.[0];
      const nextWord = tokenize(nextText, { profile: "kfgqpc" }).words[0]!;
      if (!source || !nextSource || tanwinSkeleton(source) !== tanwinSkeleton(word) ||
          tanwinSkeleton(nextSource) !== tanwinSkeleton(nextWord) || nextSource.letters[0]?.base !== HAMZAT_WASL || nextSource.letters[1]?.base === 0x0644) continue;
      const last = source.letters.at(-1), previous = source.letters.at(-2);
      const tanwin = !!last?.tanwin || last?.base === ALEF && !!previous?.tanwin;
      const noon = last?.base === NOON && (last.sukun || !last.vowel && !last.tanwin && !last.shadda);
      if (!tanwin && !noon) continue;
      const targetLast = word.letters.at(-1)!, targetPrior = word.letters.at(-2);
      const carrier = targetLast.tanwin || targetLast.vowel ? targetLast : targetLast.base === ALEF && targetPrior && (targetPrior.tanwin || last?.base === ALEF && previous?.tanwin) ? targetPrior : targetLast;
      checked++;
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      if (!joined.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === carrier.start) && failures.length < 25) failures.push(`${surah}:${ayah} before ${tanwinSkeleton(nextSource)} third=${nextSource.letters[2]?.vowel ?? "none"}`);
      if (stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === carrier.start && a.waqfDependent) && failures.length < 25) failures.push(`${surah}:${ayah} stop`);
    }
    console.log(`Checked ${checked} source-confirmed nūn/tanwīn junctions before non-article wasl`);
    expect(failures).toEqual([]);
  }, 600000);

  it("accounts for each written tanwīn, sākin nūn, or sākin mīm at a verse end", async () => {
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    const contact = new Set([...family, "naql", "hamzat-wasl"]);
    let checked = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!, within = corpus!.get(surah, ayah + 1);
      const following = within ?? corpus!.get(surah + 1, 1);
      if (!following) continue;
      const parsed = tokenize(text, { profile: "kfgqpc" }), word = parsed.words.at(-1)!;
      if (openingWords(parsed, { verseRef: { surah, ayah } }).some(w => w.index === word.index)) continue;
      const last = word.letters.at(-1)!, prior = word.letters.at(-2);
      const carrier = last.tanwin ? last : last.base === ALEF && prior?.tanwin ? prior : last;
      if (!carrier.tanwin && !([NOON, MEEM].includes(carrier.base) && isSakin(carrier))) continue;
      checked++;
      const result = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const found = result.annotations.filter(a => contact.has(a.rule) && a.range[0] === carrier.start);
      if (found.length !== 1 && failures.length < 40) {
        const next = tokenize(following, { profile: "kfgqpc" }).words[0]!;
        failures.push(`${surah}:${ayah} final=${carrier.base.toString(16)} next=${tanwinSkeleton(next)} found=${found.map(a => a.rule).join(",") || "none"}`);
      }
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      const stoppedContact = stopped.annotations.filter(a => contact.has(a.rule) && a.range[0] === carrier.start && a.waqfDependent);
      if (stoppedContact.length && failures.length < 40) failures.push(`${surah}:${ayah} stop=${stoppedContact.map(a => a.rule).join(",")}`);
    }
    console.log(`Checked ${checked} written tanwīn/nūn/mīm verse endings with a following verse`);
    expect(checked).toBeGreaterThan(1000);
    expect(failures).toEqual([]);
  }, 600000);

  it("derives source-confirmed non-nūn consonant naql before qaṭʿ across verse ends", async () => {
    const tanzil = new Map<string, string>();
    for (const line of CORPUS_LINES.split("\n")) {
      const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
      tanzil.set(line.slice(0, second), line.slice(second + 1));
    }
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    let checked = 0, kitabiyah = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!, parsed = tokenize(text, { profile: "kfgqpc" }), word = parsed.words.at(-1)!;
      const within = corpus!.get(surah, ayah + 1), nextText = within ?? corpus!.get(surah + 1, 1);
      if (!nextText || openingWords(parsed, { verseRef: { surah, ayah } }).some(w => w.index === word.index)) continue;
      const source = alignedTanzilWords(corpus!, tanzil, surah, ayah)?.[word.index];
      const nextSource = alignedTanzilWords(corpus!, tanzil, within ? surah : surah + 1, within ? ayah + 1 : 1)?.[0];
      const nextWord = tokenize(nextText, { profile: "kfgqpc" }).words[0]!;
      if (!source || !nextSource || tanwinSkeleton(source) !== tanwinSkeleton(word) ||
          tanwinSkeleton(nextSource) !== tanwinSkeleton(nextWord) || !HAMZA_FAMILY.has(nextSource.letters[0]?.base ?? -1) || !nextSource.letters[0]?.vowel) continue;
      let original = source.letters.at(-1), before = source.letters.at(-2), carrier = word.letters.at(-1);
      const beforeWaw = source.letters.at(-3);
      if (original?.base === ALEF && before?.base === WAW && beforeWaw?.vowel === "fatha" && isSakin(before) && carrier?.base === ALEF && word.letters.at(-2)?.base === WAW) {
        original = before; before = beforeWaw; carrier = word.letters.at(-2);
      }
      if (!original || !carrier || original.base !== carrier.base || [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, NOON, MEEM].includes(original.base) ||
          !(original.sukun || !original.vowel && !original.tanwin && !original.shadda) ||
          original.base === WAW && before?.vowel === "damma" || original.base === YEH && before?.vowel === "kasra") continue;
      checked++;
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      if (surah === 69 && ayah === 18) {
        // Al-Wāfī on 234: the default retains sukūn in kitābiyah innī;
        // naql is the other reading, coupled to idghām at māliyah halaka.
        kitabiyah++;
        const alternative = annotateVerse(surah, ayah, { corpus: corpus!, riwayah: { ...riwayah, kitabiyahHa: "naql" } });
        if (!joined.annotations.some(a => a.rule === "izhar-riwayah" && a.range[0] === carrier.start && a.citation.lines.includes(234)) ||
            joined.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start) ||
            !alternative.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start && a.citation.lines.includes(234)) ||
            stopped.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start && a.waqfDependent))
          failures.push(`${surah}:${ayah} kitābiyah readings`);
        continue;
      }
      if (!joined.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start) && failures.length < 25) failures.push(`${surah}:${ayah} missing consonant naql`);
      if (joined.annotations.some(a => a.rule === "qalqalah-sughra" && a.range[0] === carrier.start) && failures.length < 25) failures.push(`${surah}:${ayah} qalqalah despite naql`);
      if (stopped.annotations.some(a => a.rule === "naql" && a.range[0] === carrier.start && a.waqfDependent) && failures.length < 25) failures.push(`${surah}:${ayah} stop naql`);
    }
    console.log(`Checked ${checked} source-confirmed non-nūn consonants before qaṭʿ`);
    expect(checked).toBeGreaterThan(0);
    expect(kitabiyah).toBe(1);
    expect(failures).toEqual([]);
  }, 600000);

  it("vowels source-confirmed final sākin consonants before connecting hamzah", async () => {
    const tanzil = new Map<string, string>();
    for (const line of CORPUS_LINES.split("\n")) {
      const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
      tanzil.set(line.slice(0, second), line.slice(second + 1));
    }
    const riwayah = { ...WARSH_AZRAQ, surahBoundary: "wasl" as const, beforeBaraa: "wasl" as const };
    let checked = 0;
    const failures: string[] = [];
    for (const [index, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
      if (index % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
      const text = corpus!.get(surah, ayah)!, parsed = tokenize(text, { profile: "kfgqpc" }), word = parsed.words.at(-1)!;
      const within = corpus!.get(surah, ayah + 1), nextText = within ?? corpus!.get(surah + 1, 1);
      if (!nextText || openingWords(parsed, { verseRef: { surah, ayah } }).some(w => w.index === word.index)) continue;
      const source = alignedTanzilWords(corpus!, tanzil, surah, ayah)?.[word.index];
      const nextSource = alignedTanzilWords(corpus!, tanzil, within ? surah : surah + 1, within ? ayah + 1 : 1)?.[0];
      const nextWord = tokenize(nextText, { profile: "kfgqpc" }).words[0]!;
      if (!source || !nextSource || tanwinSkeleton(source) !== tanwinSkeleton(word) ||
          tanwinSkeleton(nextSource) !== tanwinSkeleton(nextWord) || nextSource.letters[0]?.base !== HAMZAT_WASL ||
          HAMZA_FAMILY.has(nextSource.letters[2]?.base ?? -1) || nextSource.letters[2]?.base === HAMZAT_WASL) continue;
      const original = source.letters.at(-1), before = source.letters.at(-2), carrier = word.letters.at(-1);
      const pluralMim = original?.base === MEEM && !!before &&
        (before.base === HEH && (before.vowel === "kasra" || before.vowel === "damma") ||
         [KAF, TEH].includes(before.base) && before.vowel === "damma");
      if (!original || !carrier || original.base !== carrier.base ||
          [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, NOON].includes(original.base) ||
          !(original.sukun || !original.vowel && !original.tanwin && !original.shadda || pluralMim && original.vowel === "damma") ||
          original.base === WAW && before?.vowel === "damma" || original.base === YEH && before?.vowel === "kasra") continue;
      checked++;
      const joined = annotateVerse(surah, ayah, { corpus: corpus!, riwayah });
      const stopped = annotateVerse(surah, ayah, { corpus: corpus!, riwayah, mode: "stop" });
      if (!joined.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === carrier.start) && failures.length < 40)
        failures.push(`${surah}:${ayah} final=${original.base.toString(16)} before ${tanwinSkeleton(nextSource)}`);
      if (stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === carrier.start && a.waqfDependent) && failures.length < 40)
        failures.push(`${surah}:${ayah} stop`);
    }
    console.log(`Checked ${checked} source-confirmed final consonants before connecting hamzah`);
    expect(failures).toEqual([]);
  }, 600000);

});
