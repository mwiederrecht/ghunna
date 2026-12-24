import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, KHAH, LAM, MEEM, NOON, REH, SAD, SMALL_WAW, SMALL_YEH, TAH, TEH, TEH_MARBUTA, THEH, THAL, WAW, YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { isLinkingSakinParticle } from "../common/linking-sakin.js";
import { qalunHuwaHiya } from "./huwa-hiya.js";
import { qalunVowelFarsh } from "./vowel-farsh.js";
import { qalunHuzuwan } from "./huzuwan.js";
import { qalunAimmahHamzah } from "./aimmah.js";
import { qalunHamzaWaw } from "./hamza-waw.js";
import { qalunSeparators } from "./separators.js";
import { qalunHuzn } from "./huzn-farsh.js";
import { qalunAyyamSeats } from "./ayyam.js";
import { qalunAyyikumSeat } from "./ayyikum.js";
import { qalunMalaihiSilentYa } from "./malaihi.js";
import { qalunExtraHamzaYa } from "./silent-hamza-ya.js";

export function alignWord(target: readonly ReadingPosition[], source: Word | undefined, ref: { surah: number; ayah: number } | undefined,
  start: boolean, inniYah?: number, next?: ReadingPosition, nextSource?: Word, previousSource?: Word, previousTarget?: ReadingPosition): { positions?: ReadingPosition[]; reason?: string } {
  if (!source) return { reason: "no-aligned-source" };
  if (target.length === source.letters.length + 1) {
    const last = target.at(-1), seat = target.at(-2);
    if (last?.base === ALEF && !last.vowel && seat && HAMZA_FAMILY.has(seat.base) && seat.vowel === "damma") {
      const match = alignWord(target.slice(0,-1), source, ref, start, inniYah, next, nextSource, previousSource, previousTarget);
      if (match.positions) return {positions: [...match.positions, {...last, silent: "always"}]};
    }
    const writtenLink = target.at(-1);
    if (writtenLink && [SMALL_WAW, SMALL_YEH].includes(writtenLink.base) && target.at(-2)?.base === HEH && source.letters.at(-1)?.base === HEH) {
      const aligned = alignWord(target.slice(0, -1), source, ref, start, inniYah, next, nextSource, previousSource, previousTarget);
      if (aligned.positions) return { positions: [...aligned.positions, writtenLink] };
    }
    const extraYa = qalunExtraHamzaYa(target);
    if (extraYa === target.length - 1) {
      const aligned = alignWord(target.slice(0, extraYa), source, ref, start, undefined, next, nextSource, previousSource, previousTarget);
      if (aligned.positions) return { positions: [...aligned.positions, { ...target[extraYa]!, silent: "always" }] };
    }
    // Qālūn writes the separating alif as a distinct source position. The
    // independently aligned word supplies the second underlying hamzah.
    for (let i = 1; i + 1 < target.length; i++) {
      const separator = target[i]!, second = target[i + 1]!, firstSource = source.letters[i - 1];
      // 183, 185, 196. In a-aʿjamiyyun the aligned edition uses bare
      // alif for the softened second hamzah. It is a moving qaṭʿ.
      const aligned = source.letters[i];
      const secondSource = i === 1 && ref?.surah === 41 && ref.ayah === 43 && aligned?.base === ALEF &&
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
      const match = alignWord(expandedTarget, expandedSource, ref, start, undefined, next, nextSource, previousSource, previousTarget);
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
        const result = alignWord([...target.slice(0, i), { ...t, base: YEH, vowel: null }, ...target.slice(i)], source, ref, start, undefined, next, nextSource, previousSource, previousTarget);
        if (result.positions) return result;
      }
      const support = a.base === ALEF && source.letters[i - 1]?.vowel === "kasra" && [YEH, ALEF_MAKSURA].includes(b.base) && t.base === YEH;
      const small = a.base === SMALL_WAW && source.letters[i - 1]?.vowel === "damma" && HAMZA_FAMILY.has(b.base) && HAMZA_FAMILY.has(t.base);
      if (small) {
        // 816–817, li-yasūʾū. The missing ū before hamzah shares the
        // sīn's range, independently of the final plural wāw.
        const carrier = { ...target[i - 1]!, base: WAW, vowel: null, shadda: false };
        const letters = source.letters.map((letter, j) => j === i ? { ...letter, base: WAW } : letter);
        const match = alignWord([...target.slice(0, i), carrier, ...target.slice(i)], { ...source, letters }, ref, start, undefined, next, nextSource, previousSource, previousTarget);
        if (match.positions) return match;
      }
      if (support) {
        const result = alignWord(target, { ...source, letters: source.letters.filter((_, at) => at !== i) }, ref, start, undefined, next, nextSource, previousSource, previousTarget);
        if (result.positions) return result;
      }
    }
    const sourceLink = source.letters.at(-1);
    if (sourceLink && [SMALL_WAW, SMALL_YEH].includes(sourceLink.base) && source.letters.at(-2)?.base === HEH && target.at(-1)?.base === HEH) {
      const aligned = alignWord(target, { ...source, letters: source.letters.slice(0, -1) }, ref, start, inniYah, next, nextSource, previousSource, previousTarget);
      if (aligned.positions) return aligned;
    }
    const last = target.at(-1), writtenLong = source.letters.at(-2), omittedHamza = source.letters.at(-1);
    const nextVowel = next?.vowel ?? nextSource?.letters[0]?.vowel;
    if (last?.base === ALEF && writtenLong?.base === ALEF && omittedHamza && HAMZA_FAMILY.has(omittedHamza.base) &&
        omittedHamza.vowel && next && HAMZA_FAMILY.has(next.base) && nextVowel === omittedHamza.vowel) {
      const recovered = [...target, { ...last, base: omittedHamza.base, vowel: omittedHamza.vowel, tanwin: null, shadda: false, sukun: false, silent: null }];
      const match = alignWord(recovered, source, ref, start, undefined, next, nextSource, previousSource, previousTarget);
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
      const match = alignWord(expanded, source, ref, start, undefined, next, nextSource, previousSource, previousTarget);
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
      const match = alignWord(targetExpanded, sourceExpanded, ref, start, undefined, next, nextSource, previousSource, previousTarget);
      if (match.positions) return match;
    }
  }
  if (target.length !== source.letters.length) return { reason: "word-shape-differs" };
  const positions: ReadingPosition[] = [];
  const pronoun = qalunHuwaHiya(target, source, ref, start);
  const vowelFarsh = qalunVowelFarsh(target, source);
  const huzuwan = qalunHuzuwan(target, source);
  const huzn = qalunHuzn(target, source);
  const ayyam = qalunAyyamSeats(target, source);
  const ayyikum = qalunAyyikumSeat(target, source);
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
    if (qalunMalaihiSilentYa(target, source, i)) { positions.push({ ...p, silent: "always" }); continue; }
    if (i === ayyam || i === ayyikum) { positions.push({ ...p, silent: "always" }); continue; }
    if (ayyam !== undefined && i === ayyam + 1) {
      positions.push({ ...p, vowel: "fatha", shadda: true, silent: null }); continue;
    }
    if (ayyikum !== undefined && i === ayyikum + 1) {
      positions.push({ ...p, vowel: "kasra", shadda: true, silent: null }); continue;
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
    if (i === n - 1 && (!next || next.base === BEH) && original.tanwin && p.vowel === tanwinVowel && !p.tanwin)
      p = { ...p, vowel: null, tanwin: original.tanwin };
    if (i === inniYah) p = { ...p, base: YEH, vowel: "fatha", sukun: false };
    if (i === huzn?.head || i === huzn?.zay)
      p = { ...p, vowel: i === huzn.head ? "damma" : "kasra", sukun: false };
    if (i === vowelFarsh?.index) p = { ...p, vowel: vowelFarsh.selected === "sukun" ? null : vowelFarsh.selected,
      sukun: vowelFarsh.selected === "sukun" };
    p = qalunAimmahHamzah(target, source, i) ?? p;
    if (pronoun?.index === i) p = { ...p, vowel: pronoun.sukun ? null : original.vowel, sukun: pronoun.sukun };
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
        p.base === YEH && original.base === YEH && target[3]?.base === YEH && target[4]?.base === DAL && n === 5) {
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
    if (!wasl && !sameHamzah && !sameYa && !sameLongAlif && i !== huzuwan?.index && i !== inniYah && original.base !== p.base) return { reason: "word-shape-differs" };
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
    const linkingSakin = i === n - 1 && nextSource?.letters[0]?.base === HAMZAT_WASL &&
      isLinkingSakinParticle(target) && (p.vowel === "kasra" || p.vowel === "damma" || p.vowel === "fatha") &&
      (original.vowel === "kasra" || original.vowel === "damma" || original.vowel === "fatha");
    if (!wasl && ((original.vowel !== p.vowel && pronoun?.index !== i && i !== inniYah && vowelFarsh?.index !== i &&
        huzn?.head !== i && huzn?.zay !== i && !linkingSakin) || original.tanwin !== p.tanwin || original.shadda !== p.shadda))
      return { reason: "word-vocalization-differs" };
    // Resolve this carrier by the aligned lexical form rather than a zero
    // or other printed outcome sign.
    if (previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "damma") p = qalunHamzaWaw(target, i) ?? p;
    // The alif in anā has connection- and recitation-specific behavior.
    const prefix = source.letters[0] && [WAW, FEH].includes(source.letters[0]!.base) ? 1 : 0;
    if (p.base === ALEF && i === prefix + 2 && target.length === prefix + 3 &&
        !!source.letters[prefix] && HAMZA_FAMILY.has(source.letters[prefix]!.base) && source.letters[prefix]!.vowel === "fatha" &&
        source.letters[prefix + 1]?.base === NOON && source.letters[prefix + 1]?.vowel === "fatha" && !source.letters[prefix + 1]?.shadda) {
      positions.push({ ...p, silent: "wasl", lexeme: "ana" });
      continue;
    }
    if (sameYa && original.base === ALEF_MAKSURA && p.base === YEH && target[i + 1]?.base === DAGGER_ALIF)
      p = { ...p, base: ALEF_MAKSURA };
    positions.push(wasl ? { ...p, base: HAMZAT_WASL, vowel: null } : p);
  }
  return { positions: qalunSeparators(positions) };
}

