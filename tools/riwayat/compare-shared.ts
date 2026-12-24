/** Compare rule/range/count multisets, without modifying either engine. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { annotateVerse } from "../../src/verse.js";
import { isMaddLetter, tokenize, type TokenizedVerse } from "../../src/tokenizer.js";
import { annotateShared } from "../../src/riwayat/common/core.js";
import type { Annotation } from "../../src/annotation.js";
import { ALEF, ALEF_MAKSURA, AIN, DAD, FEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, REH, SAD, SEEN, SMALL_WAW, SMALL_YEH, TEH, TEH_MARBUTA, WAW, YEH } from "../../src/chars.js";
import { HAFS_SAKT_SITES } from "../../src/riwayah.js";
import { endsInUnwrittenYa, isJunctionVowel, isYawmaidhin } from "../../src/riwayat/common/junction-vowel.js";
import { boundariesFor } from "../../src/riwayat/common/boundaries.js";
import { readingInput } from "../../src/riwayat/common/reading-input.js";
import { resolveReading } from "../../src/riwayat/common/resolve-reading.js";
import { PRONOMINAL_MIM } from "../../src/riwayat/common/plural-mim.js";

type Totals = { same: number; onlyCore: number; onlyEngine: number; countDifference: number; coreSpanExamples: string[]; engineSpanExamples: string[] };
const totals = new Map<string, Totals>();
const started = Date.now();
const explanations = new Map<string, number>();
const unknown: string[] = [];
const unknownByRule = new Map<string, number>();
const unknownExamplesByRule = new Map<string, string[]>();
let unknownCount = 0;
let engineOmittedCounts = 0, unexplainedCountDifferences = 0;
const countExamples: string[] = [];
const allStops = process.argv.includes("--all-stops");
const summaryOnly = process.argv.includes("--summary");
const spanKey = (a: Annotation) => `${a.rule}:${a.range[0]}:${a.range[1]}`;
function explain(core: readonly Annotation[], engine: readonly Annotation[], verse: TokenizedVerse, surah: number, ayah: number, mode: string, stopAt?: number, startFresh?: boolean): void {
  const coreSpans = new Set(core.map(spanKey)), engineSpans = new Set(engine.map(spanKey));
  const excess = (left: readonly Annotation[], right: readonly Annotation[]) => {
    const available = new Map<string, number>();
    for (const item of right) available.set(spanKey(item), (available.get(spanKey(item)) ?? 0) + 1);
    return left.filter((item) => {
      const key = spanKey(item), count = available.get(key) ?? 0;
      if (!count) return true;
      available.set(key, count - 1);
      return false;
    });
  };
  const at = (offset: number) => {
    for (const word of verse.words) {
      const index = word.letters.findIndex((letter) => letter.start === offset);
      if (index >= 0) return { word, index, letter: word.letters[index]! };
    }
    return undefined;
  };
  const record = (reason: string | undefined, side: string, a: Annotation) => {
    if (reason) explanations.set(reason, (explanations.get(reason) ?? 0) + 1);
    else {
      unknownCount++;
      const family = `${side}:${a.rule}`;
      unknownByRule.set(family, (unknownByRule.get(family) ?? 0) + 1);
      const where = `${surah}:${ayah}:${mode}${stopAt !== undefined ? `:stopAt=${stopAt}` : ""}:${side}:${spanKey(a)}`;
      if (unknown.length < 40) unknown.push(where);
      const examples = unknownExamplesByRule.get(family) ?? [];
      if (examples.length < 80 && !examples.some((example) => example.split(":").slice(0, 2).join(":") === `${surah}:${ayah}`)) examples.push(where);
      unknownExamplesByRule.set(family, examples);
    }
  };
  const nameAfterElidedYa = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.word.index === 0) return false;
    const before = verse.words[target.word.index - 1]!;
    let i = before.letters.length - 1;
    while (i >= 0 && before.letters[i]!.silent === "always") i--;
    const last = before.letters[i], previous = before.letters[i - 1];
    return !!last && [YEH, ALEF_MAKSURA, SMALL_YEH].includes(last.base) && isMaddLetter(before.letters, i) && previous?.vowel === "kasra";
  };
  const nameAfterLinkedTanwin = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.word.index === 0 || target.word.letters[0]?.base !== HAMZAT_WASL) return false;
    const before = verse.words[target.word.index - 1]!.letters;
    const last = before.at(-1), previous = before.at(-2);
    return !!last && (last.tanwin !== null || ([ALEF, ALEF_MAKSURA].includes(last.base) && previous?.tanwin !== null && previous?.tanwin !== undefined));
  };
  const freshNameAfterStop = (a: Annotation) => {
    const target = at(a.range[0]);
    return !!target && stopAt !== undefined && target.word.index === stopAt + 1 && target.word.letters[0]?.base === HAMZAT_WASL;
  };
  const falseNimatVerb = (a: Annotation) => {
    const target = at(a.range[0]), letters = target?.word.letters;
    if (!target || !letters || target.letter.base !== TEH || target.index < 3) return false;
    const n = letters[target.index - 3], ain = letters[target.index - 2], mim = letters[target.index - 1];
    return n?.base === NOON && !n.vowel && ain?.base === AIN && ain.vowel === "fatha" && mim?.base === MEEM && !mim.vowel;
  };
  const falseOpenTaVerb = (a: Annotation) => {
    const target = at(a.range[0]), letters = target?.word.letters;
    if (!target || !letters || target.letter.base !== TEH) return false;
    const [a1, a2, a3] = letters.slice(Math.max(0, target.index - 3), target.index);
    // ʿanat/laʿanat have moving ʿayn, unlike the noun laʿnat; ḥasunat
    // has an undoubled nūn, unlike the noun sunnat.
    return !!a1 && !!a2 && !!a3 && ((a1.base === LAM && a2.base === AIN && a2.vowel === "fatha" && a3.base === NOON && a3.vowel === "fatha") ||
      (a2.base === SEEN && a2.vowel === "damma" && a3.base === NOON && a3.vowel === "fatha" && !a3.shadda));
  };
  const prefixedNimat = (a: Annotation) => {
    const target = at(a.range[0]), letters = target?.word.letters;
    if (!target || !letters || target.index < 5 || target.letter.base !== TEH) return false;
    const [n, ain, mim] = letters.slice(target.index - 3, target.index);
    return n?.base === NOON && n.vowel === "kasra" && ain?.base === AIN && !ain.vowel && mim?.base === MEEM && mim.vowel === "fatha";
  };
  const anaBeforeWasl = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.letter.base !== ALEF || target.letter.silent) return false;
    const letters = target.word.letters, offset = letters[0] && [WAW, FEH].includes(letters[0]!.base) ? 1 : 0;
    return letters.length === offset + 3 && target.index === offset + 2 && !!letters[offset] && HAMZA_FAMILY.has(letters[offset]!.base) &&
      letters[offset]!.vowel === "fatha" && letters[offset + 1]?.base === NOON && letters[offset + 1]?.vowel === "fatha" &&
      !letters[offset + 1]?.shadda && verse.words[target.word.index + 1]?.letters[0]?.base === HAMZAT_WASL;
  };
  const wordEnd = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target) return undefined;
    const positions = target.word.letters.map((letter, index) => ({ word: target.word.index, letter: index, range: [letter.start, letter.end] as const,
      base: letter.base, vowel: letter.vowel, tanwin: letter.tanwin, shadda: letter.shadda, sukun: letter.sukun, silent: letter.silent ? "always" as const : null }));
    return { positions: positions.filter(p => !p.silent), wasl: verse.words[target.word.index + 1]?.letters[0]?.base === HAMZAT_WASL };
  };
  // Shāṭibiyyah 373: no rawm on a vowel of the junction, nor on yawmaʾidhin.
  const particleWithTemporaryVowel = (a: Annotation) => {
    const end = wordEnd(a);
    return !!end && (end.wasl && isJunctionVowel(end.positions) || isYawmaidhin(end.positions));
  };
  // Al-Nashr on stopping by the writing: all stop with yāʾ on yuḥyī.
  const yaRestored = (a: Annotation) => {
    const end = wordEnd(a);
    return !!end && endsInUnwrittenYa(end.positions);
  };
  const pluralMimStop = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.letter.base !== MEEM || mode !== "stop") return false;
    const options = stopAt === undefined ? {} : { stopAt };
    const reading = resolveReading(verse.text, readingInput(verse, boundariesFor(verse, options, stopAt === undefined ? "stop" : "continue")));
    return PRONOMINAL_MIM.isMimJam({ word: target.word.index, letter: target.index, range: [target.letter.start, target.letter.end] }, reading);
  };
  const openingNasalMerger = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.letter.base !== LAM || target.word.letters[target.index + 1]?.base !== MEEM) return false;
    return target.word.letters.every((letter) => !letter.vowel && !letter.tanwin && !letter.shadda);
  };
  const linWawMerger = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.letter.base !== WAW || target.index === 0 || target.word.letters[target.index - 1]?.vowel !== "fatha" ||
        target.letter.vowel || target.letter.tanwin || target.letter.shadda) return false;
    const tail = target.word.letters.slice(target.index + 1), next = verse.words[target.word.index + 1];
    return tail.every((letter) => letter.base === ALEF && !letter.vowel && !letter.tanwin && !letter.shadda) && next?.letters[0]?.base === WAW;
  };
  const stoppedMaqsurahBeforeWasl = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.letter.base !== ALEF_MAKSURA || stopAt !== target.word.index ||
        target.index !== target.word.letters.length - 1 || target.index === 0 ||
        target.word.letters[target.index - 1]?.vowel !== "fatha") return false;
    return verse.words[target.word.index + 1]?.letters[0]?.base === HAMZAT_WASL;
  };
  const verseFinalBareMaqsurah = (a: Annotation) => {
    const target = at(a.range[0]);
    return !!target && target.letter.base === ALEF_MAKSURA && target.word.index === verse.words.length - 1 &&
      target.index === target.word.letters.length - 1 && target.index > 0 &&
      target.word.letters[target.index - 1]?.vowel === "fatha";
  };
  const coalescedSunLam = (a: Annotation) => {
    const target = at(a.range[0]);
    return !!target && target.letter.base === LAM && target.letter.shadda && target.letter.vowel === "fatha" &&
      target.word.letters[target.index - 1]?.base === HAMZAT_WASL && target.word.letters[target.index + 1]?.base === YEH &&
      target.word.letters[target.index + 2]?.base === LAM;
  };
  for (const a of excess(engine, core)) {
    const source = at(a.range[0]);
    let why: string | undefined;
    if (a.rule === "lam-jalalah-tafkhim" && coreSpans.has(`lam-jalalah-tarqiq:${a.range[0]}:${a.range[1]}`) && nameAfterElidedYa(a)) why = "divine-name-after-elided-ya";
    else if (a.rule === "lam-jalalah-tafkhim" && coreSpans.has(`lam-jalalah-tarqiq:${a.range[0]}:${a.range[1]}`) && nameAfterLinkedTanwin(a)) why = "divine-name-after-tanwin-link";
    else if (a.rule === "lam-jalalah-tarqiq" && coreSpans.has(`lam-jalalah-tafkhim:${a.range[0]}:${a.range[1]}`) && freshNameAfterStop(a)) why = "divine-name-fresh-start-after-stop";
    else if (a.rule === "ra-takrir" && source?.letter.base === REH && source.index === 0 && source.letter.shadda &&
      (stopAt !== undefined && source.word.index === stopAt + 1 || startFresh && source.word.index === 0)) why = "initial-ra-doubling-ends-at-fresh-start";
    else if (a.rule === "waqf-ta-maftuha" && falseNimatVerb(a)) why = "engine-mislabels-verb-as-feminine-ta";
    else if (a.rule === "waqf-ta-maftuha" && falseOpenTaVerb(a)) why = "engine-mislabels-verb-as-feminine-ta";
    else if (a.rule === "lam-qamariyyah" && source?.index === 3 &&
      [YEH, DAD, LAM, LAM, HEH].every((base, index) => source.word.letters[index]?.base === base) &&
      source.word.letters.length === 5 && source.word.letters[2]?.vowel === "kasra")
      why = "engine-mislabels-root-lam-as-article";
    // Wa-lghaw (41:26) is a verb, l-gh-w.
    else if (a.rule === "lam-qamariyyah" && source && source.word.letters[source.index + 1]?.base === 0x063a && source.word.letters[source.index + 2]?.base === WAW &&
      !source.word.letters[source.index + 2]!.vowel && source.word.letters.length <= source.index + 4) why = "engine-mislabels-root-lam-as-article";
    else if (a.rule === "rawm" && yaRestored(a)) why = "unwritten-ya-restored-at-stop";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && particleWithTemporaryVowel(a)) why = "engine-stops-on-junction-vowel";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && pluralMimStop(a)) why = "engine-offers-stop-vowels-on-plural-mim";
    else if ((a.rule === "ikhfa-haqiqi" || a.rule === "izhar-mutlaq") && source && stopAt === source.word.index &&
      [SEEN, NOON].includes(source.letter.base) && source.word.letters.every((letter) => !letter.vowel && !letter.tanwin && !letter.shadda)) why = "opening-nun-junction-blocked-at-stop";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && source?.letter.base === TEH_MARBUTA) why = "stop-on-feminine-ta";
    else if (a.rule === "madd-tabii" && mode === "stop" && source && [SMALL_WAW, SMALL_YEH].includes(source.letter.base) && source.word.letters[source.index - 1]?.base === HEH) why = "ha-sila-dropped-at-stop";
    else if (a.rule === "ishmam" && core.some((b) => b.rule === "taamanna" && b.range[0] <= a.range[0] && b.range[1] >= a.range[1])) why = "taamanna-options";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && source?.letter.base === HEH && source.index > 0) {
      const previous = source.word.letters[source.index - 1]!;
      if (([YEH, SMALL_YEH, WAW].includes(previous.base) && !previous.vowel && !previous.tanwin && !previous.shadda) ||
          previous.vowel === "kasra" || previous.vowel === "damma")
        why = "pronominal-ha-stop-approaches";
    }
    else if (a.rule === "madd-tabii" && source && stopAt === source.word.index &&
      source.word.letters.some((letter, i) => [SMALL_WAW, SMALL_YEH].includes(letter.base) && source.word.letters[i - 1]?.base === HEH) &&
      core.some((candidate) => candidate.rule === "madd-arid-lissukun" && candidate.range[0] === a.range[0])) why = "arid-after-dropping-ha-sila";
    else if (a.rule === "tafkhim-istila" && source?.letter.base === SAD && ((surah === 2 && ayah === 245) || (surah === 7 && ayah === 69))) why = "sad-read-as-sin";
    // The preferred merger of qāf into kāf is complete (139–140), so no
    // elevated letter is heard; the original engine marks the written qāf.
    else if (a.rule === "tafkhim-istila" && surah === 77 && ayah === 20 && source?.letter.base === 0x0642) why = "qaf-fully-merged-into-kaf";
    record(why, "engine", a);
  }
  for (const a of excess(core, engine)) {
    const source = at(a.range[0]);
    let why: string | undefined;
    // Al-Wāfī on 276 merges the mīm of lām into the next mīm; the original
    // engine names only the length of the two letters there.
    if (a.rule === "idgham-shafawi" && openingNasalMerger(a)) why = "opening-letter-nasal-merger";
    // Al-Wāfī on 276 merges consonantal līn wāw into following wāw;
    // a true long-vowel carrier is excluded from that rule.
    else if (a.rule === "madd-iwad" && source && HAMZA_FAMILY.has(source.letter.base) &&
      source.letter.tanwin === "fath" && source.index === source.word.letters.length - 1 &&
      source.word.letters[source.index - 1]?.base === ALEF && a.counts === 2 &&
      (source.word.index === stopAt || mode === "stop" && source.word.index === verse.words.length - 1))
      why = "unwritten-iwad-after-hamzah"; // Ghayth, bināʾan at 2:22
    else if (a.rule === "idgham-mithlayn" && linWawMerger(a)) why = "lin-waw-before-waw";
    // The bare maqṣūrah is sounded ā when the preceding word is stopped;
    // the older engine instead treats it as yāʾ and emits no natural madd.
    // Huwa and yaʿfuwa end in ū at a stop, as hiya ends in ī (al-Nashr).
    else if (a.rule === "madd-tabii" && mode === "stop" && source?.letter.base === WAW && source.letter.vowel === "fatha" &&
      source.word.letters[source.index - 1]?.vowel === "damma") why = "final-waw-after-dammah-at-stop";
    else if (a.rule === "madd-tabii" && yaRestored(a)) why = "unwritten-ya-restored-at-stop";
    else if (a.rule === "madd-tabii" && stoppedMaqsurahBeforeWasl(a)) why = "maqsurah-restored-at-stop-before-wasl";
    else if (a.rule === "madd-tabii" && verseFinalBareMaqsurah(a)) why = "bare-verse-final-maqsurah";
    else if (a.rule === "lam-shamsiyyah" && coalescedSunLam(a)) why = "article-of-layl-in-one-written-lam";
    else if (a.rule === "lam-jalalah-tarqiq" && engineSpans.has(`lam-jalalah-tafkhim:${a.range[0]}:${a.range[1]}`) && nameAfterElidedYa(a)) why = "divine-name-after-elided-ya";
    else if (a.rule === "lam-jalalah-tarqiq" && engineSpans.has(`lam-jalalah-tafkhim:${a.range[0]}:${a.range[1]}`) && nameAfterLinkedTanwin(a)) why = "divine-name-after-tanwin-link";
    else if (a.rule === "lam-jalalah-tafkhim" && engineSpans.has(`lam-jalalah-tarqiq:${a.range[0]}:${a.range[1]}`) && freshNameAfterStop(a)) why = "divine-name-fresh-start-after-stop";
    else if (a.rule === "madd-badal" && source && stopAt !== undefined && source.word.index === stopAt + 1 && source.index === 1 &&
      source.word.letters[0]?.base === HAMZAT_WASL && HAMZA_FAMILY.has(source.letter.base) && !source.letter.vowel) why = "restored-second-hamzah-on-fresh-start";
    // 180–181: at a stop on shayʾ and the like every reader has the lengths
    // of līn; the original engine has no entry where the last letter is hamzah.
    // The finished engine leaves the dāl of ṣād, an opening letter, unnamed.
    else if (a.rule.startsWith("qalqalah") && source?.letter.base === SAD && source.word.letters.every((letter) => !letter.vowel && !letter.tanwin)) why = "opening-sad-ends-in-dal";
    else if (a.rule === "madd-lin" && source && stopAt === source.word.index && HAMZA_FAMILY.has(source.word.letters[source.index + 1]?.base ?? 0)) why = "lin-before-final-hamzah-at-stop";
    else if (a.rule === "madd-lin" && source && source.word.letters.slice(source.index + 1).some((letter) => letter.silent === "always")) why = "lin-across-silent-carrier-at-stop";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && source?.letter.base === HEH &&
      (stopAt === source.word.index || mode === "stop" && stopAt === undefined && source.word.index === verse.words.length - 1) &&
      [SMALL_WAW, SMALL_YEH].includes(source.word.letters[source.index + 1]?.base ?? -1) &&
      engine.some((candidate) => candidate.rule === "madd-tabii" && candidate.range[0] === source.word.letters[source.index + 1]!.start)) why = "ha-stop-after-dropping-sila";
    else if (a.rule === "ra-tafkhim" && source?.letter.base === REH && stopAt === source.word.index &&
      source.word.letters.every((letter) => !letter.vowel && !letter.tanwin && !letter.shadda)) why = "opening-ra-name-at-stop";
    else if (a.rule === "silent" && anaBeforeWasl(a)) why = "ana-alif-before-connecting-hamzah";
    else if (a.rule === "waqf-ta-maftuha" && prefixedNimat(a)) why = "engine-misses-prefixed-feminine-ta";
    else if (a.rule === "madd-arid-lissukun" && source && stopAt === source.word.index && source.word.letters.some((letter, i) =>
      [SMALL_WAW, SMALL_YEH].includes(letter.base) && source.word.letters[i - 1]?.base === HEH &&
      engine.some((candidate) => candidate.rule === "madd-tabii" && candidate.range[0] === letter.start))) why = "arid-after-dropping-ha-sila";
    else if (a.rule === "waqf-ta-marbuta" && source?.letter.base === TEH_MARBUTA) why = "stop-on-feminine-ta";
    else if (a.rule === "taamanna" && engine.some((b) => b.rule === "ishmam" && a.range[0] <= b.range[0] && a.range[1] >= b.range[1])) why = "taamanna-options";
    else if (a.rule === "sakt" && source && HAFS_SAKT_SITES.some((site) => site.surah === surah && site.ayah === ayah && site.afterWord === source.word.index)) why = "explicit-sakt-site";
    record(why, "core", a);
  }
}
const key = (a: Annotation) => `${a.rule}:${a.range[0]}:${a.range[1]}:${a.counts ?? "-"}`;
function tally(core: readonly Annotation[], engine: readonly Annotation[], ref: string): void {
  const byKey = new Map<string, { rule: string; core: number; engine: number }>();
  const bySpan = new Map<string, { rule: string; core: number; engine: number; exact: number;
    coreCounts: (number | undefined)[]; engineCounts: (number | undefined)[] }>();
  for (const [name, values] of [["core", core], ["engine", engine]] as const) for (const a of values) {
    const k = key(a), item = byKey.get(k) ?? { rule: a.rule, core: 0, engine: 0 };
    item[name]++;
    byKey.set(k, item);
    const spanKey = `${a.rule}:${a.range[0]}:${a.range[1]}`;
    const span = bySpan.get(spanKey) ?? { rule: a.rule, core: 0, engine: 0, exact: 0, coreCounts: [], engineCounts: [] };
    span[name]++;
    (name === "core" ? span.coreCounts : span.engineCounts).push(a.counts);
    bySpan.set(spanKey, span);
  }
  for (const [k, item] of byKey) {
    const row = totals.get(item.rule) ?? { same: 0, onlyCore: 0, onlyEngine: 0, countDifference: 0, coreSpanExamples: [], engineSpanExamples: [] };
    row.same += Math.min(item.core, item.engine);
    row.onlyCore += Math.max(0, item.core - item.engine);
    row.onlyEngine += Math.max(0, item.engine - item.core);
    totals.set(item.rule, row);
    bySpan.get(k.slice(0, k.lastIndexOf(":")))!.exact += Math.min(item.core, item.engine);
  }
  for (const [spanKey, span] of bySpan) {
    const row = totals.get(span.rule)!;
    row.countDifference += Math.min(span.core, span.engine) - span.exact;
    const coreRemaining = [...span.coreCounts], engineRemaining = [...span.engineCounts];
    for (let i = coreRemaining.length - 1; i >= 0; i--) {
      const match = engineRemaining.indexOf(coreRemaining[i]);
      if (match >= 0) { coreRemaining.splice(i, 1); engineRemaining.splice(match, 1); }
    }
    for (let i = 0; i < Math.min(coreRemaining.length, engineRemaining.length); i++) {
      const coreCount = coreRemaining[i], engineCount = engineRemaining[i];
      if (engineCount === undefined && coreCount !== undefined) engineOmittedCounts++;
      else {
        unexplainedCountDifferences++;
        if (countExamples.length < 20) countExamples.push(`${ref}@${spanKey}:core=${coreCount ?? "missing"}:engine=${engineCount ?? "missing"}`);
      }
    }
    if (span.core > span.engine && row.coreSpanExamples.length < 3) row.coreSpanExamples.push(`${ref}@${spanKey.slice(span.rule.length + 1)}`);
    if (span.engine > span.core && row.engineSpanExamples.length < 3) row.engineSpanExamples.push(`${ref}@${spanKey.slice(span.rule.length + 1)}`);
  }
}
let count = 0;
for (const line of CORPUS_LINES.split("\n")) {
  if (!line) continue;
  const first = line.indexOf("|"), second = line.indexOf("|", first + 1);
  const surah = Number(line.slice(0, first)), ayah = Number(line.slice(first + 1, second));
  const text = line.slice(second + 1), tokens = tokenize(text);
  const variants: { mode: "continue" | "stop"; stopAt?: number; startFresh?: boolean }[] = [{ mode: "continue" }, { mode: "stop" }];
  if (allStops) {
    variants.push({ mode: "continue", startFresh: true });
    for (let word = 0; word + 1 < tokens.words.length; word++) variants.push({ mode: "continue", stopAt: word });
  }
  for (const options of variants) {
    const shared = annotateShared(tokens, { ...options, verseRef: { surah, ayah } });
    const legacy = annotateVerse(surah, ayah, options).annotations;
    const label = `${options.mode}${options.startFresh ? ":start" : ""}${options.stopAt !== undefined ? `:stopAt=${options.stopAt}` : ""}`;
    tally(shared, legacy, `${surah}:${ayah}:${label}`);
    explain(shared, legacy, tokens, surah, ayah, options.mode === "stop" || options.stopAt !== undefined ? "stop" : "continue", options.stopAt, options.startFresh);
    count++;
  }
}
if ((!allStops && count !== 12472) || (allStops && count !== 90353)) throw new Error(`Unexpected number of verse readings: ${count}`);
console.log(`Readings: ${count}; elapsed: ${Date.now() - started} ms (shared core is partial)`);
if (!summaryOnly) {
  console.log("rule\tsame\tonly-core\tonly-engine\tpaired-count-difference\tcore span-only examples\tengine span-only examples");
  for (const [rule, row] of [...totals].sort(([a], [b]) => a.localeCompare(b)))
    console.log(`${rule}\t${row.same}\t${row.onlyCore}\t${row.onlyEngine}\t${row.countDifference}\t${row.coreSpanExamples.join(", ")}\t${row.engineSpanExamples.join(", ")}`);
}
console.log(JSON.stringify({ explainedSpanDifferences: Object.fromEntries(explanations), unexplainedSpanDifferences: unknownCount,
  engineOmittedCounts, unexplainedCountDifferences, countExamples,
  unexplainedByRule: Object.fromEntries(unknownByRule), examplesByRule: Object.fromEntries(unknownExamplesByRule), examples: unknown }, null, 2));
if (unknownCount || unexplainedCountDifferences) process.exitCode = 1;
