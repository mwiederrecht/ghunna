import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, MEEM, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** Infer a written alif from a position-aligned original sākin fāʾ-hamzah.
 * The prefix grammar represents the pronoun/imperative prefixes and form X;
 * it is deliberately conservative when word correspondence is uncertain. */
export function alignedSakinIbdal(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  const canonical = (cp: number) => [ALEF, ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, HAMZAT_WASL, DAGGER_ALIF].includes(cp) ? ALEF : [YEH, ALEF_MAKSURA, 0x06d2].includes(cp) ? YEH : cp;
  for (const word of verse.words) {
    const target = word.letters.filter(l => ![SMALL_WAW, SMALL_YEH].includes(l.base));
    // The lexical ruling at 1114 applies to both occurrences. Line 220
    // explains the two possible roots in the discussion of al-Sūsī.
    const disputed = target.map(l => String.fromCodePoint(l.base)).join("") === "موصدة";
    if(disputed&&target.length===5&&target[0]?.base===MEEM&&target[0].vowel==="damma"&&
      target[1]?.base===WAW&&!target[1].vowel&&!target[1].shadda){
      const letter=target[1];
      if(!existing.some(a=>a.rule==="ibdal-hamzah"&&a.range[0]===letter.start)){
        const name={arabic:"إبدال الهمز",transliteration:"ibdāl al-hamz",english:"substitution of a hamzah"};
        out.push({rule:"ibdal-hamzah",name,range:[letter.start,letter.end],
          trigger:{letters:chars.slice(letter.start,letter.end).join(""),description:name.english},
          derivation:"Nāfiʿ reads a sākin wāw here (1114). Only the analysis as hamzah substitution is uncertain. Al-Wāfī on 220 distinguishes the roots āṣada and awṣada when discussing al-Sūsī",
          citation:{text:"shatibiyyah",lines:[220,1114]},waqfDependent:false,confidence:"flagged"});
      }
      continue;
    }
    // A one-to-one spelling gap is still not a safe general word match.
    // This rule may examine its original only after the group has established
    // the position; the letter, vowel, prefix, and remaining-letter checks
    // below independently decide whether it is a sākin fāʾ-hamzah.
    const spelling = opts.alignedSourceGroups?.find(group => group.kind === "orthographic" &&
      group.target.length === 1 && group.source.length === 1 &&
      group.target[0]?.index === word.index && group.target[0]?.ayah === opts.verseRef?.ayah);
    const source = opts.alignedSourceWords?.[word.index] ?? spelling?.source[0]?.word;
    if (!source) continue;
    const original = source.letters.filter(l => ![SMALL_WAW, SMALL_YEH].includes(l.base));
    if (target.length !== original.length) continue;
    // The checks below use the prefix, the preceding vowel, the root and
    // the remainder. Every position they consult must have a counterpart.
    if (!opts.alignedSourceWords?.[word.index] && spelling) {
      const grouped = spelling.target[0]!.word;
      if (grouped.letters.length !== word.letters.length || grouped.letters.some((l,i) =>
          l.base !== word.letters[i]!.base) || !target.every((letter,i) =>
            spelling.letterPairs?.some(([tw,tl,sw,sl]) => tw === 0 && sw === 0 &&
              word.letters[tl] === letter && source.letters[sl] === original[i]))) continue;
    }
    // These are lexical farsh readings, rather than the general rule for a
    // sākin first radical. Wāfī on 1081 gives more than one etymology for
    // sāla; its spelling and sound are fixed, but its derivation is not.
    const sourceBases = original.map(l => String.fromCodePoint(l.base)).join("");
    const targetBases = target.map(l => String.fromCodePoint(l.base)).join("");
    const farsh = sourceBases === "منسأته" && targetBases === "منساته" ? { index: 3, line: 977, uncertain: false } :
      sourceBases === "سأل" && targetBases === "سال" ? { index: 1, line: 1081, uncertain: true } : undefined;
    if (farsh) {
      const letter = target[farsh.index]!;
      const name = { arabic: "إبدال الهمز", transliteration: "ibdāl al-hamz", english: "substitution of a hamzah" };
      out.push({ rule: "ibdal-hamzah", name, range: [letter.start, letter.end],
        trigger: { letters: chars.slice(letter.start, letter.end).join(""), description: name.english },
        derivation: farsh.uncertain ? "Nāfiʿ reads sāla with alif; its derivation from hamzah, wāw or yāʾ is disputed" :
          "Nāfiʿ reads the hamzah of minsaʾatah as a long alif",
        citation: { text: "shatibiyyah", lines: [farsh.line] }, waqfDependent: false,
        confidence: farsh.uncertain ? "flagged" : "certain" });
    }
    for (let i = 1; i < original.length; i++) {
      const hamza = original[i]!, letter = target[i]!;
      const before=original[i-1]?.vowel;
      const replacement = before === "fatha" && [ALEF,DAGGER_ALIF].includes(letter.base) ? "alif" :
        before === "damma" && letter.base === WAW ? "wāw" : undefined;
      if (!HAMZA_FAMILY.has(hamza.base) || !hamza.sukun || !replacement || letter.vowel || letter.shadda ||
          target[i-1]?.vowel !== before) continue;
      const prefix = original.slice(0, i).map(l => String.fromCodePoint(l.base)).join("");
      if (!/^(?:[وفل]|[وفبلس]{0,2}(?:(?:[اٱ]ل)?[ينتم]|[ينتمٱ]ست|(?:[اٱ]ل)?مست))$/u.test(prefix)) continue;
      if (original.some((l, j) => j !== i && canonical(l.base) !== canonical(target[j]!.base))) continue;
      // The wāw-initial ʾ-w-y shelter family is expressly excluded (215).
      const after = original.slice(i + 1).map(l => String.fromCodePoint(l.base)).join("");
      if (/^و(?:ى|ي)$/u.test(after) || /^و(?:ى|ي)(?:ه|ك|ن)/u.test(after)) continue;
      if (existing.some(a => a.rule === "ibdal-hamzah" && a.range[0] === letter.start)) continue;
      const name = { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" };
      out.push({ rule: "ibdal-hamzah", name, range: [letter.start, letter.end],
        trigger: { letters: chars.slice(letter.start, letter.end).join(""), description: name.english },
        derivation: `the aligned original has a sākin first-radical hamzah; Warsh substitutes ${replacement} matching the preceding vowel`,
        citation: { text: "shatibiyyah", lines: [214, 215] }, waqfDependent: false, confidence: "certain" });
    }
  }
  return out;
}
