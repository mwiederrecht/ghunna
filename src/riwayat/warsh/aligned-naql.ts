import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, QAF, WAW } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { NAQL_META } from "./naql.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

export function originallySakin(word: Word): boolean {
  const l = word.letters, last = l.at(-1), before = l.at(-2);
  if (!last) return false;
  if (last.tanwin || ([ALEF,ALEF_MAKSURA].includes(last.base) && before?.tanwin)) return true;
  // A final alif after wāw is the written separator where the source wāw
  // is sākin līn; derive that from the letters rather than its silent sign.
  if (last.base === ALEF && before?.base === WAW) return isSakin(before) && !isMaddLetter(l, l.length - 2);
  if (last.base === ALEF) return false;
  return isSakin(last) && !isMaddLetter(l, l.length - 1);
}

/** General naql when both words have an independently aligned source form.
 * No outcome signs and no predecessor vocabulary are read by this pass. */
export function alignedNaql(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const original = opts.alignedSourceWords;
  const chars = [...verse.text], out: Annotation[] = joinedAwNaql(verse, existing);
  if (!original) return out;
  const pairs: Array<{ before: Word; after: Word; srcBefore: Word | undefined; srcAfter: Word | undefined; external: boolean }> = [];
  if (opts.precedingText && !opts.startFresh && verse.words[0]) {
    const before = tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1);
    if (before) pairs.push({ before, after: verse.words[0], srcBefore: opts.alignedPreviousWord, srcAfter: original[0], external: true });
  }
  for (let i = 1; i < verse.words.length; i++) {
    if (opts.stopAt === i - 1) continue;
    pairs.push({ before: verse.words[i - 1]!, after: verse.words[i]!, srcBefore: original[i - 1], srcAfter: original[i], external: false });
  }
  for (const { before, after, srcBefore, srcAfter, external } of pairs) {
    const carrier = after.letters[0], last = before.letters.at(-1), prev = before.letters.at(-2), sourceHamza = srcAfter?.letters[0];
    const tanwin = !!last?.tanwin || (last?.base === ALEF && !!prev?.tanwin);
    const separator = last?.base === ALEF && last.sukun && prev?.base === WAW && !!prev.vowel && before.letters.at(-3)?.vowel === "fatha";
    const source = separator ? prev : last;
    if (!srcBefore || !srcAfter || !carrier || carrier.base !== ALEF || !source ||
        !sourceHamza || !HAMZA_FAMILY.has(sourceHamza.base)) continue;
    // Wāfī 1023: Warsh has imperative qul where Ḥafṣ has qāla before a-walaw.
    const farshQul = tanwinSkeleton(before) === "قل" && tanwinSkeleton(after) === "اولو" &&
      before.letters[0]?.base === QAF && before.letters[0]?.vowel === "damma" &&
      srcBefore.letters[0]?.base === QAF && srcBefore.letters[0]?.vowel === "fatha" && srcBefore.letters.some(l => l.base === DAGGER_ALIF);
    // Wāfī 1074: Nāfiʿ has tanwīn in bālighun amrahu where Ḥafṣ omits it.
    const farshBaligh = tanwin && tanwinSkeleton(before)==="بلغ" && tanwinSkeleton(after)==="امره" &&
      tanwinSkeleton(srcBefore)==="بلغ" && tanwinSkeleton(srcAfter)==="امره";
    const afterKey=tanwinSkeleton(after),next=verse.words[after.index+1],nextKey=next?tanwinSkeleton(next):"";
    // In the repeated-question passages, Nāfiʿ makes this second innā
    // declarative, unlike the aligned Ḥafṣ interrogative (Wāfī 791–792).
    const secondHamza=srcAfter.letters[1];
    const farshDeclarative=!external&&[13,17,23,37,56].includes(opts.verseRef?.surah??0)&&
      tanwin&&afterKey==="انا"&&carrier.vowel==="kasra"&&nextKey.startsWith("ل")&&
      sourceHamza.vowel==="fatha"&&!!secondHamza&&HAMZA_FAMILY.has(secondHamza.base)&&secondHamza.vowel==="kasra";
    // Nāfiʿ reads in kuntum with kasrah (1020) and ussisa with ḍammah
    // (735); the aligned Ḥafṣ hamzah has fatḥah in both cases.
    const farshIn=!external&&tanwin&&tanwinSkeleton(before)==="صفحا"&&afterKey==="ان"&&nextKey==="كنتم"&&carrier.vowel==="kasra";
    const farshUssisa=!external&&["افمن","من"].includes(tanwinSkeleton(before))&&afterKey==="اسس"&&nextKey==="بنينه"&&source.vowel==="damma";
    if (!(tanwin || originallySakin(srcBefore) || farshQul)) continue;
    const sourceVowel = sourceHamza.vowel;
    // The initial-vowel reading itself can differ between riwāyāt; in that
    // case its transferred written vowel, not the Ḥafṣ vowel, is decisive.
    const writtenVowel = carrier.vowel ?? (!tanwin ? source.vowel : sourceVowel);
    if (!writtenVowel || (!tanwin && source.vowel !== writtenVowel)) continue;
    if (existing.some(a => a.rule === "hamzat-wasl" && a.range[0] === carrier.start) ||
        existing.some(a => a.rule === "naql" && a.range[0] <= carrier.start && carrier.start < a.range[1])) continue;
    const start = external ? carrier.start : source.start;
    const trigger = chars.slice(start, external ? carrier.end : source.end).join("");
    const originalLast=srcBefore.letters.at(-1),originalBefore=srcBefore.letters.at(-2);
    const originalTanwin=!!originalLast?.tanwin || !!originalLast && [ALEF,ALEF_MAKSURA].includes(originalLast.base) && !!originalBefore?.tanwin;
    // Independently enumerated same-verse and adjacent-verse comparisons
    // establish this subset when the written transfer agrees with the source.
    // Unmatched farsh and unaligned words remain flagged.
    const transmittedVowel=farshDeclarative||farshIn?"kasra":farshUssisa?"damma":sourceVowel;
    const corroborated=(originallySakin(srcBefore) || !external&&(farshQul || farshBaligh)) && !!transmittedVowel &&
      (!carrier.vowel || carrier.vowel===transmittedVowel) && (originalTanwin || farshBaligh || source.vowel===transmittedVowel);
    const farshAnjaytana=afterKey==="انجيتنا"&&tanwinSkeleton(srcAfter)==="انجينا";
    const sourceLines=farshAnjaytana?[226,644]:farshQul?[226,1023]:farshBaligh?[226,1074]:farshDeclarative?[226,791,792]:
      farshIn?[226,1020]:farshUssisa?[226,735]:[226];
    out.push({ rule: "naql", name: NAQL_META.name, range: [start, carrier.end],
      trigger: { letters: trigger, description: NAQL_META.name.english },
      derivation: "the aligned source form has a final sākin or tanwīn before initial qaṭʿ; the written vowel transfers to the preceding sound",
      citation: { text: "shatibiyyah", lines: sourceLines }, waqfDependent: true, confidence: corroborated ? "certain" : "flagged" });
    const meta = RULE_META.silent;
    out.push({ rule: "silent", name: meta.name, range: [carrier.start, carrier.end],
      trigger: { letters: chars.slice(carrier.start, carrier.end).join(""), description: meta.name.english },
      derivation: corroborated ? "the source-confirmed initial hamzah is omitted after naql" :
        "the initial hamzah is omitted after this source-aligned naql; the alignment and reading remain under review",
      citation: { text: "shatibiyyah", lines: sourceLines }, waqfDependent: true, confidence: corroborated ? "certain" : "flagged" });
  }
  return out;
}

/** Nāfiʿ's aw-amina has a sākin conjunction, unlike the aligned Ḥafṣ
 * reading. Al-Wāfī on 692 and al-Budūr on al-Aʿrāf establish that source
 * reading before Warsh transfers the following hamzah's vowel. */
function joinedAwNaql(verse: TokenizedVerse, existing: readonly Annotation[]): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  for (const word of verse.words) {
    const letters=word.letters, first=letters[0], waw=letters[1], carrier=letters[2];
    if (tanwinSkeleton(word)!=="اوامن" || letters.length!==5 || !first || !HAMZA_FAMILY.has(first.base) ||
        first.vowel!=="fatha" || waw?.base!==WAW || waw.vowel!=="fatha" || carrier?.base!==ALEF ||
        carrier.vowel!=="fatha" || existing.some(a=>a.rule==="naql"&&a.range[0]===waw.start)) continue;
    const citation={text:"shatibiyyah" as const,lines:[226,692]};
    out.push({rule:"naql",name:NAQL_META.name,range:[waw.start,carrier.end],
      trigger:{letters:chars.slice(waw.start,waw.end).join(""),description:NAQL_META.name.english},
      derivation:"Nāfiʿ reads aw with a sākin wāw; Warsh transfers the following hamzah's fatḥah to it and omits that hamzah (al-Wāfī on 692)",
      citation,waqfDependent:false,confidence:"certain"});
    const meta=RULE_META.silent;
    out.push({rule:"silent",name:meta.name,range:[carrier.start,carrier.end],
      trigger:{letters:chars.slice(carrier.start,carrier.end).join(""),description:meta.name.english},
      derivation:"the hamzah following aw is omitted after its vowel transfers to wāw (al-Wāfī on 692)",
      citation,waqfDependent:false,confidence:"certain"});
  }
  return out;
}
