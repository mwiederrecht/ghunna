import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, FEH, HAMZA_FAMILY, LAM, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { isMaddLetter, isSakin, type TokenizedVerse } from "../../tokenizer.js";
import { NAQL_META } from "./naql.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** The article alif is omitted after a prefixed li-/la-. Match the transferred
 * vowel and its original hamzah to the independently aligned word. */
export function prefixedArticleNaql(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices, existing: readonly Annotation[]): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  for (const word of verse.words) {
    const source = opts.alignedSourceWords?.[word.index]; if (!source) continue;
    const l = word.letters, o = source.letters;
    for (let i = 0; i + 2 < l.length; i++) {
      const prefix = l[i]!, lam = l[i+1]!, carrier = l[i+2]!;
      const origPrefix = o[i], origLam = o[i+1], origHamza = o[i+2];
      if (prefix.base !== LAM || !["kasra", "fatha"].includes(prefix.vowel ?? "") ||
          lam.base !== LAM || !lam.vowel || carrier.base !== ALEF || carrier.vowel ||
          !l.slice(0,i).every(x => [WAW, FEH].includes(x.base)) ||
          origPrefix?.base !== LAM || origLam?.base !== LAM || !isSakin(origLam) ||
          !origHamza || !HAMZA_FAMILY.has(origHamza.base) || origHamza.vowel !== lam.vowel) continue;
      if(!existing.some(a=>a.rule==="naql"&&a.range[0]===lam.start&&a.range[1]===carrier.end))
        out.push({ rule: "naql", name: NAQL_META.name, range: [lam.start, carrier.end],
          trigger: { letters: chars.slice(lam.start, carrier.end).join(""), description: NAQL_META.name.english },
          derivation: "the source article's sākin lām receives the original hamzah's vowel after prefixed li- or la-",
          citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: false, confidence: "certain" });
      const sourceMadd=o[i+3],writtenMadd=l[i+3];
      if (sourceMadd && isMaddLetter(o, i + 3)) {
        const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
        // A following yāʾ or wāw is a separate written vowel. The carrier
        // before it is only the transferred hamzah's seat; do not count it
        // as a second long vowel. An existing lexical pass may already have
        // annotated the same sounded vowel.
        const separate=writtenMadd&&!writtenMadd.vowel&&!writtenMadd.tanwin&&!writtenMadd.shadda&&!writtenMadd.sukun&&
          (([YEH,ALEF_MAKSURA].includes(sourceMadd.base)&&[YEH,ALEF_MAKSURA].includes(writtenMadd.base))||
           sourceMadd.base===WAW&&writtenMadd.base===WAW)?writtenMadd:undefined;
        const alif=[ALEF,DAGGER_ALIF].includes(sourceMadd.base);
        if(!alif&&!separate)continue;
        const start=separate?.start??lam.start,end=separate?.end??carrier.end;
        if(separate&&[...existing,...out].some(a=>a.rule.startsWith("madd-")&&a.range[0]<=separate.start&&a.range[1]>=separate.end))continue;
        const sourceTail=o.slice(i+4), targetTail=l.slice(i+(separate?4:3));
        const sameTail=sourceTail.length===targetTail.length && sourceTail.every((letter,j)=>
          letter.base===targetTail[j]?.base || HAMZA_FAMILY.has(letter.base) && !!targetTail[j] && HAMZA_FAMILY.has(targetTail[j]!.base));
        const nextSource=sourceTail[0];
        const stopped=opts.stopAt===word.index || word.index===verse.words.length-1 && opts.mode==="stop";
        // A final consonant made sākin by a stop needs the combined stop rule.
        const stopConflict=stopped && targetTail.length===1;
        if(stopConflict || nextSource && (nextSource.shadda || isSakin(nextSource))) continue;
        const confirmed=sameTail && !stopConflict && (!nextSource || !!(nextSource.vowel || nextSource.tanwin) && !nextSource.shadda);
        out.push({ rule: "madd-badal", name, range: [start,end],
          trigger: { letters: chars.slice(separate?.start??carrier.start, end).join(""), description: name.english },
          derivation: separate ? "the written long vowel follows the source-confirmed transferred hamzah and retains the badal lengths" :
            "the source form contains a long alif after the transferred hamzah, so the badal lengths remain",
          citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: false, confidence: confirmed ? "certain" : "flagged", counts: choices.badal,
          wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map(x => `${x} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE });
      }
    }
  }
  return out;
}
