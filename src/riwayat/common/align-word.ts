import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAH, HAMZAT_WASL, HAMZA_FAMILY, HEH, KAF, KHAH, LAM, MEEM, NOON, REH, SAD, SMALL_WAW, SMALL_YEH, TAH, TEH, TEH_MARBUTA, THEH, THAL, WAW, YEH } from "../../chars.js";
import type { Vowel, Word } from "../../tokenizer.js";
import type { ReadingPosition } from "./reading-input.js";
import { isLinkingSakinParticle } from "./linking-sakin.js";
import { extraHamzaYa, hamzaWaw, separatorAlifs, spellingSeats } from "./spelling-carriers.js";

/** A sourced difference from the aligned word, at one letter. It replaces
 * the letter's sound; every other letter must still agree with the source. */
export interface LetterEdit {
  readonly index: number;
  readonly vowel?: Vowel | null;
  readonly base?: number;
  readonly shadda?: boolean;
  readonly silent?: "always";
  /** A sākin hamzah read as the madd letter of the vowel before it. */
  readonly role?: "hamza-replaced";
}
export interface LetterContext {
  readonly start: boolean;
  /** The preceding word of this recitation, when there is one. */
  readonly previousWord?: readonly ReadingPosition[];
}
/** A recitation's lexical family, recognized in the aligned word. */
export type LetterFamily = (target: readonly ReadingPosition[], source: Word, context: LetterContext) => readonly LetterEdit[] | undefined;
export interface AlignContext extends LetterContext {
  readonly families: readonly LetterFamily[];
  /** Index of a possessive yāʾ the recitation opens at this junction. */
  readonly openYa?: number;
  readonly next?: ReadingPosition;
  readonly nextSource?: Word;
  readonly previousSource?: Word;
}

/** Establish a printed word's sounds from its spelling and the independently
 * aligned lexical word. Any difference must come from a sourced family or a
 * known spelling convention; otherwise the word stays unresolved. */
export function alignWord(target: readonly ReadingPosition[], source: Word | undefined, context: AlignContext): { positions?: ReadingPosition[]; reason?: string } {
  const { start, openYa: inniYah, next, nextSource, previousSource } = context;
  const previousTarget = context.previousWord?.at(-1);
  // The index belongs to the unexpanded word only.
  const { openYa: _open, ...without } = context;
  if (!source) return { reason: "no-aligned-source" };
  if (target.length === source.letters.length + 1) {
    const last = target.at(-1), seat = target.at(-2);
    if (last?.base === ALEF && !last.vowel && seat && HAMZA_FAMILY.has(seat.base) && seat.vowel === "damma") {
      const match = alignWord(target.slice(0,-1), source, context);
      if (match.positions) return {positions: [...match.positions, {...last, silent: "always"}]};
    }
    const writtenLink = target.at(-1);
    if (writtenLink && [SMALL_WAW, SMALL_YEH].includes(writtenLink.base) && target.at(-2)?.base === HEH && source.letters.at(-1)?.base === HEH) {
      const aligned = alignWord(target.slice(0, -1), source, context);
      if (aligned.positions) return { positions: [...aligned.positions, writtenLink] };
    }
    // The link of the plural mīm (111). Its policy decides whether it sounds;
    // the lexical word supplies the mīm's own sukūn.
    if (writtenLink?.base === SMALL_WAW && target.at(-2)?.base === MEEM && source.letters.at(-1)?.base === MEEM && !source.letters.at(-1)?.vowel) {
      const aligned = alignWord([...target.slice(0, -2), { ...target.at(-2)!, vowel: null }], source, context);
      if (aligned.positions) return { positions: [...aligned.positions, { ...writtenLink, silent: "link" }] };
    }
    const extraYa = extraHamzaYa(target);
    if (extraYa === target.length - 1) {
      const aligned = alignWord(target.slice(0, extraYa), source, without);
      if (aligned.positions) return { positions: [...aligned.positions, { ...target[extraYa]!, silent: "always" }] };
    }
    // Qālūn writes the separating alif as a distinct source position. The
    // independently aligned word supplies the second underlying hamzah.
    for (let i = 1; i + 1 < target.length; i++) {
      const separator = target[i]!, second = target[i + 1]!, firstSource = source.letters[i - 1];
      // 183, 185, 196. In a-aʿjamiyyun the aligned edition uses bare
      // alif for the softened second hamzah. It is a moving qaṭʿ.
      const aligned = source.letters[i];
      const secondSource = i === 1 && aligned?.base === ALEF &&
        source.letters[i + 1]?.base === AIN ? { ...aligned, base: ALEF_HAMZA_ABOVE, vowel: "fatha" as const } : aligned;
      if (separator.base !== DAGGER_ALIF || !firstSource || !HAMZA_FAMILY.has(firstSource.base) || firstSource.vowel !== "fatha" ||
          !secondSource || !HAMZA_FAMILY.has(secondSource.base) || !secondSource.vowel || second.vowel && second.vowel !== secondSource.vowel || second.tanwin || second.shadda) continue;
      // The vowel-specific seat can be a bare alif, wāw or yāʾ in this
      // edition. The independently aligned second hamzah identifies it;
      // its printed zero is never used for the decision.
      const matchingSeat = HAMZA_FAMILY.has(second.base) && second.vowel === secondSource.vowel || second.base === ALEF || second.base === WAW && secondSource.vowel === "damma" ||
        second.base === YEH && secondSource.vowel === "kasra";
      if (!matchingSeat) continue;
      const expandedTarget = [...target.slice(0, i), { ...separator, role: "hamza-fasl" as const },
        { ...second, base: secondSource.base, vowel: secondSource.vowel }, ...target.slice(i + 2)];
      const placeholder = { ...firstSource, base: DAGGER_ALIF, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null };
      const expandedSource: Word = { ...source, letters: [...source.letters.slice(0, i), placeholder, secondSource, ...source.letters.slice(i + 1)] };
      const match = alignWord(expandedTarget, expandedSource, without);
      if (match.positions) return match;
    }
  }
  if (target.length + 1 === source.letters.length) {
    // A hamzah can share its long yāʾ seat. Conversely some editions
    // add a silent support alif between jīm and the long ī of jīʾa.
    for (let i = 1; i < target.length; i++) {
      const t = target[i]!, a = source.letters[i]!, b = source.letters[i + 1]!;
      if (a.base === YEH && !a.vowel && !a.shadda && source.letters[i - 1]?.vowel === "kasra" &&
          HAMZA_FAMILY.has(t.base) && HAMZA_FAMILY.has(b.base) && b.vowel === t.vowel) {
        const result = alignWord([...target.slice(0, i), { ...t, base: YEH, vowel: null }, ...target.slice(i)], source, without);
        if (result.positions) return result;
      }
      const support = a.base === ALEF && source.letters[i - 1]?.vowel === "kasra" && [YEH, ALEF_MAKSURA].includes(b.base) && t.base === YEH;
      const small = a.base === SMALL_WAW && source.letters[i - 1]?.vowel === "damma" && HAMZA_FAMILY.has(b.base) && HAMZA_FAMILY.has(t.base);
      if (small) {
        // 816–817, li-yasūʾū. The missing ū before hamzah shares the
        // sīn's range, independently of the final plural wāw.
        const carrier = { ...target[i - 1]!, base: WAW, vowel: null, shadda: false };
        const letters = source.letters.map((letter, j) => j === i ? { ...letter, base: WAW } : letter);
        const match = alignWord([...target.slice(0, i), carrier, ...target.slice(i)], { ...source, letters }, without);
        if (match.positions) return match;
      }
      if (support) {
        const result = alignWord(target, { ...source, letters: source.letters.filter((_, at) => at !== i) }, without);
        if (result.positions) return result;
      }
    }
    const sourceLink = source.letters.at(-1);
    if (sourceLink && [SMALL_WAW, SMALL_YEH].includes(sourceLink.base) && source.letters.at(-2)?.base === HEH && target.at(-1)?.base === HEH) {
      const aligned = alignWord(target, { ...source, letters: source.letters.slice(0, -1) }, context);
      if (aligned.positions) return aligned;
    }
    const last = target.at(-1), writtenLong = source.letters.at(-2), omittedHamza = source.letters.at(-1);
    const nextVowel = next?.vowel ?? nextSource?.letters[0]?.vowel;
    if (last?.base === ALEF && writtenLong?.base === ALEF && omittedHamza && HAMZA_FAMILY.has(omittedHamza.base) &&
        omittedHamza.vowel && next && HAMZA_FAMILY.has(next.base) && nextVowel === omittedHamza.vowel) {
      const recovered = [...target, { ...last, base: omittedHamza.base, vowel: omittedHamza.vowel, tanwin: null, shadda: false, sukun: false, silent: null }];
      const match = alignWord(recovered, source, without);
      if (match.positions) return match;
    }
    // A single carrier can stand for qaṭʿ followed by ā. The independent
    // two-letter sequence and the rest of the alignment establish it.
    for (let i = 0; i < target.length - 1; i++) {
      const p = target[i]!, first = source.letters[i], second = source.letters[i + 1];
      if (!(p.base === ALEF_HAMZA_ABOVE && !p.vowel || p.base === ALEF && i === 0 && p.vowel === "fatha") ||
          p.tanwin || p.shadda || !first || !HAMZA_FAMILY.has(first.base) || first.vowel !== "fatha" ||
          !second || ![ALEF, DAGGER_ALIF].includes(second.base) || second.vowel || second.tanwin || second.shadda) continue;
      const expanded = [...target.slice(0, i), { ...p, base: first.base, vowel: "fatha" as const },
        { ...p, base: ALEF, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null }, ...target.slice(i + 1)];
      const match = alignWord(expanded, source, without);
      if (match.positions) return match;
    }
  }
  if (target.length === source.letters.length) {
    // In some interrogatives the separating alif is written, but the
    // softened second hamzah has no separate position. Reconstruct it only
    // when the independent source supplies two moving hamzahs; the entire
    // remaining word must still match in the recursive check.
    for (let i = 1; i + 1 < target.length; i++) {
      const separator = target[i]!, first = source.letters[i - 1], second = source.letters[i];
      if (separator.base !== DAGGER_ALIF || separator.vowel || separator.tanwin || separator.shadda ||
          !first || !HAMZA_FAMILY.has(first.base) || first.vowel !== "fatha" ||
          !second || !HAMZA_FAMILY.has(second.base) || !second.vowel || target[i - 1]?.base !== first.base) continue;
      const targetExpanded = [...target.slice(0, i), { ...separator, role: "hamza-fasl" as const },
        { ...separator, base: second.base, vowel: second.vowel }, ...target.slice(i + 1)];
      const placeholder = { ...first, base: DAGGER_ALIF, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null };
      const sourceExpanded: Word = { ...source, letters: [...source.letters.slice(0, i), placeholder, ...source.letters.slice(i)] };
      const match = alignWord(targetExpanded, sourceExpanded, without);
      if (match.positions) return match;
    }
  }
  if (target.length !== source.letters.length) return { reason: "word-shape-differs" };
  const positions: ReadingPosition[] = [];
  const edits = new Map([...spellingSeats(target, source), ...context.families.flatMap((family) => [...family(target, source, context) ?? []])]
    .map((edit) => [edit.index, edit] as const));
  // The North African spelling may place fatḥ tanwīn on its alif seat;
  // the independently aligned word places it on the preceding consonant.
  const n = target.length, final = target[n - 1], penultimate = target[n - 2];
  const originalFinal = source.letters[n - 1], originalPrevious = source.letters[n - 2];
  const shiftedTanwin = !!final && !!penultimate && !!originalFinal && !!originalPrevious &&
    [ALEF, ALEF_MAKSURA].includes(final.base) && [ALEF, ALEF_MAKSURA].includes(originalFinal.base) &&
    final.tanwin === "fath" && !penultimate.tanwin && !originalFinal.tanwin && originalPrevious.tanwin === "fath";
  // The source establishes the tanwīn even at a verse boundary, where the
  // next word may be supplied as a separate reading. A fatḥah written on
  // this final alif is the same seat, not a vowel on a pronounced alif.
  const shiftedSeatVowel = (!next || next.base === BEH) && !!final && !!penultimate && !!originalFinal && !!originalPrevious &&
    [ALEF, ALEF_MAKSURA].includes(final.base) && [ALEF, ALEF_MAKSURA].includes(originalFinal.base) &&
    final.vowel === "fatha" && !final.tanwin && !penultimate.tanwin && !originalFinal.tanwin && originalPrevious.tanwin === "fath";
  for (let i = 0; i < target.length; i++) {
    let p = target[i]!, original = source.letters[i]!;
    // A word-initial shaddah can record a preceding merger in either
    // edition. The merger pass reconstructs it at the actual junction.
    if (i === 0) { p = { ...p, shadda: false }; original = { ...original, shadda: false }; }
    // Two editions leave a letter bare where another sign stands for its
    // vowel: before an inclined alif, and at the end of a word that merges
    // with the next. The lexical word has the vowel; a policy decides the rest.
    const after = target[i + 1], bare = !p.vowel && !p.tanwin && !p.sukun;
    if (bare && original.vowel === "fatha" && after && [ALEF, DAGGER_ALIF, ALEF_MAKSURA, YEH].includes(after.base) && !after.vowel && !after.shadda &&
        source.letters[i + 1] && [ALEF, DAGGER_ALIF, ALEF_MAKSURA].includes(source.letters[i + 1]!.base) ||
        bare && i === n - 1 && i > 0 && original.vowel && !original.shadda && nextSource && ![ALEF, ALEF_MAKSURA, WAW, YEH, SMALL_WAW, SMALL_YEH].includes(p.base)) p = { ...p, vowel: original.vowel };
    const edit = edits.get(i);
    if (edit) {
      const { index: _index, ...sound } = edit;
      // Wāw and yāʾ without a vowel may be madd letters; the vowel before
      // them decides, so they are not marked as consonants with sukūn.
      p = { ...p, ...sound, ...(edit.vowel === undefined ? {} : { sukun: edit.vowel === null && ![WAW, YEH].includes(edit.base ?? p.base) }) };
      if (edit.silent || edit.shadda !== undefined) { positions.push(p); continue; }
    }
    if (i === 0 && p.base === WAW && !p.vowel && original.base === WAW && original.vowel === "fatha" &&
        target[1]?.base === AIN && source.letters[1]?.base === AIN && source.letters[1]?.vowel === "fatha" &&
        target[2]?.base === LAM && source.letters[2]?.base === LAM && source.letters[2]?.vowel === "fatha" &&
        target[3]?.base === ALEF_MAKSURA && source.letters[3]?.base === ALEF_MAKSURA && target.length === 4)
      p = { ...p, vowel: "fatha" };
    if ((shiftedTanwin || shiftedSeatVowel) && i === n - 2) p = { ...p, tanwin: "fath" };
    if (shiftedTanwin && i === n - 1) p = { ...p, tanwin: null };
    if (shiftedSeatVowel && i === n - 1) p = { ...p, vowel: null };
    // Before bāʾ this edition writes a single vowel where the independent
    // aligned word has tanwīn. Restore its lexical vowel and nūn, without
    // using the small mīm (an outcome sign) as input to the rule.
    const tanwinVowel = original.tanwin === "damm" ? "damma" : original.tanwin === "kasr" ? "kasra" : original.tanwin === "fath" ? "fatha" : null;
    const onSeat = i === n - 2 && original.tanwin === "fath" && [ALEF, ALEF_MAKSURA].includes(target[n - 1]!.base) && !target[n - 1]!.vowel;
    if ((i === n - 1 || onSeat) && (!next || next.base === BEH) && original.tanwin && p.vowel === tanwinVowel && !p.tanwin)
      p = { ...p, vowel: null, tanwin: original.tanwin };
    if (i === inniYah) p = { ...p, base: YEH, vowel: "fatha", sukun: false };
    const wasl = original.base === HAMZAT_WASL && p.base === ALEF;
    // Qālūn's orthography can use a plain initial alif for an independently
    // aligned qaṭʿ hamzah. Preserve the source hamzah and its vowel so a
    // later connected-hamzah policy decides its treatment.
    const previousFinal = previousSource?.letters.at(-1);
    // When an alif is the independently aligned initial hamzah its
    // missing vowel can be restored across an āyah edge too.
    if (i === 0 && (!previousSource || previousTarget && HAMZA_FAMILY.has(previousTarget.base) && previousTarget.vowel) && !p.vowel && p.base === ALEF && HAMZA_FAMILY.has(original.base) && original.vowel)
      p = { ...p, vowel: original.vowel };
    if (i === 0 && p.base === ALEF && HAMZA_FAMILY.has(original.base) && p.vowel === original.vowel &&
        i + 2 === n - 1 && i + 2 === inniYah) p = { ...p, base: original.base };
    if (p.base === YEH && original.base === SMALL_YEH && source.letters[i - 1]?.vowel === "kasra" && !p.vowel)
      p = { ...p, base: SMALL_YEH };
    if (p.base === ALEF && original.base === ALEF_MAKSURA && source.letters[i - 1]?.vowel === "fatha" && !p.vowel)
      p = { ...p, base: ALEF_MAKSURA };
    if (i === n - 1 && !p.vowel && !p.tanwin && original.vowel === "fatha" && i === 2 &&
        p.base === LAM && target[0]?.base === 0x0642 && target[1]?.base === ALEF)
      p = { ...p, vowel: original.vowel, sukun: false };
    if (i === 2 && target[0]?.base === BEH && target[1] && HAMZA_FAMILY.has(target[1].base) &&
        p.base === YEH && original.base === YEH && target[3]?.base === YEH && target[4]?.base === DAL && n === 5 && !(p.sukun && target[3].sukun)) {
      positions.push({ ...p, silent: "always", vowel: null }); continue;
    }
    if (i === 3 && n === 5 && positions[2]?.silent && p.base === YEH && original.base === YEH && target[4]?.base === DAL)
      p = { ...p, vowel: null, shadda: false };
    const omittedWrittenVowel = i === 0 && p.vowel === null && previousFinal && HAMZA_FAMILY.has(previousFinal.base) && previousFinal.vowel !== null;
    const qaCarrier = p.base === ALEF && HAMZA_FAMILY.has(original.base) && original.vowel !== null && (p.vowel === original.vowel || omittedWrittenVowel) &&
      (i === 0 || i === 1 && !!target[0] && [WAW, FEH].includes(target[0]!.base));
    if (qaCarrier) p = { ...p, base: original.base, vowel: original.vowel };
    const sameHamzah = HAMZA_FAMILY.has(original.base) && HAMZA_FAMILY.has(p.base);
    const previous = source.letters[i - 1];
    if (p.base === original.base && !p.shadda && original.shadda && previous?.base === LAM &&
        source.letters[i - 2]?.base === HAMZAT_WASL && p.vowel === original.vowel) p = { ...p, shadda: true };
    const ibrahimYa = original.base === SMALL_YEH && p.base === YEH && previous?.base === HEH && previous.vowel === "kasra" &&
      source.letters[i - 2]?.base === DAGGER_ALIF && source.letters[i + 1]?.base === MEEM && i + 2 === n;
    const sameYa = (ibrahimYa || [YEH, ALEF_MAKSURA].includes(original.base) && [YEH, ALEF_MAKSURA].includes(p.base)) &&
      original.vowel === p.vowel && original.tanwin === p.tanwin && original.shadda === p.shadda;
    // Full and superscript alif are alternative carriers of the same ā
    // after fatḥah. Keep the target origin and infer the vowel from the
    // independently aligned lexical form, never from a maddah sign.
    const sameLongAlif = [ALEF, DAGGER_ALIF].includes(original.base) && [ALEF, DAGGER_ALIF].includes(p.base) &&
      !original.vowel && !original.tanwin && !original.shadda && !p.vowel && !p.tanwin && !p.shadda &&
      source.letters[i - 1]?.vowel === "fatha" && target[i - 1]?.vowel === "fatha";
    // The muṣḥafs differ in writing some feminine endings open or closed
    // (376–378). Each edition's own writing decides the stop.
    const sameFeminineTa = i === n - 1 && [TEH, TEH_MARBUTA].includes(p.base) && [TEH, TEH_MARBUTA].includes(original.base) &&
      previous?.vowel === "fatha" && target[i - 1]?.vowel === "fatha";
    if (!wasl && !sameHamzah && !sameYa && !sameLongAlif && !sameFeminineTa && edit?.base === undefined && !edit?.role && i !== inniYah && original.base !== p.base) return { reason: "word-shape-differs" };
    // The written tāʾ's doubling in akhadhta is produced by the merger
    // policy after both consonants have been reconstructed.
    if (p.base === TEH && !original.shadda && target[i - 1]?.base === THAL &&
        target[i - 2]?.base === KHAH && source.letters[i - 1]?.base === THAL && source.letters[i - 2]?.base === KHAH)
      p = { ...p, shadda: false };
    // Ṭāʾ before tāʾ is an incomplete merger; the doubled target is an
    // outcome sign. Preserve the separately aligned lexical consonants.
    if (p.base === TEH && !original.shadda && target[i - 1]?.base === TAH && source.letters[i - 1]?.base === TAH)
      p = { ...p, shadda: false };
    const beforeLam = source.letters[i - 1];
    // An initial doubled lām includes the article's merger in words such as
    // alladhī, allatī and al-layl. The aligned lexical lām, not the printed
    // treatment sign, establishes the missing vowel and doubling.
    const relativeLam = (beforeLam?.base === HAMZAT_WASL || beforeLam?.base === LAM && (beforeLam.vowel === "kasra" || beforeLam.vowel === "fatha")) && original.base === LAM &&
      original.shadda && original.vowel === "fatha" && !p.shadda && p.vowel === null;
    const divineLam = original.base === LAM && original.shadda && original.vowel === "fatha" && !p.shadda && p.vowel === null &&
      source.letters[i - 1]?.base === LAM && source.letters[i + 1]?.base === HEH && i + 2 === n;
    if (relativeLam || divineLam) p = { ...p, shadda: true, vowel: "fatha" };
    // The mīm of a plural before waṣl takes ḍammah or kasrah by reader
    // (113–114). Its policy chooses; the lexical ḍammah stands here.
    if (i === n - 1 && p.base === MEEM && p.vowel === "kasra" && original.base === MEEM && original.vowel === "damma" &&
        nextSource?.letters[0]?.base === HAMZAT_WASL) p = { ...p, vowel: "damma" };
    const linkingSakin = i === n - 1 && nextSource?.letters[0]?.base === HAMZAT_WASL &&
      isLinkingSakinParticle(target) && (p.vowel === "kasra" || p.vowel === "damma" || p.vowel === "fatha") &&
      (original.vowel === "kasra" || original.vowel === "damma" || original.vowel === "fatha");
    if (!wasl && ((original.vowel !== p.vowel && edit?.vowel === undefined && i !== inniYah && !linkingSakin) || original.tanwin !== p.tanwin || original.shadda !== p.shadda))
      return { reason: "word-vocalization-differs" };
    // Resolve this carrier by the aligned lexical form rather than a zero
    // or other printed outcome sign.
    if (previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "damma") p = hamzaWaw(target, i) ?? p;
    // The alif in anā has connection- and recitation-specific behavior.
    const prefix = source.letters[0] && [WAW, FEH].includes(source.letters[0]!.base) ? 1 : 0;
    if (p.base === ALEF && i === prefix + 2 && target.length === prefix + 3 &&
        !!source.letters[prefix] && HAMZA_FAMILY.has(source.letters[prefix]!.base) && source.letters[prefix]!.vowel === "fatha" &&
        source.letters[prefix + 1]?.base === NOON && source.letters[prefix + 1]?.vowel === "fatha" && !source.letters[prefix + 1]?.shadda) {
      positions.push({ ...p, silent: "wasl", lexeme: "ana" });
      continue;
    }
    // 839: all but Ibn ʿĀmir join lākinna huwa (18:38) without its last alif,
    // and all stop on it. In lākinnā anshaʾanā the alif is the pronoun.
    if (p.base === ALEF && i === n - 1 && n >= 5 && target[i - 1]?.base === NOON && target[i - 1]?.shadda && target[i - 2]?.base === KAF && target[i - 2]?.vowel === "kasra" &&
        nextSource?.letters.length === 2 && nextSource.letters[0]?.base === HEH && nextSource.letters[1]?.base === WAW) {
      positions.push({ ...p, silent: "wasl" });
      continue;
    }
    if (sameYa && original.base === ALEF_MAKSURA && p.base === YEH && target[i + 1]?.base === DAGGER_ALIF)
      p = { ...p, base: ALEF_MAKSURA };
    positions.push(wasl ? { ...p, base: HAMZAT_WASL, vowel: null } : p);
  }
  return { positions: separatorAlifs(positions) };
}

/** Ordinary lexical spellings in gaps between alignment anchors. This
 * path is used only at a known corpus location with no contrary witness.
 * Do not guess an unidentified initial alif or a missing first vowel. */
export function unalignedWord(word: readonly ReadingPosition[]): ReadingPosition[] | undefined {
  const first = word[0];
  if (!first || !first.vowel || first.base === ALEF) return undefined;
  const slots = word.map((p, i): ReadingPosition => {
    if (i === 0) return { ...p, shadda: false };
    // At the end of al-Ikhlāṣ the next bāʾ of the basmalah causes
    // iqlāb. Aḥadun is nominative with tanwīn, also before a pause.
    if (word.length === 3 && p.vowel === "damma" && first.base === ALEF_HAMZA_ABOVE &&
        word[1]?.base === HAH && i === 2 && p.base === DAL) return { ...p, vowel: null, tanwin: "damm" };
    // Law before waṣl bears a temporary junction vowel (495–496).
    if (first.base === LAM && word.length === 2 && p.base === WAW && p.vowel === "kasra")
      return { ...p, underlyingSakin: true };
    return p;
  });
  return separatorAlifs(slots);
}
