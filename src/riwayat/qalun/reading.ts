import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, KHAH, LAM, MEEM, NOON, SMALL_YEH, TAH, TEH, TEH_MARBUTA, THAL, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { Word } from "../../tokenizer.js";
import { resolveReading } from "../common/resolve-reading.js";
import type { LexicalChoice, Reading, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { QALUN } from "../../riwayah.js";
import { qalunSuiReading } from "./sui.js";
import { qalunUlaReading } from "./ula.js";
import { QALUN_REDUCED_VOWELS, qalunReducedVowel } from "./reduced-vowels.js";
import { qalunMahyaya } from "./yaat.js";
import { qalunOpening } from "./opening.js";
import { qalunHuwaHiya } from "./huwa-hiya.js";
import { qalunSeparators } from "./separators.js";
import { QALUN_HA_WORDS, QALUN_YARAHU, qalunHaWord, qalunYarahuWord } from "./ha-kinayah.js";
import { qalunHamzaWaw } from "./hamza-waw.js";
import { qalunAhdiYah, qalunInniYah, qalunMamatiYah } from "./inni.js";
import { qalunAimmahHamzah } from "./aimmah.js";
import { qalunMaliki } from "./fatiha.js";
import { QALUN_ALLAI, qalunAllai } from "./allai.js";
import { qalunHaAntum } from "./ha-antum.js";
import { qalunAraayta } from "./araayta.js";
import { qalunRiyan } from "./riyan.js";
import { QALUN_ALAN, qalunAlan } from "./alan.js";
import { qalunVowelFarsh } from "./vowel-farsh.js";
import { QALUN_NABI, QALUN_NABI_JUNCTIONS, qalunNabi, qalunNabiJunction } from "./nabi.js";
import { qalunFarshWords } from "./word-tables.js";
import { qalunHuzuwan } from "./huzuwan.js";
import { isLinkingSakinParticle } from "../common/linking-sakin.js";
import { qalunIndependentWord } from "./independent-words.js";
import { qalunPlainAlan } from "./plain-alan.js";
import { qalunPossessiveYah } from "./possessive-ya.js";
import { qalunWaslYah } from "./wasl-ya.js";
import { QALUN_ZIYADA, qalunZiyada } from "./ziyada.js";
import { QALUN_ZAKARIYYA, qalunZakariyya } from "./zakariyya.js";
import { QALUN_ATANI, qalunAtani } from "./atani.js";
import { QALUN_TADHAKKAR, qalunTadhakkar } from "./tadhakkar.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";

function alignWord(target: readonly ReadingPosition[], source: Word | undefined, ref: { surah: number; ayah: number } | undefined,
  start: boolean, inniYah?: number, next?: ReadingPosition, nextSource?: Word, previousSource?: Word): { positions?: ReadingPosition[]; reason?: string } {
  if (!source) return { reason: "no-aligned-source" };
  if (target.length === source.letters.length + 1) {
    // Qālūn writes the separating alif as a distinct source position. The
    // independently aligned word supplies the second underlying hamzah.
    for (let i = 1; i + 1 < target.length; i++) {
      const separator = target[i]!, second = target[i + 1]!, firstSource = source.letters[i - 1], secondSource = source.letters[i];
      if (separator.base !== DAGGER_ALIF || !firstSource || !HAMZA_FAMILY.has(firstSource.base) || firstSource.vowel !== "fatha" ||
          !secondSource || !HAMZA_FAMILY.has(secondSource.base) || !secondSource.vowel || second.vowel || second.tanwin || second.shadda) continue;
      // The vowel-specific seat can be a bare alif, wāw or yāʾ in this
      // edition. The independently aligned second hamzah identifies it;
      // its printed zero is never used for the decision.
      const matchingSeat = second.base === ALEF || second.base === WAW && secondSource.vowel === "damma" ||
        second.base === YEH && secondSource.vowel === "kasra";
      if (!matchingSeat) continue;
      const expandedTarget = [...target.slice(0, i), { ...separator, role: "hamza-fasl" as const },
        { ...second, base: secondSource.base, vowel: secondSource.vowel }, ...target.slice(i + 2)];
      const placeholder = { ...firstSource, base: DAGGER_ALIF, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null };
      const expandedSource: Word = { ...source, letters: [...source.letters.slice(0, i), placeholder, ...source.letters.slice(i)] };
      const match = alignWord(expandedTarget, expandedSource, ref, start, undefined, next, nextSource, previousSource);
      if (match.positions) return match;
    }
  }
  if (target.length + 1 === source.letters.length) {
    const last = target.at(-1), writtenLong = source.letters.at(-2), omittedHamza = source.letters.at(-1);
    const nextVowel = next?.vowel ?? nextSource?.letters[0]?.vowel;
    if (last?.base === ALEF && writtenLong?.base === ALEF && omittedHamza && HAMZA_FAMILY.has(omittedHamza.base) &&
        omittedHamza.vowel && next && HAMZA_FAMILY.has(next.base) && nextVowel === omittedHamza.vowel) {
      const recovered = [...target, { ...last, base: omittedHamza.base, vowel: omittedHamza.vowel, tanwin: null, shadda: false, sukun: false, silent: null }];
      const match = alignWord(recovered, source, ref, start, undefined, next, nextSource, previousSource);
      if (match.positions) return match;
    }
    // The aligned ākhir and Ādam families write hamzah and long alif as
    // one position in this edition. Recover both sounds from the independent
    // lexical form, without looking at the maddah sign.
    for (let i = 0; i < target.length - 1; i++) {
      const p = target[i]!, first = source.letters[i], second = source.letters[i + 1];
      const family = target[i + 1]?.base === KHAH || target[i + 1]?.base === DAL && target[i + 2]?.base === MEEM ||
        target[i + 1]?.base === YEH && target[i + 1]?.vowel === "fatha" && [DAGGER_ALIF, TEH_MARBUTA].includes(target[i + 2]?.base ?? -1);
      if (p.base !== ALEF_HAMZA_ABOVE || p.vowel || p.tanwin || p.shadda || !family ||
          !first || !HAMZA_FAMILY.has(first.base) || first.vowel !== "fatha" || second?.base !== ALEF || second.vowel || second.tanwin || second.shadda) continue;
      const expanded = [...target.slice(0, i), { ...p, base: first.base, vowel: "fatha" as const },
        { ...p, base: ALEF, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null }, ...target.slice(i + 1)];
      const match = alignWord(expanded, source, ref, start, undefined, next, nextSource, previousSource);
      if (match.positions) return match;
    }
  }
  if (target.length !== source.letters.length) return { reason: "word-shape-differs" };
  const positions: ReadingPosition[] = [];
  const pronoun = qalunHuwaHiya(target, source, ref, start);
  const vowelFarsh = qalunVowelFarsh(target, source);
  const huzuwan = qalunHuzuwan(target, source);
  // The North African spelling may place fatḥ tanwīn on its alif seat;
  // the independently aligned word places it on the preceding consonant.
  const n = target.length, final = target[n - 1], penultimate = target[n - 2];
  const originalFinal = source.letters[n - 1], originalPrevious = source.letters[n - 2];
  const shiftedTanwin = !!final && !!penultimate && !!originalFinal && !!originalPrevious &&
    [ALEF, ALEF_MAKSURA].includes(final.base) && [ALEF, ALEF_MAKSURA].includes(originalFinal.base) &&
    final.tanwin === "fath" && !penultimate.tanwin && !originalFinal.tanwin && originalPrevious.tanwin === "fath";
  const shiftedBeforeBa = !!final && !!penultimate && !!originalFinal && !!originalPrevious && next?.base === BEH &&
    [ALEF, ALEF_MAKSURA].includes(final.base) && [ALEF, ALEF_MAKSURA].includes(originalFinal.base) &&
    final.vowel === "fatha" && !final.tanwin && !penultimate.tanwin && !originalFinal.tanwin && originalPrevious.tanwin === "fath";
  for (let i = 0; i < target.length; i++) {
    let p = target[i]!, original = source.letters[i]!;
    if ((shiftedTanwin || shiftedBeforeBa) && i === n - 2) p = { ...p, tanwin: "fath" };
    if (shiftedTanwin && i === n - 1) p = { ...p, tanwin: null };
    if (shiftedBeforeBa && i === n - 1) p = { ...p, vowel: null };
    // Before bāʾ this edition writes a single vowel where the independent
    // aligned word has tanwīn. Restore its lexical vowel and nūn, without
    // using the small mīm (an outcome sign) as input to the rule.
    const tanwinVowel = original.tanwin === "damm" ? "damma" : original.tanwin === "kasr" ? "kasra" : original.tanwin === "fath" ? "fatha" : null;
    if (i === n - 1 && next?.base === BEH && original.tanwin && p.vowel === tanwinVowel && !p.tanwin)
      p = { ...p, vowel: null, tanwin: original.tanwin };
    if (i === inniYah) p = { ...p, base: YEH, vowel: "fatha", sukun: false };
    if (i === vowelFarsh?.index) p = { ...p, vowel: vowelFarsh.selected === "sukun" ? null : vowelFarsh.selected,
      sukun: vowelFarsh.selected === "sukun" };
    p = qalunAimmahHamzah(target, source, i) ?? p;
    if (pronoun?.index === i) p = { ...p, vowel: pronoun.sukun ? null : original.vowel, sukun: pronoun.sukun };
    const wasl = original.base === HAMZAT_WASL && p.base === ALEF;
    // Qālūn's orthography can use a plain initial alif for an independently
    // aligned qaṭʿ hamzah. Preserve the source hamzah and its vowel so a
    // later connected-hamzah policy decides its treatment.
    const previousFinal = previousSource?.letters.at(-1);
    const omittedWrittenVowel = i === 0 && p.vowel === null && previousFinal && HAMZA_FAMILY.has(previousFinal.base) && previousFinal.vowel !== null;
    const qaCarrier = p.base === ALEF && HAMZA_FAMILY.has(original.base) && original.vowel !== null && (p.vowel === original.vowel || omittedWrittenVowel) &&
      (i === 0 || i === 1 && !!target[0] && [WAW, FEH].includes(target[0]!.base));
    if (qaCarrier) p = { ...p, base: original.base, vowel: original.vowel };
    const sameHamzah = HAMZA_FAMILY.has(original.base) && HAMZA_FAMILY.has(p.base);
    const previous = source.letters[i - 1];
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
    // Initial shaddah in this encoding can record a preceding merger. The
    // shared merger pass reconstructs it from the sounds on either side.
    if (i === 0 && p.shadda && !original.shadda && p.vowel === original.vowel && p.tanwin === original.tanwin)
      p = { ...p, shadda: false };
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
    if (!wasl && ((original.vowel !== p.vowel && pronoun?.index !== i && i !== inniYah && vowelFarsh?.index !== i && !linkingSakin) || original.tanwin !== p.tanwin || original.shadda !== p.shadda))
      return { reason: "word-vocalization-differs" };
    // Resolve this carrier by the aligned lexical form rather than a zero
    // or other printed outcome sign.
    if (previous && HAMZA_FAMILY.has(previous.base) && previous.vowel === "damma") p = qalunHamzaWaw(target, i) ?? p;
    // The alif in anā has connection- and recitation-specific behavior.
    const prefix = source.letters[0] && [WAW, FEH].includes(source.letters[0]!.base) ? 1 : 0;
    if (p.base === ALEF && i === prefix + 2 && target.length === prefix + 3 &&
        !!source.letters[prefix] && HAMZA_FAMILY.has(source.letters[prefix]!.base) &&
        source.letters[prefix + 1]?.base === NOON && source.letters[prefix + 1]?.vowel === "fatha") {
      positions.push({ ...p, silent: "wasl", lexeme: "ana" });
      continue;
    }
    if (sameYa && original.base === ALEF_MAKSURA && p.base === YEH && target[i + 1]?.base === DAGGER_ALIF)
      p = { ...p, base: ALEF_MAKSURA };
    positions.push(wasl ? { ...p, base: HAMZAT_WASL, vowel: null } : p);
  }
  return { positions: qalunSeparators(positions) };
}

/** Produce only independently aligned ordinary readings. Unsupported words
 * are explicit unresolved positions and block cross-word rule predicates. */
export function qalunReading(text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions): Reading {
  // Rounded/rectangular zero signs are evidence, not lexical data. Specific
  // silent carriers are restored by sourced word or spelling policies below.
  input = input.map((item): ReadingInputItem => item.kind === "position" ?
    { ...item, position: { ...item.position, silent: null } } : item);
  const grouped = new Map<number, ReadingPosition[]>();
  for (const item of input) if (item.kind === "position") {
    const list = grouped.get(item.position.word) ?? [];
    list.push(item.position); grouped.set(item.position.word, list);
  }
  const replacements = new Map<string, ReadingPosition[]>(), unresolved = new Map<number, string>(), inniChoices: LexicalChoice[] = [];
  const farshVowels: NonNullable<Reading["vowelChoices"]>[number][] = [];
  const lexicalFarsh: NonNullable<Reading["farshReadings"]>[number][] = [];
  const fresh = new Set(input.filter((item): item is Extract<ReadingInputItem, { kind: "word-start" }> => item.kind === "word-start" && item.utteranceStart).map((item) => item.word));
  const stoppedWords = new Set(input.filter((item): item is Extract<ReadingInputItem, { kind: "word-end" }> => item.kind === "word-end" && item.stop).map((item) => item.word));
  for (const [word, positions] of grouped) {
    const source = opts.alignedSourceWords?.[word];
    const ahdiYah = source ? qalunAhdiYah(positions, source, opts.alignedSourceWords?.[word + 1]) : undefined;
    const mamatiYah = source ? qalunMamatiYah(positions, source, opts.alignedSourceWords?.[word + 1]) : undefined;
    const possessiveYah = source ? qalunPossessiveYah(positions, source, opts.alignedSourceWords?.[word + 1]) : undefined;
    const waslYah = source ? qalunWaslYah(positions, source, opts.alignedSourceWords?.[word + 1], opts.verseRef) : undefined;
    const inniYah = ahdiYah ?? mamatiYah ?? possessiveYah?.index ?? waslYah?.index ?? (source ? qalunInniYah(positions, source, grouped.get(word + 1)?.[0], opts.alignedSourceWords?.[word + 1]) : undefined);
    const independent = !source ? qalunIndependentWord(positions) : undefined;
    const match = independent ? { positions: independent } :
      alignWord(positions, source, opts.verseRef, fresh.has(word), inniYah, grouped.get(word + 1)?.[0], opts.alignedSourceWords?.[word + 1], opts.alignedSourceWords?.[word - 1]);
    if (!match.positions) { unresolved.set(word, match.reason ?? "word-unresolved"); continue; }
    const huzuwan = source ? qalunHuzuwan(positions, source) : undefined;
    if (huzuwan) lexicalFarsh.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: huzuwan.entry.parameter, selected: huzuwan.entry.readings[0], readings: huzuwan.entry.readings, poemLines: huzuwan.entry.poemLines });
    const vowelFarsh = source ? qalunVowelFarsh(positions, source) : undefined;
    if (vowelFarsh) {
      const p = positions[vowelFarsh.index]!;
      farshVowels.push({ origin: { word: p.word, letter: p.letter, range: p.range }, selected: vowelFarsh.selected,
        options: [vowelFarsh.selected], poemLines: vowelFarsh.entry.poemLines });
      lexicalFarsh.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
        parameter: vowelFarsh.entry.parameter, selected: vowelFarsh.entry.readings[0], readings: vowelFarsh.entry.readings, poemLines: vowelFarsh.entry.poemLines });
    }
    if (inniYah !== undefined && !stoppedWords.has(word)) {
      const y = positions[inniYah]!, vowel = grouped.get(word + 1)?.[0]?.vowel ?? opts.alignedSourceWords?.[word + 1]?.letters[0]?.vowel;
      inniChoices.push({ origin: { word: y.word, letter: y.letter, range: y.range }, rule: "ya-idafah",
        name: { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" },
        selected: "fath", options: ["fath"], description: ahdiYah !== undefined ? "Nāfiʿ opens this possessive yāʾ before the article" :
          mamatiYah !== undefined ? "Nāfiʿ opens this possessive yāʾ before li-llāh" : waslYah ? "Nāfiʿ opens this possessive yāʾ at the cited junction" :
          "Nāfiʿ opens this possessive yāʾ before the following moving qaṭʿ hamzah",
        poemLines: ahdiYah !== undefined ? [407, 408, 409, 410] : mamatiYah !== undefined ? [413, 419] : possessiveYah?.lines ?? waslYah?.lines ?? (vowel === "kasra" ? [400] : vowel === "damma" ? [405, 406] :
          positions.some((p, i) => p.base === LAM && positions[i + 1]?.base === 0x0639 && positions[i + 2]?.base === LAM) ? [398] : [390, 391]) });
    }
    for (const p of match.positions) {
      const key = `${p.word}:${p.letter}`, list = replacements.get(key) ?? [];
      list.push(p); replacements.set(key, list);
    }
  }
  const normalized = input.flatMap((item): ReadingInputItem[] => item.kind === "position" ?
    (replacements.get(`${item.position.word}:${item.position.letter}`) ?? [item.position]).map((position) => ({ kind: "position", position })) : [item]);
  const base = resolveReading(text, normalized, QALUN_READING_EXCEPTIONS, opts.riwayah ?? QALUN);
  const isSui = opts.verseRef?.surah === 12 && opts.verseRef.ayah === 53;
  const stopAtSui = input.some((item) => item.kind === "word-end" && item.word === 6 && item.stop);
  const sui = isSui ? qalunSuiReading(grouped.get(6) ?? [], grouped.get(7)?.[0], stopAtSui, opts.riwayah ?? QALUN) : undefined;
  const isUla = opts.verseRef?.surah === 53 && opts.verseRef.ayah === 49;
  const firstStop = input.some((item) => item.kind === "word-end" && item.word === 2 && item.stop);
  const secondStart = input.some((item) => item.kind === "word-start" && item.word === 3 && item.utteranceStart);
  const secondStop = input.some((item) => item.kind === "word-end" && item.word === 3 && item.stop);
  const ula = isUla ? qalunUlaReading(grouped.get(2) ?? [], grouped.get(3) ?? [], firstStop, secondStart, secondStop, opts.riwayah ?? QALUN) : undefined;
  const reducedSite = QALUN_REDUCED_VOWELS.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef.ayah);
  const reducedStart = reducedSite ? input.some((item) => item.kind === "word-start" && item.word === reducedSite.word && item.utteranceStart) : false;
  const reducedStop = reducedSite ? input.some((item) => item.kind === "word-end" && item.word === reducedSite.word && item.stop) : false;
  const reduced = reducedSite ? qalunReducedVowel(reducedSite, grouped.get(reducedSite.word) ?? [], reducedStart, reducedStop, opts.riwayah ?? QALUN) : undefined;
  const isMahyaya = opts.verseRef?.surah === 6 && opts.verseRef.ayah === 164;
  const mahyayaStart = input.some((item) => item.kind === "word-start" && item.word === 4 && item.utteranceStart);
  const mahyayaStop = input.some((item) => item.kind === "word-end" && item.word === 4 && item.stop);
  const mahyaya = isMahyaya ? qalunMahyaya(grouped.get(4) ?? [], mahyayaStart, mahyayaStop, opts.riwayah ?? QALUN) : undefined;
  const openings = new Map<number, ReadingItem[]>();
  if (opts.verseRef?.ayah === 1) for (const word of [0, 1]) {
    const sounds = qalunOpening(opts.verseRef.surah, word, grouped.get(word) ?? []);
    if (sounds) openings.set(word, sounds);
  }
  const maliki = opts.verseRef?.surah === 1 && opts.verseRef.ayah === 3 ? qalunMaliki(grouped.get(0) ?? [], fresh.has(0),
    input.some((item) => item.kind === "word-end" && item.word === 0 && item.stop)) : undefined;
  const riyan = opts.verseRef?.surah === 19 && opts.verseRef.ayah === 74 ? qalunRiyan(grouped.get(8) ?? [], fresh.has(8), stoppedWords.has(8)) : undefined;
  const alanSite = QALUN_ALAN.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef?.ayah);
  const alan = alanSite ? qalunAlan(grouped.get(alanSite.word!) ?? [], fresh.has(alanSite.word!), stoppedWords.has(alanSite.word!), opts.riwayah ?? QALUN) : undefined;
  const nabiSite = QALUN_NABI_JUNCTIONS.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef?.ayah);
  const nabi = nabiSite ? qalunNabiJunction(grouped.get(nabiSite.word) ?? [], fresh.has(nabiSite.word), stoppedWords.has(nabiSite.word)) : undefined;
  const farshWords = qalunFarshWords(opts.verseRef, grouped, fresh, stoppedWords);
  const ataniStop = opts.riwayah?.ataniStop ?? "ithbat";
  const atani = opts.verseRef?.surah === 27 && opts.verseRef.ayah === 37 ?
    qalunAtani(grouped.get(7) ?? [], fresh.has(7), stoppedWords.has(7), ataniStop) : undefined;
  const plainAlanWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunPlainAlan(positions, opts.alignedSourceWords?.[word], fresh.has(word), stoppedWords.has(word));
    if (sounds) plainAlanWords.set(word, sounds);
  }
  const ziyadaWords = new Map<number, NonNullable<ReturnType<typeof qalunZiyada>>>();
  for (const site of QALUN_ZIYADA) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef.ayah) continue;
    const result = qalunZiyada(site, grouped.get(site.word) ?? [], fresh.has(site.word), stoppedWords.has(site.word));
    if (result) ziyadaWords.set(site.word, result);
  }
  const zakariyyaWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunZakariyya(positions, fresh.has(word), stoppedWords.has(word));
    if (sounds) zakariyyaWords.set(word, sounds);
  }
  const tadhakkarWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunTadhakkar(positions, fresh.has(word), stoppedWords.has(word));
    if (sounds) tadhakkarWords.set(word, sounds);
  }
  const nabiWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunNabi(positions, fresh.has(word), stoppedWords.has(word));
    if (sounds) nabiWords.set(word, sounds);
  }
  const haWords = new Map<number, ReadingItem[]>();
  for (const site of QALUN_HA_WORDS) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef.ayah) continue;
    const start = fresh.has(site.word), stop = input.some((item) => item.kind === "word-end" && item.word === site.word && item.stop);
    const sounds = qalunHaWord(site, grouped.get(site.word) ?? [], start, stop);
    if (sounds) haWords.set(site.word, sounds);
  }
  for (const site of QALUN_YARAHU) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef?.ayah) continue;
    const sounds = qalunYarahuWord(grouped.get(site.word) ?? [], fresh.has(site.word), stoppedWords.has(site.word));
    if (sounds) haWords.set(site.word, sounds);
  }
  const allaiWords = new Map<number, ReturnType<typeof qalunAllai>>();
  for (const site of QALUN_ALLAI) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef.ayah) continue;
    const start = fresh.has(site.word), stop = input.some((item) => item.kind === "word-end" && item.word === site.word && item.stop);
    const sounds = qalunAllai(grouped.get(site.word) ?? [], start, stop);
    if (sounds) allaiWords.set(site.word, sounds);
  }
  const haAntumWords = new Map<number, NonNullable<ReturnType<typeof qalunHaAntum>>>();
  const araaytaWords = new Map<number, NonNullable<ReturnType<typeof qalunAraayta>>>();
  for (const [word, positions] of grouped) {
    const stop = stoppedWords.has(word);
    const result = qalunHaAntum(positions, fresh.has(word), stop, opts.riwayah ?? QALUN);
    if (result) haAntumWords.set(word, result);
    const araayta = qalunAraayta(positions, fresh.has(word), stop);
    if (araayta) araaytaWords.set(word, araayta);
  }
  const seen = new Set<string>(), items: ReadingItem[] = [];
  for (const item of base.items) {
    if ("origin" in item && tadhakkarWords.has(item.origin.word)) {
      const key = `tadhakkar${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...tadhakkarWords.get(item.origin.word)!); }
      continue;
    }
    if (atani && "origin" in item && item.origin.word === 7) {
      if (!seen.has("atani")) { seen.add("atani"); items.push(...atani.items); }
      continue;
    }
    if ("origin" in item && zakariyyaWords.has(item.origin.word)) {
      const key = `zakariyya${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...zakariyyaWords.get(item.origin.word)!); }
      continue;
    }
    if ("origin" in item && ziyadaWords.has(item.origin.word)) {
      const key = `ziyada${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...ziyadaWords.get(item.origin.word)!.items); }
      continue;
    }
    if ("origin" in item && plainAlanWords.has(item.origin.word)) {
      const key = `plainAlan${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...plainAlanWords.get(item.origin.word)!); }
      continue;
    }
    if ("origin" in item && farshWords.has(item.origin.word)) {
      const key = `farsh${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...farshWords.get(item.origin.word)!.items); }
      continue;
    }
    if (nabi && nabiSite && "origin" in item && item.origin.word === nabiSite.word) {
      if (!seen.has("nabi")) { seen.add("nabi"); items.push(...nabi.items); }
      continue;
    }
    if ("origin" in item && nabiWords.has(item.origin.word)) {
      const key = `nabi${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...nabiWords.get(item.origin.word)!); }
      continue;
    }
    if (alan && alanSite && "origin" in item && item.origin.word === alanSite.word) {
      if (!seen.has("alan")) { seen.add("alan"); items.push(...alan.items); }
      continue;
    }
    if (riyan && "origin" in item && item.origin.word === 8) {
      if (!seen.has("riyan")) { seen.add("riyan"); items.push(...riyan.items); }
      continue;
    }
    if ("origin" in item && araaytaWords.has(item.origin.word)) {
      const key = `araayta${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...araaytaWords.get(item.origin.word)!.items); }
      continue;
    }
    if ("origin" in item && haAntumWords.has(item.origin.word)) {
      const key = `haAntum${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...haAntumWords.get(item.origin.word)!.items); }
      continue;
    }
    if ("origin" in item && allaiWords.has(item.origin.word)) {
      const key = `allai${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...allaiWords.get(item.origin.word)!.items); }
      continue;
    }
    if (maliki && "origin" in item && item.origin.word === 0) {
      if (!seen.has("maliki")) { seen.add("maliki"); items.push(...maliki); }
      continue;
    }
    if ("origin" in item && haWords.has(item.origin.word)) {
      const key = `ha${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...haWords.get(item.origin.word)!); }
      continue;
    }
    if ("origin" in item && openings.has(item.origin.word)) {
      const key = `opening${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...openings.get(item.origin.word)!); }
      continue;
    }
    if (sui && "origin" in item && item.origin.word === 6) {
      if (!seen.has("sui")) { seen.add("sui"); items.push(...sui.items); }
      continue;
    }
    if (ula && "origin" in item && (item.origin.word === 2 || item.origin.word === 3)) {
      const key = `ula${item.origin.word}`;
      if (!seen.has(key)) { seen.add(key); items.push(...(item.origin.word === 2 ? ula.first : ula.second)); }
      continue;
    }
    if (reduced && reducedSite && "origin" in item && item.origin.word === reducedSite.word) {
      if (!seen.has("reduced")) { seen.add("reduced"); items.push(...reduced.items); }
      continue;
    }
    if (mahyaya && "origin" in item && item.origin.word === 4) {
      if (!seen.has("mahyaya")) { seen.add("mahyaya"); items.push(...mahyaya.items); }
      continue;
    }
    if (!("origin" in item) || !unresolved.has(item.origin.word)) { items.push(item); continue; }
    const key = `${item.origin.word}:${item.origin.letter}`;
    if (!seen.has(key)) {
      seen.add(key);
      items.push({ kind: "unresolved", origin: item.origin, reason: unresolved.get(item.origin.word)! });
    }
  }
  const lexicalChoices = [...inniChoices, ...[...ziyadaWords.values()].map((result) => result.choice), ...(atani ? [atani.choice] : []), ...(ula ? [ula.choice] : []), ...(mahyaya ? [mahyaya.choice] : []),
    ...[...allaiWords.values()].flatMap((result) => result ? [result.choice] : []), ...[...haAntumWords.values()].map((result) => result.choice),
    ...[...araaytaWords.values()].map((result) => result.choice), ...(riyan ? [riyan.choice] : []), ...(alan ? [alan.choice] : []), ...(nabi?.choice ? [nabi.choice] : [])];
  for (const { site } of farshWords.values()) if (site.parameter === "tripleHamza") {
    const second = grouped.get(site.word)?.[1];
    if (second) lexicalChoices.push({ origin: { word: site.word, letter: second.letter, range: second.range }, rule: "hamzatayn-kalima",
      name: { arabic: "الهمزات الثلاث", transliteration: "al-hamazāt al-thalāth", english: "three hamzahs in one word" },
      selected: "tashil-no-fasl", options: ["tashil-no-fasl"], description: "the second hamzah is softened without a separating alif; the third is replaced by alif",
      poemLines: site.poemLines });
  }
  for (const { site } of farshWords.values()) if (site.yaIdafah && !stoppedWords.has(site.word)) {
    const next = grouped.get(site.word + 1), y = grouped.get(site.word)?.[site.yaIdafah.letter];
    if (y && site.yaIdafah.nextBases.every((base, i) => next?.[i]?.base === base)) lexicalChoices.push({
      origin: { word: site.word, letter: y.letter, range: y.range }, rule: "ya-idafah",
      name: { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" },
      selected: "fath", options: ["fath"], description: "Nāfiʿ opens this possessive yāʾ before the following moving qaṭʿ hamzah",
      poemLines: site.yaIdafah.lines });
  }
  const maddOverrides = [...[...haAntumWords.values()].map((result) => result.madd), ...(alan?.madd ? [alan.madd] : [])];
  const farshReadings: NonNullable<Reading["farshReadings"]>[number][] = [...lexicalFarsh];
  if (atani) {
    const positions = grouped.get(7)!;
    farshReadings.push({ origin: { word: 7, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_ATANI.parameter, selected: QALUN_ATANI.readings.find((entry) => entry.option === ataniStop)!,
      readings: QALUN_ATANI.readings, poemLines: QALUN_ATANI.poemLines });
  }
  for (const { site } of farshWords.values()) {
    const positions = grouped.get(site.word)!;
    farshReadings.push({ origin: { word: site.word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: site.parameter, selected: site.readings[0], readings: site.readings, poemLines: site.poemLines });
  }
  for (const word of nabiWords.keys()) {
    const positions = grouped.get(word)!;
    farshReadings.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_NABI.parameter, selected: QALUN_NABI.readings[0], readings: QALUN_NABI.readings, poemLines: QALUN_NABI.poemLines });
  }
  for (const word of zakariyyaWords.keys()) {
    const positions = grouped.get(word)!;
    farshReadings.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_ZAKARIYYA.parameter, selected: QALUN_ZAKARIYYA.readings[0], readings: QALUN_ZAKARIYYA.readings,
      poemLines: QALUN_ZAKARIYYA.poemLines });
  }
  for (const word of tadhakkarWords.keys()) {
    const positions = grouped.get(word)!;
    farshReadings.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_TADHAKKAR.parameter, selected: QALUN_TADHAKKAR.readings[0], readings: QALUN_TADHAKKAR.readings,
      poemLines: QALUN_TADHAKKAR.poemLines });
  }
  return { ...base, items, ...(sui?.pair ? { crossHamzas: [sui.pair] } : {}), ...(lexicalChoices.length ? { lexicalChoices } : {}),
    ...(maddOverrides.length ? { maddOverrides } : {}),
    ...(farshReadings.length ? { farshReadings } : {}),
    ...(farshVowels.length || reduced ? { vowelChoices: [...farshVowels, ...(reduced ? [reduced.choice] : [])] } : {}) };
}
