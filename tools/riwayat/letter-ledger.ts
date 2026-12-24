/** Diagnostic ledger: candidates and contradictions are not a phonological proof.
 * It uses the same tokenizer as the engine, so tokenization mistakes can affect
 * both.  Output contains references and offsets, not the licensed corpus. */
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, HEH, LAM, MEEM, REH, SMALL_WAW, SMALL_YEH, YEH } from "../../src/chars.js";
import { tokenize, isMaddLetter } from "../../src/tokenizer.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../../src/riwayat/warsh/aligned-farsh.js";
import { openingWords } from "../../src/riwayat/warsh/fawatih.js";
import type { Annotation } from "../../src/annotation.js";

export interface LedgerIssue { kind: string; ref: string; offset: number; }
export interface LedgerResult { verses: number; letters: number; classes: Record<string, number>; locations: Record<string, Record<string, number[]>>; issues: LedgerIssue[]; unresolvedSeats: LedgerIssue[]; }
const overlap = (a: Annotation, start: number, end: number) => a.range[0] < end && start < a.range[1];
/** A madd range may start on a preceding consonant. If it ends on the seat
 * without reaching a sounded vowel, it still incorrectly assigns that seat. */
export function lengthConfinedToSeat(a:{rule:string;range:readonly [number,number]},start:number,end:number):boolean {
  return a.rule.startsWith("madd-")&&a.range[0]<end&&a.range[1]>start&&a.range[1]<=end;
}
// A counted ibdāl annotation carries a length on its written alif; an
// uncounted tashīl annotation describes a change rather than a length.
export const lengthRule = (a: Annotation) => a.rule.startsWith("madd-") || a.rule === "taqlil" || a.rule === "dhawat-al-ya" || a.rule === "fath-ra" || a.rule === "imala-kubra" || a.rule === "sila-mim-jam" || a.rule === "sila-ha-kinayah" ||
  a.rule === "hamzatayn-kalima" && a.counts !== undefined && /^ibdal(?:-|$)/.test(a.wajh?.selected ?? "");
/** The cross-word annotation spans both hamzahs, but its count belongs to
 * the replacement of the second one, at the end of that span. */
export function lengthAppliesToLetter(a: Annotation, start: number, end: number): boolean {
  return lengthRule(a) || a.rule === "hamzatayn-kalimatayn" && a.counts !== undefined &&
    /^ibdal(?:-|$)/.test(a.wajh?.selected ?? "") && a.range[0] < end && a.range[1] === end && start < end;
}
/** Kept separate so that the ledger's actual failure conditions can be tested
 * with fixtures containing deliberate contradictions. */
export function letterViolations(state: {madd:boolean; silent:boolean; sounding?:boolean; dropped:boolean; deleted?:boolean; changed:boolean; substitutedMadd?:boolean; lengths:number; seatWithLength?:boolean; maddRules?:number; lengthCounts?:number[]; raWeights:string[]; noonRules?:string[]; mimRules?:string[]; mergerActions?:string[]; initialWasl:number; initialNaql:boolean}): string[] {
  const issues: string[] = [];
  if (state.madd && !state.silent && !state.dropped && !state.changed && !state.lengths) issues.push("madd-candidate-without-length");
  // An inclination or ṣilah description may cover the vowel without saying
  // how long it is. Count only explicit numeric lengths for this separate
  // coverage check; the other rules remain relevant to contradiction checks.
  if (state.madd && !state.silent && !state.dropped && !state.changed && state.lengths &&
      state.lengthCounts !== undefined && state.lengthCounts.length === 0) issues.push("madd-candidate-without-count");
  if (state.substitutedMadd && !state.silent && !state.dropped && state.lengthCounts !== undefined &&
      state.lengthCounts.length === 0) issues.push("madd-candidate-without-count");
  if ((state.silent || state.dropped) && state.lengths) issues.push(state.dropped ? "dropped-madd-with-length" : "silent-with-length");
  if (state.silent && state.sounding) issues.push("silent-with-sounding-rule");
  if (state.deleted && state.lengths) issues.push("deleted-ya-with-length");
  if (state.seatWithLength) issues.push("seat-with-length");
  if ((state.maddRules??0)>1) issues.push("multiple-madd-rulings");
  if (new Set(state.lengthCounts ?? []).size > 1) issues.push("conflicting-lengths");
  if (new Set(state.raWeights).size > 1) issues.push("ra-conflicting-weight");
  if (new Set(state.noonRules ?? []).size > 1) issues.push("noon-conflicting-rule");
  if (new Set(state.mimRules ?? []).size > 1) issues.push("mim-conflicting-rule");
  if (new Set(state.mergerActions ?? []).size > 1) issues.push("merger-conflicting-rule");
  if (state.initialWasl > 1) issues.push("duplicate-wasl");
  if (state.initialWasl && state.initialNaql) issues.push("wasl-and-naql-same-start");
  if (state.initialWasl && state.changed) issues.push("wasl-and-changed-hamza");
  return issues;
}
export async function letterLedger(riwayah: RiwayahParams = WARSH_AZRAQ): Promise<LedgerResult> {
  const rows: Array<{sura_no:number; aya_no:number; aya_text:string}> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
  const corpus = loadRiwayahCorpus(rows);
  const tanzil = new Map<string,string>();
  for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
    const [surah, ayah, text] = line.split("|");
    if (surah && ayah && text) tanzil.set(`${surah}|${ayah}`, text);
  }
  const classes: Record<string, number> = {}, locations:Record<string,Record<string,number[]>> = {}, issues: LedgerIssue[] = [], unresolvedSeats:LedgerIssue[] = [];
  let letters = 0;
  for (let n = 0; n < rows.length; n++) {
    const row = rows[n]!, text = corpus.get(row.sura_no, row.aya_no)!;
    const tokens = tokenize(text, { profile: "kfgqpc" });
    const opening = new Set(openingWords(tokens, {verseRef:{surah:row.sura_no,ayah:row.aya_no}}).map(w=>w.index));
    const aligned = alignedTanzilWords(corpus, tanzil, row.sura_no, row.aya_no, NAFI_ALIGNMENT_POLICY);
    const nextRow=rows[n+1], sameSurah=nextRow?.sura_no===row.sura_no;
    let nextVerseWasl:boolean|undefined;
    for (const mode of ["continue", "stop"] as const) {
      const anns = annotateVerse(row.sura_no, row.aya_no, { riwayah, corpus, mode }).annotations;
      const issue = (kind: string, offset: number) => issues.push({ kind, ref: `${row.sura_no}:${row.aya_no}:${mode}`, offset });
      for (const word of tokens.words) {
        const skeleton = word.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map(l => String.fromCodePoint(l.base)).join("");
        for (let i = 0; i < word.letters.length; i++) {
          const letter = word.letters[i]!; letters++;
          const covering = anns.filter(a => overlap(a, letter.start, letter.end));
          const silent = covering.some(a => a.rule === "silent" && a.range[0] === letter.start);
          const changed = covering.some(a => (["ibdal-hamzah", "tashil-hamzah"].includes(a.rule) ||
            a.rule === "hamzatayn-kalima" && a.wajh?.selected === "tashil") && a.range[0] === letter.start ||
            a.rule === "hamzatayn-kalimatayn" && letter.base===ALEF && a.range[0]<=letter.start && a.range[1]>=letter.end);
          const deletedZaidah = covering.some(a=>a.rule==="ya-zaidah"&&a.range[0]===letter.start&&a.wajh?.selected==="hadhf");
          // Madd annotations may start on their governing hamzah/consonant;
          // exact-start checks are only appropriate for a silent-seat conflict.
          const length = covering.filter(a => lengthAppliesToLetter(a, letter.start, letter.end));
          const directLength = length.filter(a => a.range[0] === letter.start);
          const wasl = covering.filter(a => a.rule === "hamzat-wasl" && a.range[0] === letter.start);
          const sourceLetters = aligned?.[word.index]?.letters;
          const sourceAt = sourceLetters?.[i], sourceAfter = sourceLetters?.[i+1], targetAfter = word.letters[i+1];
          const sourceInitial = sourceLetters?.[0]?.base;
          const sourceQat = sourceInitial !== undefined && HAMZA_FAMILY.has(sourceInitial);
          const coveredNaql = covering.some(a => a.rule === "naql" && a.range[0] <= letter.start && a.range[1] >= letter.end);
          const interrogative = anns.some(a=>a.rule==="hamzatayn-kalima"&&a.range[0]>=word.start&&a.range[1]<=word.end&&a.citation.lines.includes(638));
          const originalQat=i===0 && letter.base===ALEF && (sourceQat || interrogative) && !coveredNaql;
          const inclinedAfter = !!targetAfter && anns.some(a=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(a.rule)&&
            a.range[0]<=targetAfter.start&&a.range[1]>=targetAfter.end);
          const consonantalYa = letter.base===YEH && !!targetAfter && [ALEF,DAGGER_ALIF].includes(targetAfter.base) &&
            sourceAt?.base===YEH && !!sourceAt.vowel && !!sourceAfter && [ALEF,DAGGER_ALIF].includes(sourceAfter.base) ||
            [YEH,0x0648].includes(letter.base) && targetAfter?.base===ALEF && inclinedAfter ||
            [YEH,0x0648].includes(letter.base) && covering.some(a=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(a.rule)&&a.range[0]===letter.start&&a.range[1]>letter.end);
          const alifSeat = targetAfter?.base===DAGGER_ALIF && !consonantalYa &&
            (letter.base===ALEF_MAKSURA || letter.base===YEH && word.letters[i-1]?.vowel==="fatha");
          const naqlSeat = letter.base===ALEF && word.letters[i-1]?.base===LAM &&
            !!sourceAt && HAMZA_FAMILY.has(sourceAt.base) && !!sourceAfter && sourceAfter.base!==ALEF && sourceAfter.base===targetAfter?.base &&
            covering.some(a=>a.rule==="naql"&&a.range[0]<letter.start);
          const previous=word.letters[i-1];
          const tanwinConsonant=[YEH,0x0648].includes(letter.base) && targetAfter?.base===ALEF && targetAfter.tanwin==="fath";
          const iwad = covering.some(a=>a.rule==="madd-iwad"&&a.range[1]>=letter.end);
          const tanwinSeat = [ALEF,ALEF_MAKSURA].includes(letter.base) && (letter.tanwin==="fath" || previous?.tanwin==="fath") && !iwad;
          const inclinedLong = [ALEF,DAGGER_ALIF].includes(letter.base) && !alifSeat && covering.some(a=>
            ["dhawat-al-ya","taqlil","fath-ra","imala-kubra"].includes(a.rule) && a.range[0]<=letter.start && a.range[1]>=letter.end);
          const boundaryPause=word.index===tokens.words.length-1 && i===word.letters.length-1 && [SMALL_WAW,SMALL_YEH].includes(letter.base) &&
            !!previous && [HEH,MEEM].includes(previous.base) && (mode==="stop"||!sameSurah);
          // The aligned final maqṣūrah, with or without a dagger alif, identifies
          // endings written on full yāʾ, independently of the madd pass.
          const originalAlif = sourceLetters?.at(-1)?.base===ALEF_MAKSURA ||
            sourceLetters?.at(-1)?.base===DAGGER_ALIF && sourceLetters.at(-2)?.base===ALEF_MAKSURA;
          const endingAlif = (letter.base===ALEF_MAKSURA || letter.base===YEH && originalAlif) &&
            i===word.letters.length-1 && previous?.vowel==="fatha" && !letter.sukun && !letter.tanwin && !letter.vowel && !letter.shadda;
          // Qaṣr in sawʾāt describes unextended līn, not a separately
          // counted long vowel (al-Wāfī on 182). Its annotation includes the
          // following hamzah, but its initial wāw must not become a madd
          // candidate merely because the rule name starts with madd-.
          const directLong = [ALEF,ALEF_MAKSURA,DAGGER_ALIF,SMALL_WAW,SMALL_YEH,YEH,0x0648].includes(letter.base) &&
            directLength.some(a=>!(a.rule==="madd-lin-mahmuz" && a.wajh?.selected==="qasr" && a.counts===undefined));
          const endingLong = [ALEF,DAGGER_ALIF].includes(letter.base) && length.some(a=>a.rule==="madd-badal"&&a.range[1]===letter.end);
          const madd = (isMaddLetter(word.letters, i) || inclinedLong || directLong || endingLong || iwad && [ALEF,ALEF_MAKSURA].includes(letter.base) || endingAlif) &&
            !wasl.length && !naqlSeat && !consonantalYa && !tanwinConsonant && !alifSeat && !tanwinSeat && !boundaryPause && !deletedZaidah;
          const next = verseNextWord(tokens.words, word.index);
          const separator = word.letters[i + 1];
          const terminal = i === word.letters.length - 1 || i === word.letters.length - 2 && separator?.base === ALEF && anns.some(a => a.rule === "silent" && a.range[0] === separator.start);
          let followingWasl = !!next && anns.some(a => a.rule === "hamzat-wasl" && a.range[0] === next.letters[0]?.start);
          if(!next && mode==="continue" && madd && sameSurah && nextRow && terminal){
            if(nextVerseWasl===undefined){
              const nv=annotateVerse(nextRow.sura_no,nextRow.aya_no,{riwayah,corpus});
              const first=tokenize(nv.text,{profile:"kfgqpc"}).words[0]?.letters[0];
              nextVerseWasl=!!first&&nv.annotations.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===first.start);
            }
            followingWasl=nextVerseWasl;
          }
          const dropped = madd && terminal && followingWasl;
          const ra = covering.filter(a => (a.rule === "ra-tarqiq" || a.rule === "ra-tafkhim") && a.range[0] === letter.start);
          const direct = covering.filter(a => a.range[0] === letter.start);
          const noonRules = direct.filter(a => ["izhar-halqi", "idgham-bighunnah", "idgham-bila-ghunnah", "ikhfa-haqiqi", "iqlab"].includes(a.rule)).map(a => a.rule);
          const mimRules = direct.filter(a => ["izhar-shafawi", "ikhfa-shafawi", "idgham-shafawi"].includes(a.rule)).map(a => a.rule);
          const mergerActions = direct.flatMap(a => ["idgham-riwayah", "idgham-mithlayn"].includes(a.rule) ? ["idgham"] :
            ["izhar-riwayah", "izhar-mutajanisayn"].includes(a.rule) ? ["izhar"] : []);
          const sounding = covering.some(a => a.range[0] === letter.start &&
            ["ra-tarqiq", "ra-tafkhim", "lam-tarqiq", "lam-taghliz", "lam-jalalah-tarqiq", "lam-jalalah-tafkhim", "qalqalah-sughra", "qalqalah-kubra", "izhar-halqi", "izhar-shafawi", "izhar-riwayah", "izhar-mutajanisayn", "izhar-mutlaq", "ghunnah-mushaddadah"].includes(a.rule));
          if (letter.base === REH && !ra.length) issue("ra-without-weight", letter.start);
          const naql = covering.some(a => a.rule === "naql" && a.range[0] === letter.start);
          // A range confined to a written seat purports to lengthen that seat.
          // Broader ranges may instead begin on a seat and cover a real vowel.
          const seatWithLength=(naqlSeat||alifSeat||tanwinSeat)&&covering.some(a=>lengthConfinedToSeat(a,letter.start,letter.end));
          // Include rulings whose ranges begin on the governing hamzah or
          // on a split vowel's seat: both can cover the sounded letter.
          const coveringLengths = madd ? length : directLength;
          const substitutedMadd=isMaddLetter(word.letters,i)&&covering.some(a=>a.rule==="ibdal-hamzah"&&a.range[0]===letter.start);
          for (const violation of letterViolations({madd,silent,sounding,dropped,deleted:deletedZaidah,changed,substitutedMadd,lengths:silent || dropped ? directLength.length : length.length,seatWithLength,maddRules:madd?length.filter(a=>a.rule.startsWith("madd-")).length:0,lengthCounts:coveringLengths.flatMap(a=>typeof a.counts==="number"?[a.counts]:[]),raWeights:ra.map(a=>a.rule),noonRules,mimRules,mergerActions,initialWasl:wasl.length,initialNaql:naql})) issue(violation,letter.start);
          const merged=!madd&&covering.some(a=>(a.rule.startsWith("idgham-")||a.rule==="lam-shamsiyyah")&&a.range[0]===letter.start);
          // A transferred hamzah after wāw (aw-amina) is silent, but is
          // not the separator alif written after a plural wāw.
          const sameWordNaql = !!previous && covering.some(a=>a.rule==="naql" &&
            a.range[0]===previous.start && a.range[1]===letter.end);
          const isSeparator=silent&&!sameWordNaql&&letter.base===ALEF&&previous?.base===0x0648;
          const category = isSeparator ? "separator-alif" : silent ? "silent-annotation" : opening.has(word.index) ? "opening-letter-name" : wasl.length ? "connecting-hamzah" : naqlSeat ? "naql-hamzah-seat" : alifSeat ? "seat-of-written-long-alif" : tanwinSeat ? "tanwin-alif-seat" : tanwinConsonant ? "tanwin-bearing-consonant" : consonantalYa ? inclinedAfter || covering.some(a=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(a.rule)) ? "consonant-with-inclined-vowel" : "vocalized-consonant-candidate" : deletedZaidah ? "deleted-added-ya" : boundaryPause ? "suppressed-boundary-link" : dropped ? "dropped-madd-before-wasl-candidate" : changed ? "changed-hamzah" : originalQat ? "pronounced-qat-from-alignment-candidate" : merged ? "merged-letter-candidate" :
            madd ? length.length ? "long-vowel-with-ruling" : "unresolved-long-vowel" :
            (letter.base === ALEF || letter.base === DAGGER_ALIF || letter.base === ALEF_MAKSURA || letter.base === SMALL_WAW || letter.base === SMALL_YEH) && !letter.vowel && !letter.shadda ? "unresolved-seat-or-vowel" :
            HAMZA_FAMILY.has(letter.base) ? "pronounced-hamzah-candidate" : letter.vowel || letter.tanwin || letter.shadda ? "vocalized-consonant-candidate" : "unvocalized-consonant-candidate";
          classes[category] = (classes[category] ?? 0) + 1;
          const ref=`${row.sura_no}:${row.aya_no}:${mode}`;
          const group=locations[category]??(locations[category]={});
          (group[ref]??(group[ref]=[])).push(letter.start);
          if(category === "unresolved-seat-or-vowel") unresolvedSeats.push({kind:category,ref:`${row.sura_no}:${row.aya_no}:${mode}`,offset:letter.start});
          if (letter.base === LAM && letter.shadda && word.letters[i + 1]?.base === 0x0647 && /(?:الله|لله)م?$/u.test(skeleton) && !covering.some(a => a.rule.startsWith("lam-jalalah-"))) issue("jalalah-without-weight", letter.start);
          const doubleHamza = covering.some(a => a.rule === "hamzatayn-kalima" || a.rule === "hamzatayn-kalimatayn");
          if (i === 0 && letter.base === ALEF && !opening.has(word.index) && !wasl.length && !changed && !silent && !coveredNaql && !sourceQat && !doubleHamza && !interrogative) issue("initial-alif-unclassified", letter.start);
        }
      }
    }
    if (n % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  return { verses: rows.length, letters, classes, locations, issues, unresolvedSeats };
}
function verseNextWord(words: ReturnType<typeof tokenize>["words"], index: number) { return words[index + 1]; }
export function renderLedger(result: LedgerResult): string {
  const grouped = new Map<string, LedgerIssue[]>();
  for (const issue of result.issues) grouped.set(issue.kind, [...(grouped.get(issue.kind) ?? []), issue]);
  const lines = ["# Warsh letter-ledger diagnostic", "", "Generated by `node --import tsx tools/riwayat/letter-ledger.ts --write`. Each reference is followed by a codepoint offset. Classes marked candidate are provisional: the shared tokenizer does not yet reconstruct all KFGQPC spellings, and its cross-verse check is limited to a classified initial alif in the next verse of the same sūrah. The unresolved class is not assumed to be silent. Verse text is not reproduced.", "", `Verses: ${result.verses}; letter occurrences in continuation and stop: ${result.letters}.`, "", "| Provisional class | Occurrences |", "| --- | ---: |", ...Object.entries(result.classes).sort().map(([key, count]) => `| ${key} | ${count} |`), "", "| Diagnostic | Occurrences |", "| --- | ---: |", ...[...grouped].sort().map(([key, list]) => `| ${key} | ${list.length} |`)];
  for (const [key, list] of [...grouped].sort()) lines.push("", `## ${key} (${list.length})`, "", list.map(x => `${x.ref}@${x.offset}`).join(", "));
  lines.push("", `## Unresolved seats or vowels (${result.unresolvedSeats.length})`, "", "These positions have not yet been assigned a phonological role. They are not assumed to be silent or correct.", "", result.unresolvedSeats.map(x=>`${x.ref}@${x.offset}`).join(", ") || "None.");
  lines.push("", "## Locations by provisional class", "", "Each entry is a verse, mode and comma-separated codepoint offsets. Candidate labels describe the current inference; they are not independent evidence of pronunciation.");
  for(const [category,refs] of Object.entries(result.locations).sort(([a],[b])=>a.localeCompare(b))){
    lines.push("",`### ${category} (${result.classes[category]})`,"","```text");
    for(const [ref,offsets] of Object.entries(refs))lines.push(`${ref}@${offsets.join(",")}`);
    lines.push("```");
  }
  return lines.join("\n") + "\n";
}
/** Compact report; the full per-letter locations remain reproducible with
 * `--write` without `--summary` and are still checked by the ledger test. */
export function renderLedgerSummary(result: LedgerResult): string {
  const issues: Record<string, number> = {};
  for (const issue of result.issues) issues[issue.kind] = (issues[issue.kind] ?? 0) + 1;
  const summary = { verses: result.verses, letters: result.letters, classes: result.classes,
    issues, unresolvedSeats: result.unresolvedSeats.length };
  return "# Warsh letter-ledger summary\n\nGenerated by `node --import tsx tools/riwayat/letter-ledger.ts --summary --write`. " +
    "Classes are diagnostic, not independent proof; run without `--summary` for individual locations.\n\n" +
    `\`\`\`json\n${JSON.stringify(summary, null, 2)}\n\`\`\`\n`;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const result = await letterLedger();
  if (process.argv.includes("--write")) writeFileSync("reports/warsh-letter-ledger.md", process.argv.includes("--summary") ? renderLedgerSummary(result) : renderLedger(result));
  const counts: Record<string, number> = {};
  for (const issue of result.issues) counts[issue.kind] = (counts[issue.kind] ?? 0) + 1;
  console.log(JSON.stringify({ verses: result.verses, letters: result.letters, classes: result.classes, issues: counts }, null, 2));
}
