/** Compare rule/range/count multisets, without modifying either engine. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { annotateVerse } from "../../src/verse.js";
import { tokenize, type TokenizedVerse } from "../../src/tokenizer.js";
import { annotateShared } from "../../src/riwayat/common/core.js";
import type { Annotation } from "../../src/annotation.js";
import { ALEF, ALEF_MAKSURA, FEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, REH, SAD, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../src/chars.js";
import { endsInUnwrittenYa, isJunctionVowel, isYawmaidhin } from "../../src/riwayat/common/junction-vowel.js";

type Totals = { same: number; onlyCore: number; onlyEngine: number; countDifference: number; coreSpanExamples: string[]; engineSpanExamples: string[] };
const totals = new Map<string, Totals>();
const started = Date.now();
const explanations = new Map<string, number>();
const unknown: string[] = [];
const explainedWords = new Map<string, Set<string>>();
const unknownByRule = new Map<string, number>();
const unknownExamplesByRule = new Map<string, string[]>();
let unknownCount = 0;
let engineOmittedCounts = 0, unexplainedCountDifferences = 0;
const countExamples: string[] = [];
const allStops = process.argv.includes("--all-stops");
const summaryOnly = process.argv.includes("--summary");
const spanKey = (a: Annotation) => `${a.rule}:${a.range[0]}:${a.range[1]}`;
function explain(core: readonly Annotation[], engine: readonly Annotation[], verse: TokenizedVerse, surah: number, ayah: number, mode: string, stopAt?: number, startFresh?: boolean): void {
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
    if (reason) {
      explanations.set(reason, (explanations.get(reason) ?? 0) + 1);
      const word = at(a.range[0])?.word, words = explainedWords.get(reason) ?? new Set<string>();
      if (word && words.size < 12) words.add(`${surah}:${ayah} ${[...verse.text].slice(word.start, word.end).join("")}`);
      explainedWords.set(reason, words);
    }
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
  const openingNasalMerger = (a: Annotation) => {
    const target = at(a.range[0]);
    if (!target || target.letter.base !== LAM || target.word.letters[target.index + 1]?.base !== MEEM) return false;
    return target.word.letters.every((letter) => !letter.vowel && !letter.tanwin && !letter.shadda);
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
  const hadhihi = (a: Annotation) => /^(?:وَ)?هَٰذِهِ/u.test(at(a.range[0]) ? verse.text.slice(at(a.range[0])!.word.start === 0 ? 0 : [...verse.text].slice(0, at(a.range[0])!.word.start).join("").length) : "");
  for (const a of excess(engine, core)) {
    const source = at(a.range[0]);
    let why: string | undefined;
    if (a.rule === "ra-takrir" && source?.letter.base === REH && source.index === 0 && source.letter.shadda &&
      (stopAt !== undefined && source.word.index === stopAt + 1 || startFresh && source.word.index === 0)) why = "initial-ra-doubling-ends-at-fresh-start";
    else if (a.rule === "rawm" && yaRestored(a)) why = "unwritten-ya-restored-at-stop";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && particleWithTemporaryVowel(a)) why = "engine-stops-on-junction-vowel";
    else if (a.rule === "ishmam" && core.some((b) => b.rule === "taamanna" && b.range[0] <= a.range[0] && b.range[1] >= a.range[1])) why = "taamanna-options";
    // 374–375. A hāʾ after ḍammah, kasrah, wāw or yāʾ: the core names both
    // approaches where the reader's policy asks for them.
    else if ((a.rule === "rawm" || a.rule === "ishmam") && source?.letter.base === HEH && source.index > 0) {
      const previous = source.word.letters[source.index - 1]!;
      if (([YEH, SMALL_YEH, WAW].includes(previous.base) && !previous.vowel && !previous.tanwin && !previous.shadda) ||
          previous.vowel === "kasra" || previous.vowel === "damma")
        why = "pronominal-ha-stop-approaches";
    }
    else if (a.rule === "tafkhim-istila" && source?.letter.base === SAD && ((surah === 2 && ayah === 245) || (surah === 7 && ayah === 69))) why = "sad-read-as-sin";
    // The preferred merger of qāf into kāf is complete (139–140), so no
    // elevated letter is heard; the original engine marks the written qāf.
    else if (a.rule === "tafkhim-istila" && surah === 77 && ayah === 20 && source?.letter.base === 0x0642) why = "qaf-fully-merged-into-kaf";
    // 11:41 and 41:44: in the core a reader's own inclination and hamzah
    // passes name these; the bare Ḥafṣ parameters have none.
    else if (a.rule === "imala-kubra" && surah === 11 && ayah === 41 || a.rule === "tashil-hamzah" && surah === 41 && ayah === 44) why = "named-by-the-readers-own-pass";
    record(why, "engine", a);
  }
  for (const a of excess(core, engine)) {
    const source = at(a.range[0]);
    let why: string | undefined;
    // Al-Wāfī on 276 merges the mīm of lām into the next mīm; the original
    // engine names only the length of the two letters there.
    if (a.rule === "idgham-shafawi" && openingNasalMerger(a)) why = "opening-letter-nasal-merger";
    else if (a.rule === "madd-tabii" && yaRestored(a)) why = "unwritten-ya-restored-at-stop";
    // A verse-final bare maqṣūrah in connection is ā before the next verse.
    else if (a.rule === "madd-tabii" && verseFinalBareMaqsurah(a)) why = "bare-verse-final-maqsurah";
    else if (a.rule === "lam-shamsiyyah" && coalescedSunLam(a)) why = "article-of-layl-in-one-written-lam";
    else if (a.rule === "madd-badal" && source && stopAt !== undefined && source.word.index === stopAt + 1 && source.index === 1 &&
      source.word.letters[0]?.base === HAMZAT_WASL && HAMZA_FAMILY.has(source.letter.base) && !source.letter.vowel) why = "restored-second-hamzah-on-fresh-start";
    else if (a.rule === "madd-lin" && source && source.word.letters.slice(source.index + 1).some((letter) => letter.silent === "always")) why = "lin-across-silent-carrier-at-stop";
    else if (a.rule === "silent" && anaBeforeWasl(a)) why = "ana-alif-before-connecting-hamzah";
    else if (a.rule === "waqf-ta-marbuta" && source?.letter.base === TEH_MARBUTA) why = "stop-on-feminine-ta";
    else if (a.rule === "taamanna" && engine.some((b) => b.rule === "ishmam" && a.range[0] <= b.range[0] && a.range[1] >= b.range[1])) why = "taamanna-options";
    // 374–375 and al-Nashr restrict the hāʾ of the pronoun; hādhihi is a
    // demonstrative, and no source here extends the restriction to it.
    else if (a.rule === "rawm" && source?.letter.base === HEH && hadhihi(a)) why = "hadhihi-is-no-pronoun";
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
console.log(JSON.stringify({ explainedSpanDifferences: Object.fromEntries(explanations), explainedWords: Object.fromEntries([...explainedWords].map(([reason, words]) => [reason, [...words]])),
  unexplainedSpanDifferences: unknownCount,
  engineOmittedCounts, unexplainedCountDifferences, countExamples,
  unexplainedByRule: Object.fromEntries(unknownByRule), examplesByRule: Object.fromEntries(unknownExamplesByRule), examples: unknown }, null, 2));
if (unknownCount || unexplainedCountDifferences) process.exitCode = 1;
