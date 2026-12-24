import type { Annotation, HafsRuleId } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA, HAMZAT_WASL, HAMZA_FAMILY, HEH, IKHFA_LETTERS, KAF, LAM, LAM_REH, MEEM, NOON, REH, SEEN, SMALL_WAW, SMALL_YEH, TEH, THROAT_LETTERS, WAW, YANMU, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type Letter, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { openingWords } from "./fawatih.js";
import { NAQL_META } from "./naql.js";
import { crossHamza } from "./cross-hamza.js";
import { kitabiyahJunction } from "./ha-sakt.js";
import { identicalConsonants } from "./mithlayn.js";

// Outcome signs never choose whether the consonant is sākin.
const sakin = (letter: Letter) => letter.sukun || (!letter.vowel && !letter.tanwin && !letter.shadda);

/** Context supplied by verse callers in addition to the public text API. */
export interface WarshJunctionOptions extends AnnotateOptions {
  alignedNextWord?: Word;
  openingMimAllah?: 2 | 6;
  basmalahAfterSurah?: "stop" | "join";
  junctionStart?: boolean;
}

/** The edition writes a sūrah's last word for a join to the next sūrah. The
 * basmalah begins with a moving bāʾ, which gives no vowel by naql (226) and
 * no ṣilah to the plural mīm (112): both endings are sākin before it. */
export function endingBeforeBasmalah(verse: TokenizedVerse, source: Word | undefined): TokenizedVerse {
  const word = verse.words.at(-1), last = word?.letters.at(-1), before = word?.letters.at(-2);
  if (!word || !last) return verse;
  const linkedMim = last.base === SMALL_WAW && before?.base === MEEM && before.vowel === "damma";
  const carrier = linkedMim ? before : last, original = source?.letters.at(-1);
  if (!linkedMim && !(last.vowel && original?.base === last.base && sakin(original))) return verse;
  const letters = [...word.letters.slice(0, linkedMim ? -2 : -1), { ...carrier, vowel: null, sukun: true }];
  return { ...verse, words: [...verse.words.slice(0, -1), { ...word, letters }] };
}

/** Nāfiʿ has no tanwīn on the proper name Ṭuwā in either sūrah.
 * The aligned Ḥafṣ ending has fatḥ tanwīn on wāw (872–873). */
function tuwaAlif(word: Word, source: Word | undefined): boolean {
  return !!source && tanwinSkeleton(word) === "طوي" && tanwinSkeleton(source) === "طوي" &&
    word.letters[0]?.vowel === "damma" && source.letters[1]?.tanwin === "fath" &&
    word.letters[2]?.base === ALEF_MAKSURA && !word.letters.some(l => l.tanwin);
}

/** Nūn sākinah or tanwīn at a supplied following-verse junction. Source
 * alignment can restore a tanwīn omitted by the KFGQPC spelling; outcome
 * hints and following shaddah are never used to select the rule. */
export function verseFinalNoon(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1);
  if (!word || opts.stopAt === word.index || openingWords(verse, opts).some(w => w.index === word.index)) return [];
  const following = tokenize(opts.followingText, { profile: "kfgqpc" });
  const nextWord = following.words[0], next = nextWord?.letters[0];
  const last = word.letters.at(-1), prior = word.letters.at(-2);
  if (!last || !next || !nextWord) return [];
  const aligned = opts.alignedSourceWords?.[word.index];
  const original = aligned && tanwinSkeleton(aligned) === tanwinSkeleton(word) ? aligned : undefined;
  if (tuwaAlif(word, original)) return [];
  const originalLast = original?.letters.at(-1), originalPrior = original?.letters.at(-2);
  const originalTanwin = originalLast?.tanwin ?? ([ALEF, ALEF_MAKSURA].includes(originalLast?.base ?? -1) ? originalPrior?.tanwin : null);
  const writtenTanwin = last.tanwin ?? ([ALEF, ALEF_MAKSURA].includes(last.base) ? prior?.tanwin : null);
  const tanwin = originalTanwin ?? writtenTanwin;
  const minSource = original ?? word, minBefore = minSource.letters.at(-2);
  const minParticle = /^(?:و|ف)?من$/u.test(tanwinSkeleton(minSource)) && minBefore?.base === MEEM && minBefore.vowel === "kasra";
  const sourceWasl = opts.alignedNextWord?.letters[0]?.base === HAMZAT_WASL;
  const originalNoon = originalLast?.base === NOON && (sakin(originalLast) || minParticle && sourceWasl);
  const writtenNoon = last.base === NOON && (sakin(last) || minParticle && sourceWasl) && (!originalLast || originalNoon);
  if (!tanwin && !originalNoon && !writtenNoon) return [];
  // Where the small mīm is printed, the fatḥah of the tanwīn stands on the alif itself (4:136).
  const carrier = last.tanwin || last.vowel ? last : [ALEF, ALEF_MAKSURA].includes(last.base) && prior && (prior.tanwin || originalTanwin && originalLast?.base === ALEF && originalPrior?.tanwin) ? prior : last;
  const sourceNext = opts.alignedNextWord;
  const sourceArticleHamza = sourceNext?.letters[0]?.base === HAMZAT_WASL && sourceNext.letters[1]?.base === LAM &&
    !!sourceNext.letters[2] && HAMZA_FAMILY.has(sourceNext.letters[2]!.base);
  const sourceWithoutArticleHamza = sourceArticleHamza && sourceNext ?
    tanwinSkeleton({ ...sourceNext, letters: sourceNext.letters.filter((_, i) => i !== 2) }) : undefined;
  const sourceNextKey = sourceNext ? tanwinSkeleton(sourceNext) : "", targetNextKey = tanwinSkeleton(nextWord);
  const sourceFirst = sourceNext?.letters[0], sourceSecond = sourceNext?.letters[1];
  // An initial long hamzah, or the two interrogative hamzahs, can be
  // written as one alif in Warsh. Compare the unchanged remainder.
  const collapsibleSecond = !!sourceFirst && HAMZA_FAMILY.has(sourceFirst.base) && !!sourceSecond &&
    (HAMZA_FAMILY.has(sourceSecond.base) || sourceFirst.base === HAMZA && sourceSecond.base === ALEF && nextWord.letters[1]?.base === DAGGER_ALIF);
  const collapsedInitial = collapsibleSecond && sourceNext ? tanwinSkeleton({ ...sourceNext,
    letters: sourceNext.letters.filter((_, i) => i !== 1) }) : undefined;
  // Tanzil can write the long yāʾ of īlāfihim as a small yāʾ, whereas
  // the supplied Warsh word writes a full yāʾ.
  const expandedSmallYa = sourceNext && sourceFirst && HAMZA_FAMILY.has(sourceFirst.base) && sourceSecond?.base === SMALL_YEH ?
    tanwinSkeleton({ ...sourceNext, letters: sourceNext.letters.map((l, i) => i === 1 ? { ...l, base: YEH } : l) }) : undefined;
  // Nāfiʿ retains the hamzah in al-nabīʾ where the aligned Ḥafṣ form
  // replaces it with yāʾ; the initial article is nevertheless the same.
  const prophetFarsh = sourceNextKey.startsWith("النبي") && targetNextKey.startsWith("النبيا") &&
    sourceNextKey.slice("النبي".length) === targetNextKey.slice("النبيا".length);
  const alignedNext = sourceNext && (sourceNextKey === targetNextKey || prophetFarsh ||
    sourceWithoutArticleHamza === targetNextKey || collapsedInitial === targetNextKey || expandedSmallYa === targetNextKey) ? sourceNext : undefined;
  const nextSource = alignedNext?.letters[0];
  const opening = opts.nextSurah && openingWords(following, { verseRef: { surah: opts.nextSurah, ayah: 1 } }).length > 0;
  const openingAlif = !!opening && [ALEF, ALEF_HAMZA_ABOVE].includes(next.base);
  // In araʾayta the medial hamzah is replaced in Warsh, so a
  // letter-for-letter alignment can omit the initial qaṭʿ word (Wāfī 638).
  const raIndex = nextWord.letters[1]?.base === FEH ? 2 : 1;
  const araayta = next.base === ALEF && nextWord.letters[raIndex]?.base === REH && nextWord.letters[raIndex]?.vowel === "fatha" &&
    nextWord.letters[raIndex + 1]?.base === DAGGER_ALIF && nextWord.letters[raIndex + 2]?.base === YEH && nextWord.letters[raIndex + 3]?.base === TEH;
  const qat = HAMZA_FAMILY.has(next.base) || !!nextSource && HAMZA_FAMILY.has(nextSource.base) || openingAlif || araayta;
  const nextKey = tanwinSkeleton(nextWord);
  const nonArticle = /^(?:الق|القى|القي|القوا|القيا|الحقنا|الف|الفافا|الهىكم|الهيكم|الوان|الون)(?:ه|هم|ها|هما|هن|كم|ك|نا)?$/u.test(nextKey);
  // In 9:107 Nāfiʿ omits the prefixed wāw before alladhīna (Wāfī 735).
  const baraaRelative = opts.verseRef?.surah === 9 && targetNextKey === "الذين" &&
    !!following.words[1] && tanwinSkeleton(following.words[1]!) === "اتخذوا" &&
    !!following.words[2] && tanwinSkeleton(following.words[2]!).startsWith("مسجد");
  const waslArticle = nextSource?.base === HAMZAT_WASL && alignedNext?.letters[1]?.base === LAM && !nonArticle || baraaRelative;
  const articleHamza = alignedNext?.letters[2];
  const articleNaql = waslArticle && !!articleHamza && HAMZA_FAMILY.has(articleHamza.base) && !!articleHamza.vowel;
  const articleIsm = waslArticle && articleHamza?.base === HAMZAT_WASL &&
    alignedNext?.letters[3]?.base === SEEN && alignedNext.letters[4]?.base === MEEM;
  const wasl = nextSource?.base === HAMZAT_WASL && !opening || baraaRelative;
  const nominal = /^(?:اسم|ابن|ابنت|امر|اثن)/u.test(targetNextKey);
  // Al-Wāfī on 495–498 names temporary third-letter ḍammah in these
  // weak-verb plurals; their connecting vowel is kasrah rather than ḍammah.
  const temporaryDamma = /^(?:امشوا|اقضوا|اتقوا|ابنوا|ااتوا|امضوا)/u.test(targetNextKey);
  const second = alignedNext?.letters[1];
  const thirdVowel = second?.shadda ? second.vowel : alignedNext?.letters[2]?.vowel;
  const separatingVowel = waslArticle && minParticle ? "fatḥah" :
    !waslArticle && !nominal && !temporaryDamma && thirdVowel === "damma" ? "ḍammah" : "kasrah";
  let rule: HafsRuleId | "naql", line: number;
  if (qat) { rule = "naql"; line = 226; }
  else if (articleNaql || articleIsm) { rule = "idgham-bila-ghunnah"; line = 230; }
  else if (wasl && (tanwin || originalNoon || writtenNoon)) { rule = "hamzat-wasl"; line = 495; }
  else if (THROAT_LETTERS.has(next.base)) { rule = "izhar-halqi"; line = 289; }
  else if (YANMU.has(next.base)) { rule = "idgham-bighunnah"; line = 287; }
  else if (LAM_REH.has(next.base)) { rule = "idgham-bila-ghunnah"; line = 286; }
  else if (next.base === BEH) { rule = "iqlab"; line = 290; }
  else if (IKHFA_LETTERS.has(next.base)) { rule = "ikhfa-haqiqi"; line = 290; }
  else return []; // An unclassified alif may be hamzat al-waṣl.
  if (existing.some(a => a.rule === rule && a.range[0] <= carrier.start && carrier.start < a.range[1])) return [];
  const meta = rule === "naql" ? NAQL_META : RULE_META[rule];
  const letters = [...verse.text].slice(carrier.start, carrier.end).join("");
  const nextSound = openingAlif ? "the hamzah of the letter-name alif" : String.fromCodePoint(next.base);
  return [{ rule, name: meta.name, range: [carrier.start, carrier.end],
    trigger: { letters, description: meta.name.english },
    derivation: rule === "naql" ? `the following verse begins with qaṭʿ hamzah; its vowel transfers to the preceding ${tanwin ? "tanwīn's nūn" : "sākin nūn"}` :
      articleNaql ? `${tanwin ? "tanwīn" : "nūn sākinah"} merges into the article lām, which receives the following hamzah's vowel by naql` :
      articleIsm ? `${tanwin ? "tanwīn" : "nūn sākinah"} merges into the moving article lām of al-ism` :
      rule === "hamzat-wasl" ? `the following connecting hamzah is omitted and the ${tanwin ? "tanwīn's nūn" : "sākin nūn"} takes ${separatingVowel} to separate the two sākin consonants` :
      `${tanwin ? "tanwīn" : "nūn sākinah"} meets ${nextSound} at the beginning of the following verse`,
    citation: { text: "shatibiyyah", lines: araayta && rule === "naql" ? [line, 638] : prophetFarsh ? [line, 458, 459] : baraaRelative ? [line, 735] : [line] }, waqfDependent: true, confidence: "certain" }];
}

/** The same meeting inside a verse: the text shows the tanwīn but not the
 * vowel its nūn takes. Say it with the connecting hamzah (495–498). */
export function nameTanwinVowelBeforeWasl(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): void {
  const chars = [...verse.text];
  for (const [index, word] of verse.words.entries()) {
    const next = verse.words[index + 1], source = opts.alignedSourceWords?.[index + 1];
    if (!next || opts.stopAt === index || source?.letters[0]?.base !== HAMZAT_WASL || !word.letters.slice(-2).some(l => l.tanwin)) continue;
    const wasl = existing.find(a => a.rule === "hamzat-wasl" && a.range[0] === next.letters[0]!.start);
    const { stopAt: _stopAt, nextSurah: _nextSurah, ...connected } = opts;
    const junction = verseFinalNoon({ ...verse, words: verse.words.slice(0, index + 1) }, { ...connected, mode: "continue",
      followingText: chars.slice(next.start).join(""), alignedNextWord: source }, []).find(a => a.rule === "hamzat-wasl");
    if (!wasl || !junction) continue;
    wasl.derivation += `; here ${junction.derivation}`;
    wasl.citation = { ...wasl.citation, lines: [...new Set([...wasl.citation.lines, 495, 496])] };
  }
}

/** A source-confirmed final long vowel is dropped before a connecting
 * hamzah; the initial hamzah is dropped too. */
export function verseFinalLongBeforeWasl(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1), source = word && opts.alignedSourceWords?.[word.index];
  const next = tokenize(opts.followingText, { profile: "kfgqpc" }).words[0], nextSource = opts.alignedNextWord;
  if (!word || opts.stopAt === word.index || !source || !next || !nextSource ||
      tanwinSkeleton(word) !== tanwinSkeleton(source) || tanwinSkeleton(next) !== tanwinSkeleton(nextSource) ||
      nextSource.letters[0]?.base !== HAMZAT_WASL || openingWords(verse, opts).some(w => w.index === word.index)) return [];
  const letters = source.letters, last = letters.at(-1), prior = letters.at(-2), before = letters.at(-3);
  const tuwa = tuwaAlif(word, source);
  if (!last || last.tanwin || prior?.tanwin && !tuwa) return [];
  let target = word.letters.at(-1);
  if (last.base === ALEF && prior?.base === WAW && before?.vowel === "damma" && !prior.vowel && !prior.shadda) {
    target = word.letters.at(-2); // the following written alif is a separator
    if (target?.base !== WAW) return [];
  } else if (last.base === DAGGER_ALIF && prior?.base === ALEF_MAKSURA) {
    if (target?.base !== DAGGER_ALIF && target?.base !== ALEF_MAKSURA && target?.base !== YEH) return [];
  } else if (last.base === ALEF_MAKSURA && (prior?.vowel === "fatha" || tuwa)) {
    if (target?.base !== ALEF_MAKSURA && target?.base !== YEH && target?.base !== DAGGER_ALIF) return [];
  } else if (last.base === ALEF && prior?.vowel === "fatha") {
    if (target?.base !== ALEF) return [];
  } else if (last.base === WAW && !last.vowel && prior?.vowel === "damma") {
    if (target?.base !== WAW) return [];
  } else if ([YEH, ALEF_MAKSURA].includes(last.base) && !last.vowel && prior?.vowel === "kasra") {
    if (target?.base !== YEH || target.vowel) return []; // Nāfiʿ opens some of them, as dhikriya (412); the aligned text writes final ī without dots
  } else return [];
  if (!target || existing.some(a => a.rule === "silent" && a.range[0] <= target!.start && target!.start < a.range[1])) return [];
  const meta = RULE_META.silent;
  return [{ rule: "silent", name: meta.name, range: [target.start, target.end],
    trigger: { letters: [...verse.text].slice(target.start, target.end).join(""), description: meta.name.english },
    derivation: "the final long vowel is omitted in connection before the next word's connecting hamzah and its following sākin",
    citation: { text: "shatibiyyah", lines: tuwa ? [335, 336, 872, 873] : [335, 336] }, waqfDependent: true, confidence: "certain" }];
}

/** Project the independently derived two-hamzah rule back onto the first
 * hamzah; the regular cross-word pass annotates the following verse. */
export function verseFinalTwoHamza(verse: TokenizedVerse, opts: WarshJunctionOptions): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1), last = word?.letters.at(-1), prior = word?.letters.at(-2);
  if (!word || opts.stopAt === word.index || !last) return [];
  const hamza = last.base === ALEF && prior && HAMZA_FAMILY.has(prior.base) ? prior : last;
  if (!HAMZA_FAMILY.has(hamza.base) || !hamza.vowel) return [];
  const following = tokenize(opts.followingText, { profile: "kfgqpc" });
  const first = following.words[0]?.letters[0];
  if (!first) return [];
  const { stopAt: _stopAt, followingText: _followingText, nextSurah: _nextSurah,
    alignedSourceWords: _alignedSourceWords, alignedSourceGroups: _alignedSourceGroups, ...nextContext } = opts;
  const nextOpts: AnnotateOptions = { ...nextContext, mode: "continue", startFresh: false,
    precedingText: verse.text, ...(opts.alignedNextWord ? { alignedSourceWords: [opts.alignedNextWord] } : {}) };
  return crossHamza(following, nextOpts).filter(a => a.rule === "hamzatayn-kalimatayn" && a.range[0] === first.start).map(a => ({
    ...a, range: [hamza.start, hamza.end] as [number, number],
    trigger: { ...a.trigger, letters: [...verse.text].slice(hamza.start, hamza.end).join("") },
    derivation: `This final hamzah meets the next verse's initial hamzah. ${a.derivation}`,
  }));
}

/** A source-confirmed final sākin consonant takes naql from the first
 * qaṭʿ hamzah of the following verse. Nūn and plural mīm have separate rules. */
export function verseFinalConsonantNaql(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1), source = word && opts.alignedSourceWords?.[word.index];
  let last = word?.letters.at(-1), original = source?.letters.at(-1), before = source?.letters.at(-2);
  const sourceBeforeWaw = source?.letters.at(-3);
  // A final written alif can be a separator after wāw al-līn, not the
  // consonant receiving naql. Distinguish it from long ū by the prior fatḥah.
  if (original?.base === ALEF && before?.base === WAW && sourceBeforeWaw?.vowel === "fatha" && sakin(before) &&
      last?.base === ALEF && word?.letters.at(-2)?.base === WAW) {
    original = before; before = sourceBeforeWaw; last = word.letters.at(-2);
  }
  const following = tokenize(opts.followingText, { profile: "kfgqpc" }).words[0];
  const nextSource = opts.alignedNextWord, hamza = nextSource?.letters[0];
  if (!word || opts.stopAt === word.index || !last || !source || !original || !following || !nextSource ||
      tanwinSkeleton(word) !== tanwinSkeleton(source) || tanwinSkeleton(following) !== tanwinSkeleton(nextSource) ||
      original.base !== last.base || [NOON, MEEM, ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(original.base) ||
      !sakin(original) || !hamza || !HAMZA_FAMILY.has(hamza.base) || !hamza.vowel ||
      original.base === WAW && before?.vowel === "damma" || original.base === YEH && before?.vowel === "kasra" ||
      openingWords(verse, opts).some(w => w.index === word.index) ||
      existing.some(a => (a.rule === "naql" || a.rule === "izhar-riwayah" && a.citation.text === "shatibiyyah" && a.citation.lines.includes(234)) &&
        a.range[0] <= last.start && last.start < a.range[1])) return [];
  return [{ rule: "naql", name: NAQL_META.name, range: [last.start, last.end],
    trigger: { letters: [...verse.text].slice(last.start, last.end).join(""), description: NAQL_META.name.english },
    derivation: "the vowel of the following verse's initial qaṭʿ hamzah transfers to this source-confirmed sākin consonant",
    citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence: "certain" }];
}

/** An underlying final sākin must move before the next word's sākin after
 * hamzat al-waṣl falls. Plural mīm takes ḍammah without a lengthened ṣilah. */
export function verseFinalConsonantBeforeWasl(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1), source = word && opts.alignedSourceWords?.[word.index];
  const next = tokenize(opts.followingText, { profile: "kfgqpc" }).words[0], nextSource = opts.alignedNextWord;
  if (!word || opts.stopAt === word.index || !source || !next || !nextSource ||
      tanwinSkeleton(word) !== tanwinSkeleton(source) || tanwinSkeleton(next) !== tanwinSkeleton(nextSource) ||
      nextSource.letters[0]?.base !== HAMZAT_WASL || openingWords(verse, opts).some(w => w.index === word.index)) return [];
  const original = source.letters.at(-1), before = source.letters.at(-2), carrier = word.letters.at(-1);
  if (!original || !carrier || original.base !== carrier.base ||
      [ALEF, ALEF_MAKSURA, DAGGER_ALIF, SMALL_WAW, SMALL_YEH, NOON].includes(original.base) ||
      original.base === WAW && before?.vowel === "damma" || original.base === YEH && before?.vowel === "kasra") return [];
  const pluralMim = original.base === MEEM && !!before &&
    (before.base === HEH && (before.vowel === "kasra" || before.vowel === "damma") ||
     [KAF, TEH].includes(before.base) && before.vowel === "damma");
  if (!sakin(original) && !(pluralMim && original.vowel === "damma")) return [];
  const followingLam = nextSource.letters[1], afterLam = nextSource.letters[2];
  // Naql into the article lām, and al-ism, give a moving lām; no vowel is
  // needed to separate two sukūns. A preceding mīm is pronounced clearly.
  const movingLam = followingLam?.base === LAM && !!afterLam &&
    (HAMZA_FAMILY.has(afterLam.base) && !!afterLam.vowel || afterLam.base === HAMZAT_WASL && nextSource.letters[3]?.base === SEEN && nextSource.letters[4]?.base === MEEM);
  if (movingLam && original.base !== MEEM) return [];
  const rule = movingLam ? "izhar-shafawi" : "hamzat-wasl";
  if (existing.some(a => a.rule === rule && a.range[0] <= carrier.start && carrier.start < a.range[1])) return [];
  const nextKey = tanwinSkeleton(nextSource), article = followingLam?.base === LAM;
  const nominal = /^(?:اسم|ابن|ابنت|امر|اثن)/u.test(nextKey);
  const temporaryDamma = /^(?:امشوا|اقضوا|اتقوا|ابنوا|ااتوا|امضوا)/u.test(nextKey);
  const second = nextSource.letters[1], thirdVowel = second?.shadda ? second.vowel : nextSource.letters[2]?.vowel;
  const vowel = pluralMim || !article && !nominal && !temporaryDamma && thirdVowel === "damma" ? "ḍammah" : "kasrah";
  const meta = RULE_META[rule];
  return [{ rule, name: meta.name, range: [carrier.start, carrier.end],
    trigger: { letters: [...verse.text].slice(carrier.start, carrier.end).join(""), description: meta.name.english },
    derivation: movingLam ? "the final mīm sākinah is clear before the moving article lām" :
      `the following connecting hamzah is omitted and the final ${pluralMim ? "plural mīm" : "sākin consonant"} takes ${vowel} to separate the two sākin consonants${pluralMim ? ", without ṣilah" : ""}`,
    citation: { text: "shatibiyyah", lines: movingLam ? [226, 1151] : pluralMim ? [113, 114, 115] : [373, 495] },
    waqfDependent: true, confidence: "certain" }];
}

/** Mīm sākinah before an ordinary consonant at the next verse. */
export function verseFinalMim(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): Annotation[] {
  if (!opts.followingText || opts.mode === "stop") return [];
  const word = verse.words.at(-1), mim = word?.letters.at(-1);
  const next = tokenize(opts.followingText, { profile: "kfgqpc" }).words[0]?.letters[0];
  if (!word || opts.stopAt === word.index || mim?.base !== MEEM || !sakin(mim) || !next ||
      next.base === ALEF || next.base === HAMZAT_WASL || HAMZA_FAMILY.has(next.base) ||
      openingWords(verse, opts).some(w => w.index === word.index)) return [];
  const original = opts.alignedSourceWords?.[word.index];
  const originalLast = original && tanwinSkeleton(original) === tanwinSkeleton(word) ? original.letters.at(-1) : undefined;
  if (originalLast?.base === MEEM && !sakin(originalLast)) return [];
  const rule = next.base === MEEM ? "idgham-shafawi" : next.base === BEH ? "ikhfa-shafawi" : "izhar-shafawi";
  if (existing.some(a => a.rule === rule && a.range[0] <= mim.start && mim.start < a.range[1])) return [];
  const meta = RULE_META[rule];
  const reason = rule === "idgham-shafawi" ? "merges with ghunnah into mīm" :
    rule === "ikhfa-shafawi" ? "is concealed with ghunnah before bāʾ" : "is pronounced clearly before this consonant";
  return [{ rule, name: meta.name, range: [mim.start, mim.end],
    trigger: { letters: [...verse.text].slice(mim.start, mim.end).join(""), description: meta.name.english },
    derivation: `mīm sākinah ${reason} at the start of the following verse`,
    citation: { text: "shatibiyyah", lines: [1151] }, otherCitations: [{ text: "tuhfah", lines: rule === "idgham-shafawi" ? [18, 19, 21] : rule === "ikhfa-shafawi" ? [18, 19, 20] : [18, 19, 22, 23] }],
    waqfDependent: true, confidence: "certain" }];
}

/** Attach the same junction to the first written letter when the preceding
 * verse was supplied and the caller is not starting afresh. */
export function verseInitialJunction(verse: TokenizedVerse, opts: WarshJunctionOptions, existing: readonly Annotation[]): Annotation[] {
  if (!opts.precedingText || opts.startFresh || (!opts.verseRef && !opts.junctionStart)) return [];
  const first = verse.words[0]?.letters[0];
  const written = tokenize(opts.precedingText, { profile: "kfgqpc" });
  if (!first || !written.words.length) return [];
  const previous = opts.junctionStart ? endingBeforeBasmalah(written, opts.alignedPreviousWord) : written;
  const currentRef = opts.verseRef;
  const previousRef = currentRef && currentRef.ayah > 1 ? { surah: currentRef.surah, ayah: currentRef.ayah - 1 } :
    { surah: currentRef ? currentRef.surah - 1 : 0, ayah: 0 };
  const alignedPrevious: (Word | undefined)[] = [];
  alignedPrevious[previous.words.length - 1] = opts.alignedPreviousWord;
  const { stopAt: _stopAt, nextSurah: _nextSurah, alignedNextWord: _alignedNextWord, ...junctionContext } = opts;
  const nextAligned = opts.alignedSourceWords?.[0];
  const junctionOpts: WarshJunctionOptions = { ...junctionContext, mode: "continue",
    verseRef: previousRef, followingText: verse.text,
    ...(currentRef?.ayah === 1 ? { nextSurah: currentRef.surah } : {}),
    alignedSourceWords: alignedPrevious, ...(nextAligned ? { alignedNextWord: nextAligned } : {}) };
  // The selected kitābiyah reading takes precedence over general naql.
  // In particular, the sukūn reading keeps the following hamzah sounded.
  const previousLast = previous.words.at(-1)!;
  const specific = kitabiyahJunction(previous, junctionOpts).filter(a => a.range[0] >= previousLast.start && a.range[0] < previousLast.end);
  const rules = [...verseFinalNoon(previous, junctionOpts, []), ...verseFinalConsonantNaql(previous, junctionOpts, specific),
    ...specific.filter(a => a.rule === "naql"),
    ...verseFinalConsonantBeforeWasl(previous, junctionOpts, []), ...verseFinalMim(previous, junctionOpts, []),
    ...identicalConsonants(previous, junctionOpts, specific).filter(a => a.rule === "idgham-mithlayn" && a.range[1] === previousLast.letters.at(-1)?.end)];
  const opening = openingWords(verse, opts).length > 0;
  const result: Annotation[] = [], letters = [...verse.text].slice(first.start, first.end).join("");
  for (const a of rules) {
    // The same written opening letter can also carry a different, internal
    // letter-name rule (notably nūn before the wāw in nūn wa-l-qalam).
    const distinctOpeningNoon = opening && first.base === NOON && a.rule === "idgham-bighunnah";
    if (distinctOpeningNoon || !existing.some(x => x.rule === a.rule && x.range[0] <= first.start && first.start < x.range[1])) {
      result.push({ ...a, range: [first.start, first.end], trigger: { ...a.trigger, letters },
        derivation: `At the start of this verse: ${a.derivation}` });
    }
    if (a.rule === "naql" && !existing.some(x => x.rule === "silent" && x.range[0] <= first.start && first.start < x.range[1])) {
      const meta = RULE_META.silent;
      result.push({ rule: "silent", name: meta.name, range: [first.start, first.end],
        trigger: { letters, description: meta.name.english },
        derivation: opening ? "the initial hamzah of the letter-name alif is omitted after naql; the rest of the letter-name remains" :
          "the initial qaṭʿ hamzah is omitted after naql from the preceding verse",
        citation: { text: "shatibiyyah", lines: opening ? [177, 226] : [226] }, waqfDependent: true, confidence: a.confidence });
    }
  }
  return result;
}
