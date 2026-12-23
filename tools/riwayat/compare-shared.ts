/** Compare rule/range/count multisets, without modifying either engine. */
import { CORPUS_LINES } from "../../src/corpus-data.js";
import { annotateVerse } from "../../src/verse.js";
import { isMaddLetter, tokenize, type TokenizedVerse } from "../../src/tokenizer.js";
import { annotateShared } from "../../src/riwayat/common/core.js";
import type { Annotation } from "../../src/annotation.js";
import { ALEF, ALEF_MAKSURA, HAMZAT_WASL, HEH, SAD, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../src/chars.js";
import { HAFS_SAKT_SITES } from "../../src/riwayah.js";

type Totals = { same: number; onlyCore: number; onlyEngine: number; countDifference: number; coreSpanExamples: string[]; engineSpanExamples: string[] };
const totals = new Map<string, Totals>();
const started = Date.now();
const explanations = new Map<string, number>();
const unknown: string[] = [];
let unknownCount = 0;
const spanKey = (a: Annotation) => `${a.rule}:${a.range[0]}:${a.range[1]}`;
function explain(core: readonly Annotation[], engine: readonly Annotation[], verse: TokenizedVerse, surah: number, ayah: number, mode: string): void {
  const coreSpans = new Set(core.map(spanKey)), engineSpans = new Set(engine.map(spanKey));
  const at = (offset: number) => {
    for (const word of verse.words) {
      const index = word.letters.findIndex((letter) => letter.start === offset);
      if (index >= 0) return { word, index, letter: word.letters[index]! };
    }
    return undefined;
  };
  const record = (reason: string | undefined, side: string, a: Annotation) => {
    if (reason) explanations.set(reason, (explanations.get(reason) ?? 0) + 1);
    else { unknownCount++; if (unknown.length < 40) unknown.push(`${surah}:${ayah}:${mode}:${side}:${spanKey(a)}`); }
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
  for (const a of engine) {
    if (coreSpans.has(spanKey(a))) continue;
    const source = at(a.range[0]);
    let why: string | undefined;
    if (a.rule === "lam-jalalah-tafkhim" && coreSpans.has(`lam-jalalah-tarqiq:${a.range[0]}:${a.range[1]}`) && nameAfterElidedYa(a)) why = "divine-name-after-elided-ya";
    else if (a.rule === "lam-jalalah-tafkhim" && coreSpans.has(`lam-jalalah-tarqiq:${a.range[0]}:${a.range[1]}`) && nameAfterLinkedTanwin(a)) why = "divine-name-after-tanwin-link";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && source?.letter.base === TEH_MARBUTA) why = "stop-on-feminine-ta";
    else if (a.rule === "madd-tabii" && mode === "stop" && source && [SMALL_WAW, SMALL_YEH].includes(source.letter.base) && source.word.letters[source.index - 1]?.base === HEH) why = "ha-sila-dropped-at-stop";
    else if (a.rule === "ishmam" && core.some((b) => b.rule === "taamanna" && b.range[0] <= a.range[0] && b.range[1] >= a.range[1])) why = "taamanna-options";
    else if ((a.rule === "rawm" || a.rule === "ishmam") && source?.letter.base === HEH && source.index > 0) {
      const previous = source.word.letters[source.index - 1]!;
      if ([YEH, SMALL_YEH, WAW].includes(previous.base) && isMaddLetter(source.word.letters, source.index - 1))
        why = "pronominal-ha-stop-approaches";
    }
    else if (a.rule === "tafkhim-istila" && source?.letter.base === SAD && ((surah === 2 && ayah === 245) || (surah === 7 && ayah === 69))) why = "sad-read-as-sin";
    record(why, "engine", a);
  }
  for (const a of core) {
    if (engineSpans.has(spanKey(a))) continue;
    const source = at(a.range[0]);
    let why: string | undefined;
    if (a.rule === "lam-jalalah-tarqiq" && engineSpans.has(`lam-jalalah-tafkhim:${a.range[0]}:${a.range[1]}`) && nameAfterElidedYa(a)) why = "divine-name-after-elided-ya";
    else if (a.rule === "lam-jalalah-tarqiq" && engineSpans.has(`lam-jalalah-tafkhim:${a.range[0]}:${a.range[1]}`) && nameAfterLinkedTanwin(a)) why = "divine-name-after-tanwin-link";
    else if (a.rule === "waqf-ta-marbuta" && source?.letter.base === TEH_MARBUTA) why = "stop-on-feminine-ta";
    else if (a.rule === "taamanna" && engine.some((b) => b.rule === "ishmam" && a.range[0] <= b.range[0] && a.range[1] >= b.range[1])) why = "taamanna-options";
    else if (a.rule === "sakt" && source && HAFS_SAKT_SITES.some((site) => site.surah === surah && site.ayah === ayah && site.afterWord === source.word.index)) why = "explicit-sakt-site";
    record(why, "core", a);
  }
}
const key = (a: Annotation) => `${a.rule}:${a.range[0]}:${a.range[1]}:${a.counts ?? "-"}`;
function tally(core: readonly Annotation[], engine: readonly Annotation[], ref: string): void {
  const byKey = new Map<string, { rule: string; core: number; engine: number }>();
  const bySpan = new Map<string, { rule: string; core: number; engine: number; exact: number }>();
  for (const [name, values] of [["core", core], ["engine", engine]] as const) for (const a of values) {
    const k = key(a), item = byKey.get(k) ?? { rule: a.rule, core: 0, engine: 0 };
    item[name]++;
    byKey.set(k, item);
    const spanKey = `${a.rule}:${a.range[0]}:${a.range[1]}`;
    const span = bySpan.get(spanKey) ?? { rule: a.rule, core: 0, engine: 0, exact: 0 };
    span[name]++;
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
  for (const mode of ["continue", "stop"] as const) {
    const shared = annotateShared(tokens, { mode, verseRef: { surah, ayah } });
    const legacy = annotateVerse(surah, ayah, { mode }).annotations;
    tally(shared, legacy, `${surah}:${ayah}:${mode}`);
    explain(shared, legacy, tokens, surah, ayah, mode);
    count++;
  }
}
if (count !== 12472) throw new Error(`Unexpected number of verse readings: ${count}`);
console.log(`Readings: ${count}; elapsed: ${Date.now() - started} ms (shared core is partial)`);
console.log("rule\tsame\tonly-core\tonly-engine\tpaired-count-difference\tcore span-only examples\tengine span-only examples");
for (const [rule, row] of [...totals].sort(([a], [b]) => a.localeCompare(b)))
  console.log(`${rule}\t${row.same}\t${row.onlyCore}\t${row.onlyEngine}\t${row.countDifference}\t${row.coreSpanExamples.join(", ")}\t${row.engineSpanExamples.join(", ")}`);
console.log(JSON.stringify({ explainedSpanDifferences: Object.fromEntries(explanations), unexplainedSpanDifferences: unknownCount, examples: unknown }, null, 2));
if (unknownCount) process.exitCode = 1;
