import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import type { Annotation } from "../src/annotation.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, HAMZA_FAMILY, HAMZAT_WASL, HEH, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../src/chars.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { tanwinSkeleton } from "../src/riwayat/common/tanwin-key.js";
import { restoredInitialQatOnset, restoredQatOnset } from "../src/riwayat/warsh/start-qat.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

it.skipIf(!existsSync(path))("keeps remote words unchanged at every stop and agrees at verse ends", async () => {
  const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number; aya_text: string }[];
  const corpus = loadRiwayahCorpus(rows);
  const tanzil = new Map(CORPUS_LINES.split("\n").map(line => {
    const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
    return [line.slice(0, second), line.slice(second + 1)] as const;
  }));
  const opts = { corpus, riwayah: WARSH_AZRAQ };
  const failures: string[] = [];
  const endingCounts: Record<string, number> = {};
  const flaggedEndings: Record<string, { count: number; examples: string[] }> = {};
  const freshFailures: string[] = [];
  const qatVowelDifferences: string[] = [];
  const qatMisclassified: string[] = [];
  const firstWordQatUnwrittenExamples: string[] = [];
  const freshAlignmentExamples: string[] = [];
  const unoffered: Record<string, { count: number; examples: string[] }> = {};
  const unofferedHaWords: Record<string, { count: number; example: string }> = {};
  const unofferedGlides: Record<string, number> = {};
  const shortenedYuhyi: Record<string, { count: number; examples: string[] }> = {};
  const shortenedHayyOthers: Record<string, { count: number; examples: string[] }> = {};
  const missedRestoredAlif: string[] = [];
  let checkedRestoredAlif = 0;
  const missingAlignedIwad: string[] = [];
  let checkedAlignedIwad = 0;
  const flaggedIwad: Record<string, { count: number; examples: string[] }> = {};
  const flaggedInternalVowels: Record<string, { count: number; examples: string[] }> = {};
  const flaggedVowelForms: Record<string, { count: number; example: string }> = {};
  let freshMissing = 0, leakedNaql = 0, firstWordWaslChecked = 0, restoredQatChecked = 0;
  let qatVowelDifferenceCount = 0, recoveredQatEvidence = 0, visibleQatVariants = 0, unresolvedQatEvidence = 0;
  let firstWordQatChecked = 0, firstWordQatUnwritten = 0, firstWordQatRecovered = 0, firstWordQatUnresolved = 0;
  let unalignedInitialWords = 0, variantInitialWords = 0;
  let compressedQatChecked = 0;
  let stops = 0, finalYaSeats = 0, replacedBeforeFinal = 0, publicQatVowels = 0, inclinedStopVowels = 0;
  const classFailures: string[] = [];
  const crossJunctionRules = new Set(["naql", "iqlab", "madd-munfasil", "hamzatayn-kalimatayn", "tashil-hamzah", "ibdal-hamzah",
    "ikhfa-haqiqi", "izhar-halqi", "ikhfa-shafawi", "izhar-shafawi", "sila-ha-kinayah", "sila-mim-jam", "qalqalah-sughra"]);
  for (const [rowIndex, { sura_no: surah, aya_no: ayah }] of rows.entries()) {
    // Let Vitest service its worker RPC while the corpus pass is running.
    if (rowIndex % 16 === 0) await new Promise<void>(resolve => setImmediate(resolve));
    const connected = annotateVerse(surah, ayah, opts);
    const words = tokenize(connected.text, { profile: "kfgqpc" }).words;
    const source = alignedTanzilWords(corpus, tanzil, surah, ayah);
    const first = words[0], firstSource = source?.[0], firstLetter = first?.letters[0], sourceFirst = firstSource?.letters[0];
    if (first && firstSource && firstLetter?.base === ALEF && sourceFirst?.base === HAMZAT_WASL) {
      firstWordWaslChecked++;
      const fresh = annotateVerse(surah, ayah, { ...opts, startFresh: true });
      if (!fresh.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === firstLetter.start)) {
        freshMissing++;
        if (freshFailures.length < 20) freshFailures.push(`${surah}:${ayah}:0: verse-initial waṣl word has no fresh-start annotation`);
      }
    }
    if (first && firstLetter?.base === ALEF && !firstSource) {
      unalignedInitialWords++;
      if (freshAlignmentExamples.length < 20) freshAlignmentExamples.push(`${surah}:${ayah}:0 unaligned`);
    } else if (first && firstLetter?.base === ALEF && firstSource && tanwinSkeleton(firstSource) !== tanwinSkeleton(first)) {
      variantInitialWords++;
      if (freshAlignmentExamples.length < 20) freshAlignmentExamples.push(`${surah}:${ayah}:0 variant`);
    }
    if (first && firstSource && firstLetter?.base === ALEF && sourceFirst && HAMZA_FAMILY.has(sourceFirst.base) &&
        (tanwinSkeleton(firstSource) === tanwinSkeleton(first) || !!restoredInitialQatOnset(first, firstSource))) {
      firstWordQatChecked++;
      if (!firstLetter.vowel) {
        firstWordQatUnwritten++;
        if (restoredInitialQatOnset(first, firstSource)?.confidence === "certain") {
          firstWordQatRecovered++;
          const fresh = annotateVerse(surah, ayah, { ...opts, startFresh: true });
          const expected = restoredInitialQatOnset(first, firstSource)!;
          if (!fresh.annotations.some(a => a.rule === "hamzat-qat" && a.range[0] === first.start && a.wajh?.selected === expected.vowel))
            classFailures.push(`${surah}:${ayah}:0 missing public qaṭʿ`);
          else publicQatVowels++;
        }
        else firstWordQatUnresolved++;
        if (firstWordQatUnwrittenExamples.length < 20) firstWordQatUnwrittenExamples.push(`${surah}:${ayah}: ${sourceFirst.vowel ?? "none"}`);
      }
    }
    const finalStop = annotateVerse(surah, ayah, { ...opts, mode: "stop" });
    for (const annotation of finalStop.annotations) {
      if (!["waqf-vowel", "madd-iwad", "madd-arid-lissukun"].includes(annotation.rule)) continue;
      const key = `${annotation.rule}:${annotation.confidence}`;
      endingCounts[key] = (endingCounts[key] ?? 0) + 1;
      if (annotation.rule === "waqf-vowel" && annotation.confidence === "flagged") {
        const followingText = corpus.get(surah, ayah + 1);
        const next = followingText ? tokenize(followingText, { profile: "kfgqpc" }).words[0]?.letters[0] : undefined;
        const nextSource = followingText ? alignedTanzilWords(corpus, tanzil, surah, ayah + 1)?.[0]?.letters[0] : undefined;
        const kind = !source?.at(-1) ? "unaligned" : !next ? "no-following-word" :
          nextSource?.base === HAMZAT_WASL ? "following-wasl" :
          nextSource && HAMZA_FAMILY.has(nextSource.base) ? "following-qat" : "other";
        const group = flaggedEndings[kind] ??= { count: 0, examples: [] };
        group.count++;
        // Keep the remaining verse-end references, so each can be checked
        // against the transmitted reading without running another sweep.
        if (group.examples.length < 100) group.examples.push(`${surah}:${ayah}`);
      }
    }
    for (let index = 0; index < words.length; index++) {
      const stopped = annotateVerse(surah, ayah, { ...opts, stopAt: index });
      stops++;
      const ref = `${surah}:${ayah}:${index}`;
      const stopWord = words[index]!;
      const maq = stopWord.letters.at(-1), nextWord = words[index + 1], originalWord = source?.[index];
      for (const inclination of stopped.annotations.filter(a=>["taqlil","dhawat-al-ya","fath-ra"].includes(a.rule) &&
        a.range[0]>=stopWord.start && a.range[1]<=stopWord.end && a.appliesIn!=="wasl")) {
        const vowel=stopWord.letters.filter((l,i)=>([ALEF,ALEF_MAKSURA,DAGGER_ALIF].includes(l.base) ||
          l.base===YEH && l===maq && stopWord.letters[i-1]?.vowel==="fatha") &&
          inclination.range[0]<=l.start && inclination.range[1]>=l.end && !l.vowel && !l.tanwin && !l.shadda).at(-1);
        if (!vowel) continue;
        inclinedStopVowels++;
        const counts=stopped.annotations.filter(a=>a.counts!==undefined && (a.rule.startsWith("madd-") || a.rule==="hamzatayn-kalima") &&
          a.range[0]<=vowel.start && a.range[1]>=vowel.end);
        if (counts.length!==1 || stopped.annotations.some(a=>a.rule==="silent" && a.range[0]===vowel.start))
          classFailures.push(`${ref}: inclined sounded vowel has ${counts.length} counted lengths or a silence label`);
      }
      const beforeSeat = stopWord.letters.at(-2);
      if (maq && [YEH, ALEF_MAKSURA].includes(maq.base)) {
        finalYaSeats++;
        if (beforeSeat?.vowel === "kasra" && stopped.annotations.some(a =>
          (a.rule === "taqlil" || a.rule === "dhawat-al-ya") && a.range[1] === maq.end &&
          a.derivation.startsWith("at the stop the suppressed alif returns")))
          classFailures.push(`${ref}: true long yāʾ was inclined`);
      }
      if (maq && beforeSeat && (maq.vowel || maq.tanwin) && maq.tanwin !== "fath" && !beforeSeat.vowel && // the wāw of fal-yuwaddi moves and has no length
          stopped.annotations.some(a => a.rule === "ibdal-hamzah" && a.range[0] === beforeSeat.start && a.range[1] === beforeSeat.end)) {
        replacedBeforeFinal++;
        const madds = stopped.annotations.filter(a => a.rule.startsWith("madd-") && a.range[0] <= beforeSeat.start && a.range[1] > beforeSeat.start);
        if (!madds.some(a => a.rule === "madd-arid-lissukun" || a.rule === "madd-muttasil" || a.rule.startsWith("madd-lazim-")) ||
            madds.some(a => a.rule === "madd-tabii" || a.rule === "madd-lin"))
          classFailures.push(`${ref}: replacement length ${madds.map(a => a.rule).join(",")}`);
      }
      const flaggedVowel = stopped.annotations.find(a => a.rule === "waqf-vowel" && a.confidence === "flagged" &&
        a.range[0] >= stopWord.start && a.range[1] <= stopWord.end);
      if (flaggedVowel) {
        const onset = nextWord?.letters[0];
        const kind = !onset ? "verse-end" : onset.base === HAMZAT_WASL ? "wasl" : onset.base === ALEF ? "alif" : "other";
        const group = flaggedInternalVowels[kind] ??= { count: 0, examples: [] };
        group.count++;
        if (group.examples.length < 20) group.examples.push(`${ref} ${tanwinSkeleton(stopWord)}`);
        const stem = `${tanwinSkeleton(stopWord)}:${maq?.vowel ?? maq?.tanwin ?? "other"}`;
        const form = flaggedVowelForms[stem] ??= { count: 0, example: ref };
        form.count++;
      }
      const iwad = stopped.annotations.find(a => a.rule === "madd-iwad" && a.range[0] >= stopWord.start && a.range[1] <= stopWord.end);
      const originalFatḥ = !!originalWord && originalWord.letters.slice(-2).some(l => l.tanwin === "fath");
      if (iwad?.confidence === "flagged") {
        const kind = originalFatḥ ? "source-tanwin" : originalWord ? "source-other" : "unaligned";
        const group = flaggedIwad[kind] ??= { count: 0, examples: [] };
        group.count++;
        if (group.examples.length < 12) group.examples.push(ref);
      }
      if (originalFatḥ && originalWord && tanwinSkeleton(originalWord) === tanwinSkeleton(stopWord) &&
          nextWord?.letters[0]?.base === BEH && maq &&
          ([ALEF, ALEF_MAKSURA].includes(maq.base) || HAMZA_FAMILY.has(maq.base)) &&
          stopWord.letters.at(-2)?.base !== TEH_MARBUTA) {
        checkedAlignedIwad++;
        if (!iwad && missingAlignedIwad.length < 30) missingAlignedIwad.push(ref);
      }
      const originalEnd = originalWord?.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).at(-1);
      if (maq?.base === ALEF_MAKSURA && !maq.vowel && !maq.tanwin && !maq.shadda && !maq.sukun &&
          nextWord?.letters[0] && originalEnd?.base === ALEF_MAKSURA && tanwinSkeleton(originalWord!) === tanwinSkeleton(stopWord) &&
          stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === nextWord.letters[0]!.start)) {
        checkedRestoredAlif++;
        if (!stopped.annotations.some(a => a.rule.startsWith("madd-") && a.range[0] <= maq.start && a.range[1] >= maq.end) &&
            missedRestoredAlif.length < 30) missedRestoredAlif.push(ref);
      }
      if (tanwinSkeleton(stopWord) === "يحي" && stopWord.letters[0]?.vowel === "damma" &&
          stopWord.letters.at(-1)?.base === YEH && stopWord.letters.at(-1)?.vowel === "kasra") {
        const restored = stopped.annotations.some(a => a.rule === "madd-tabii" && a.range[0] === stopWord.letters.at(-1)!.start);
        const key = restored ? "restored" : "not-restored";
        const group = shortenedYuhyi[key] ??= { count: 0, examples: [] };
        group.count++;
        if (group.examples.length < 5) group.examples.push(ref);
      }
      const stem = tanwinSkeleton(stopWord);
      if (["نحي", "تحي", "احي", "واحي", "ويحي", "لمحي"].includes(stem) &&
          (stopWord.letters[0]?.vowel === "damma" || ["واحي", "ويحي", "لمحي"].includes(stem) && stopWord.letters[1]?.vowel === "damma") &&
          stopWord.letters.at(-1)?.base === YEH && stopWord.letters.at(-1)?.vowel === "kasra") {
        const restored = stopped.annotations.some(a => a.rule === "madd-tabii" && a.range[0] === stopWord.letters.at(-1)!.start);
        const group = shortenedHayyOthers[`${stem}:${restored ? "restored" : "not-restored"}`] ??= { count: 0, examples: [] };
        group.count++;
        if (group.examples.length < 5) group.examples.push(ref);
      }
      const writtenLast = stopWord.letters.at(-1), prior = stopWord.letters.at(-2);
      const last = writtenLast && [SMALL_WAW, SMALL_YEH].includes(writtenLast.base) && prior?.base === HEH ? prior : writtenLast;
      if (last && [HEH, WAW, YEH].includes(last.base) && (last.vowel === "damma" || last.vowel === "kasra" ||
          last.tanwin === "damm" || last.tanwin === "kasr") &&
          !stopped.annotations.some(a => a.rule === "waqf-vowel" && a.range[0] === last.start)) {
        const before = stopWord.letters[stopWord.letters.indexOf(last) - 1];
        const kind = last.base !== HEH ? (last.shadda ? "doubled" : "single") :
          before && [ALEF, DAGGER_ALIF].includes(before.base) && !before.vowel ? "after-alif" :
          before?.base === WAW && !before.vowel ? "after-sakin-waw" : before?.base === YEH && !before.vowel ? "after-sakin-ya" :
          before?.vowel === "damma" || before?.vowel === "kasra" ? "after-damm-kasr" : "other";
        const key = `${String.fromCodePoint(last.base)}:${kind}`;
        const item = unoffered[key] ??= { count: 0, examples: [] };
        item.count++;
        if (item.examples.length < (last.base === HEH ? 10 : 40)) item.examples.push(last.base === HEH ? ref : `${ref} ${stem}`);
        if (last.base === HEH) {
          const wordKey = tanwinSkeleton(stopWord);
          const entry = unofferedHaWords[wordKey] ??= { count: 0, example: ref };
          entry.count++;
        } else unofferedGlides[`${String.fromCodePoint(last.base)}:${stem}`] = (unofferedGlides[`${String.fromCodePoint(last.base)}:${stem}`] ?? 0) + 1;
      }
      const incoming = (items: Annotation[]) => items.filter(a => a.range[0] < stopWord.start &&
        a.range[1] > stopWord.start && a.range[1] <= stopWord.end).map(a => JSON.stringify(a)).sort();
      if (JSON.stringify(incoming(stopped.annotations)) !== JSON.stringify(incoming(connected.annotations))) {
        if (failures.length < 20) failures.push(`${ref}: preceding junction changed`);
      }
      if (index === words.length - 1) {
        if (JSON.stringify(stopped.annotations) !== JSON.stringify(finalStop.annotations) && failures.length < 20) failures.push(`${ref}: final stop differs`);
        continue;
      }
      const freshWord = words[index + 1]!;
      const original = source?.[index + 1], first = freshWord.letters[0];
      if (first?.base === ALEF && original?.letters[0]?.base === HAMZAT_WASL &&
          !stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === first.start)) {
        freshMissing++;
        if (freshFailures.length < 20) freshFailures.push(`${ref}: aligned waṣl word has no fresh-start annotation`);
      }
      if (first?.base === ALEF && !original) {
        unalignedInitialWords++;
        if (freshAlignmentExamples.length < 20) freshAlignmentExamples.push(`${ref} next unaligned`);
      } else if (first?.base === ALEF && original && tanwinSkeleton(original) !== tanwinSkeleton(freshWord)) {
        variantInitialWords++;
        if (freshAlignmentExamples.length < 20) freshAlignmentExamples.push(`${ref} next variant`);
      }
      const naql = first && connected.annotations.find(a => a.rule === "naql" && a.range[0] < freshWord.start && a.range[1] === first.end);
      const connectedNaql = first && original?.letters[0] && HAMZA_FAMILY.has(original.letters[0].base) && naql;
      if (first?.base === ALEF && !first.vowel && original && !naql && tanwinSkeleton(freshWord) === "ال" && tanwinSkeleton(original) === "اال") {
        compressedQatChecked++;
        const evidence=restoredInitialQatOnset(freshWord,original);
        if (!evidence || !stopped.annotations.some(a => a.rule === "hamzat-qat" && a.range[0] === first.start && a.wajh?.selected === evidence.vowel) ||
            !stopped.annotations.some(a => a.rule === "madd-badal" && a.range[0] >= freshWord.start && a.range[1] <= freshWord.end)) {
          if (freshFailures.length < 20) freshFailures.push(`${ref}: compressed āla onset or badal was not recovered`);
        }
      }
      if (connectedNaql && first && original?.letters[0]) {
        restoredQatChecked++;
        if (first.vowel !== original.letters[0].vowel) {
          qatVowelDifferenceCount++;
          if (qatVowelDifferences.length < 30) qatVowelDifferences.push(`${ref}: target ${first.vowel ?? "none"}, source ${original.letters[0].vowel ?? "none"}`);
          const evidence = restoredQatOnset(freshWord, original, stopWord, naql);
          const namedVariant = first.vowel === "kasra" && naql?.confidence === "certain" &&
            (naql.citation.lines.includes(791) && naql.citation.lines.includes(792) || naql.citation.lines.includes(1020));
          if (namedVariant) visibleQatVariants++;
          else if (evidence?.confidence === "certain") {
            recoveredQatEvidence++;
            if (!stopped.annotations.some(a => a.rule === "hamzat-qat" && a.range[0] === first.start && a.wajh?.selected === evidence.vowel))
              classFailures.push(`${ref}: missing public qaṭʿ`);
            else publicQatVowels++;
          }
          else unresolvedQatEvidence++;
        }
        if (stopped.annotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === first.start) && qatMisclassified.length < 30)
          qatMisclassified.push(ref);
      }
      if (connectedNaql && stopped.annotations.some(a => a.rule === "silent" && a.range[0] === first!.start && a.citation.lines.includes(226))) {
        leakedNaql++;
        if (freshFailures.length < 20) freshFailures.push(`${ref}: transferred hamzah remains silent at a fresh start`);
      }
      const remote = (items: Annotation[]) => items.filter(a => a.range[1] <= stopWord.start || a.range[0] >= freshWord.end);
      // Breaking a passage can change the alternatives paired by al-Qāḍī,
      // and their source metadata. It cannot change a remote rule, its
      // selected reading, its count, weight or any other explanation.
      const core = (a: Annotation) => {
        const { wajh, tahrirat: _source, transmittedReadings: _readings, ...rest } = a;
        return JSON.stringify({ ...rest, ...(wajh ? { wajh: { selected: wajh.selected } } : {}) });
      };
      const beforeRemote=remote(connected.annotations), afterRemote=remote(stopped.annotations);
      const beforeEntries=beforeRemote.map(a=>({key:core(a),annotation:a}));
      const afterEntries=afterRemote.map(a=>({key:core(a),annotation:a}));
      const afterByCore=new Map(afterEntries.map(entry=>[entry.key,entry.annotation]));
      const beforeCore=beforeEntries.map(entry=>entry.key).sort(), afterCore=afterEntries.map(entry=>entry.key).sort();
      if (JSON.stringify(beforeCore)!==JSON.stringify(afterCore) && failures.length<20)
        failures.push(`${ref}: remote rule, selection or count changed`);
      else for (const {key,annotation:before} of beforeEntries) {
        const after=afterByCore.get(key);
        if (!after) continue;
        const alternativesChanged=JSON.stringify(before.wajh?.options)!==JSON.stringify(after.wajh?.options);
        const metadataChanged=before.tahrirat!==after.tahrirat || JSON.stringify(before.transmittedReadings)!==JSON.stringify(after.transmittedReadings);
        if (metadataChanged && !alternativesChanged && failures.length<20)
          failures.push(`${ref}: remote source metadata changed without an option change`);
        if (alternativesChanged && ![before.tahrirat,after.tahrirat].some(source=>source?.includes("al-Qāḍī")) && failures.length<20)
          failures.push(`${ref}: remote options changed without the pairing source`);
      }
      const crosses = stopped.annotations.filter(a => a.range[0] < stopWord.end && a.range[1] > freshWord.start &&
        (crossJunctionRules.has(a.rule) || a.rule.startsWith("idgham-")));
      if (crosses.length && failures.length < 20) failures.push(`${ref}: ${crosses.map(a => a.rule).join(", ")} crosses the stop`);
    }
  }
  console.log("Stop-class audit:", { finalYaSeats, replacedBeforeFinal, publicQatVowels, inclinedStopVowels, classFailures: classFailures.slice(0,30) });
  expect(inclinedStopVowels).toBeGreaterThan(0);
  expect(classFailures).toEqual([]);
  console.log("Fresh-start audit:", { freshMissing, leakedNaql, firstWordWaslChecked, restoredQatChecked, qatVowelDifferenceCount,
    recoveredQatEvidence, visibleQatVariants, unresolvedQatEvidence, firstWordQatChecked, firstWordQatUnwritten, firstWordQatRecovered, firstWordQatUnresolved, compressedQatChecked,
    unalignedInitialWords, variantInitialWords, freshAlignmentExamples, firstWordQatUnwrittenExamples, qatVowelDifferences, qatMisclassified, examples: freshFailures });
  console.log("Moving final letters without a stop-vowel label:", unoffered);
  console.log("Unclassified glide forms:", unofferedGlides);
  console.log("Most frequent unclassified hāʾ words:", Object.entries(unofferedHaWords).sort((a,b) => b[1].count - a[1].count).slice(0,50));
  if (process.env.WARSH_STOP_HA_INVENTORY === "1") console.log("Complete hāʾ inventory:", JSON.stringify(unofferedHaWords));
  console.log("Shortened yuḥyī shapes:", shortenedYuhyi);
  console.log("Other shortened ḥayā forms:", shortenedHayyOthers);
  console.log("Source-aligned restored alifs:", { checked: checkedRestoredAlif, missing: missedRestoredAlif });
  console.log("Source-aligned ʿiwaḍ before bāʾ:", { checked: checkedAlignedIwad, missing: missingAlignedIwad });
  console.log("Flagged ʿiwaḍ at internal stops:", flaggedIwad);
  console.log("Flagged vowels at all stops:", flaggedInternalVowels);
  if (process.env.WARSH_STOP_HA_INVENTORY === "1") console.log("Complete flagged vowel inventory:", JSON.stringify(flaggedVowelForms));
  console.log("Verse-end stop annotations:", endingCounts);
  console.log("Flagged verse-end vowel contexts:", flaggedEndings);
  expect(failures).toEqual([]);
  // Independently count whitespace fields containing a base letter,
  // excluding verse numbers and detached pause signs in the supplied text.
  const textWords = rows.reduce((total, row) => total + row.aya_text.split(/\s+/u)
    .filter(field => /[\u0621-\u063a\u0641-\u064a]/u.test(field)).length, 0);
  expect(textWords).toBe(77427);
  expect(stops).toBe(textWords);
  expect(freshFailures).toEqual([]);
  expect(firstWordWaslChecked).toBeGreaterThan(0);
  expect(restoredQatChecked).toBeGreaterThan(0);
  expect(compressedQatChecked).toBe(2);
  expect(qatMisclassified).toEqual([]);
  expect(unresolvedQatEvidence).toBe(0);
  expect(firstWordQatUnresolved).toBe(0);
  expect(missedRestoredAlif).toEqual([]);
  expect(checkedRestoredAlif).toBeGreaterThan(0);
  expect(missingAlignedIwad).toEqual([]);
  expect(checkedAlignedIwad).toBeGreaterThan(0);
  expect(flaggedIwad).toEqual({});
  expect(flaggedEndings).toEqual({});
  expect(flaggedInternalVowels).toEqual({});
  expect(Object.keys(unofferedHaWords).sort()).toEqual(["ارجه"]); // al-Taysīr p. 111: still at a stop unless read with ḍammah
  expect(shortenedYuhyi["not-restored"]?.count ?? 0).toBe(0);
  expect(Object.entries(shortenedHayyOthers).filter(([key]) => key.endsWith(":not-restored"))).toEqual([]);
}, 600_000);
