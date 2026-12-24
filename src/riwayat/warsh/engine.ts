/** The Warsh pass: every rule for one performance, in the order they depend
 * on each other. Coverage and limits: docs/riwayat/warsh.md. */
import type { Annotation, HafsRuleId, RuleId } from "../../annotation.js";
import { mergeWarshModes } from "./both.js";
import { openingMimAllahWeight, openingMimBeforeAllah } from "./opening-mim-wasl.js";
import { verseFinalConsonantBeforeWasl, verseFinalConsonantNaql, verseFinalLongBeforeWasl, verseFinalMim, verseFinalNoon, verseFinalTwoHamza, nameTanwinVowelBeforeWasl, verseInitialJunction, type WarshJunctionOptions } from "./verse-junction.js";
import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAMZA, HAMZA_FAMILY, HAMZAT_WASL, HEH, IKHFA_LETTERS, ISTILA_LETTERS, KAF, LAM, LAM_REH, MEEM, NOON, QAF, QALQALAH_LETTERS, QAMARI_LETTERS, REH, SAD, SEEN, SHAMSI_LETTERS, SMALL_WAW, SMALL_YEH, TAH, TEH, THAL, THROAT_LETTERS, WAW, YANMU, YEH, ZAH } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type Letter, type TokenizedVerse, type Word } from "../../tokenizer.js";
import type { AnnotateOptions } from "../../engine.js";
import { ARTICLE_NAQL_EXCEPTIONS, NAQL_META } from "./naql.js";
import { raAlifTaqlil } from "./ra-taqlil.js";
import { exceptionalArticleLam, LAM_TAGHLIZ_META } from "./lam.js";
import { applyQadiPassageChoices, availableBadal, availableLin, TAHRIRAT_SOURCE, warshChoices } from "./tahrirat.js";
import { fixedHamzaBadal } from "./badal.js";
import { transmittedReadings } from "./transmitted-readings.js";
import { alignedArticleBadal, alignedInitialBadal } from "./aligned-badal.js";
import { dhawatAlYa } from "./dhawat.js";
import { headAyahTaqlil } from "./head-ayah.js";
import { qatOnsetAnnotation, restoredInitialQatOnset, restoredQatOnset, sourceQatOnset } from "./start-qat.js";
import { restoredInclination } from "./stop-inclination.js";
import { optionalLamRules } from "./lam-options.js";
import { azraqRa } from "./ra.js";
import { alignedPluralRelativeMadd, naturalMadd } from "./tabii.js";
import { orthographicSilence } from "./orthographic-silence.js";
import { aridMadd, confirmNaqlArid } from "./arid.js";
import { mimRules } from "./mim.js";
import { jalalahLam } from "./jalalah.js";
import { iwadMadd } from "./iwad.js";
import { specialMadd } from "./special-madd.js";
import { openHamzaIbdal } from "./open-hamza.js";
import { specialHamza } from "./special-hamza.js";
import { WASL_PLURAL_FORMS } from "./wasl-plural-lexicon.js";
import { WASL_VOCALIZED_FORMS } from "./wasl-vocalized-lexicon.js";
import { WASL_FINAL_VOWEL_FORMS } from "./wasl-final-vowel-lexicon.js";
import { WASL_SKELETON_FORMS } from "./wasl-skeleton-lexicon.js";
import { WASL_SHAPE_FORMS } from "./wasl-shape-lexicon.js";
import { additionalWaslForm, passiveWaslDamma, weakPluralWasl } from "./wasl-forms.js";
import { contextWaslClass } from "./wasl-context.js";
import { waslFormKey, waslShapeKey } from "../common/wasl-key.js";
import { lexicalNaql } from "./naql-lexical.js";
import { alignedNaql } from "./aligned-naql.js";
import { prefixedArticleNaql } from "./prefixed-article-naql.js";
import { pluralWawNaql } from "./naql-plural.js";
import { naqlBadal } from "./naql-badal.js";
import { naqlArticleIman } from "./naql-iman.js";
import { naqlIi } from "./naql-ii.js";
import { alignedBiGenitiveEvidence, alignedWaslDammaEvidence, originalStopLetter, originalStopVowel, pronominalHaStop, repeatedOriginalVowelEvidence, soundedFollowingOnset, stopVowelConfidence, stopVowelReadingEvidence, unrestrictedHaBeforeSound } from "./stop-vowel.js";
import { riwayahConsonants } from "./consonants.js";
import { raaa } from "./raaa.js";
import { crossHamza } from "./cross-hamza.js";
import { crossVerseIqlab } from "./cross-iqlab.js";
import { allai } from "./allai.js";
import { namedRootHamzaWasl, waslIbdal } from "./wasl-ibdal.js";
import { changedBadal } from "./changed-badal.js";
import { stopFeminineTa } from "./stop-ta.js";
import { yaIdafahArticle } from "./ya-idafah.js";
import { yaZaidah } from "./ya-zaidah.js";
import { qasrHaKinayah } from "./ha-kinayah.js";
import { warshTanwinVariant } from "./tanwin-variants.js";
import { fawatihMadd, openingWords } from "./fawatih.js";
import { fawatihConsonants } from "./fawatih-consonants.js";
import { identicalConsonants } from "./mithlayn.js";
import { kitabiyahJunction } from "./ha-sakt.js";
import { stopLinMadd } from "./stop-lin.js";
import { restrictDirectLamBadal } from "./start-naql.js";
import { restoredWaslMadd } from "./stop-wasl-madd.js";
import { ridaNaql } from "./rida.js";
import { fathaIbdal } from "./fatha-ibdal.js";
import { alignedSakinIbdal } from "./aligned-ibdal.js";
import { alignedPrefixedWasl } from "./aligned-wasl.js";
import { medialIbdal } from "./medial-ibdal.js";
import { dammaIbdal } from "./damma-ibdal.js";
import { TANWIN_IQLAB_FORMS } from "./tanwin-iqlab-lexicon.js";
import { hasExplicitArticle, tanwinSkeleton } from "../common/tanwin-key.js";

// The hāʾ in the feminine demonstrative hādhihi is not the masculine
// singular pronominal hāʾ defined in al-Wāfī on 158–159.
const demonstrativeHa=(word:Word)=>/^(?:و|ف|ب|ل|ك)?هذه$/u.test(tanwinSkeleton(word));
const haCitations=(word:Word,natural=false):number[]=>{
  const key=tanwinSkeleton(word);
  const specific=key==="فالقه"?[161,163]:/^(?:و|ف)?يتقه$/u.test(key)?[161,162]:
    /^(?:و|ف)?ارجه$/u.test(key)?[166,167]:[];
  return [158,159,...specific,...(natural?[168]:[])];
};

/** The small wāw or yāʾ linking a pronoun or plural mīm belongs to
 * connected recitation only, so it falls silent at a stop. */
function droppedLink(verse: TokenizedVerse, link: Letter, lines: number[]): Annotation {
  const meta = RULE_META.silent;
  return { rule: "silent", name: meta.name, range: [link.start, link.end],
    trigger: { letters: [...verse.text].slice(link.start, link.end).join(""), description: meta.name.english },
    derivation: "the linking vowel of this ending is omitted at a stop",
    citation: { text: "shatibiyyah", lines }, waqfDependent: true, confidence: "certain" };
}

/** Iltaqā, iltaqaṭa, iltaqama, iltaffa, iltamasa, ilʿan and ilghaw: the lām
 * after hamzat al-waṣl begins the root and is not the article. */
const ROOT_LAM_VERB = /^(?:التق(?:[يى]|تا|يتم|طه|مه)|التفت|التمسوا|العنهم|الغوا)$/u;

/**
 * Evaluate each performance separately so that an ending, its junction
 * and its reading choices always come from the same performance.
 */
export function annotateWarshPartial(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  if (opts.mode === "both") {
    return mergeWarshModes(
      annotateWarshPartial(verse, { ...opts, mode: "continue" }),
      annotateWarshPartial(verse, { ...opts, mode: "stop" }),
    );
  }
  // Aligned Tanzil words provide letters and vowels, not muṣḥaf outcome
  // signs. Strip its tokenizer's hint/orthography fields before any rule
  // reads the source, including source words supplied by direct callers.
  const cleanSource = (word: import("../../tokenizer.js").Word) => ({
    ...word, letters: word.letters.map(letter => ({ ...letter, silent: null, ortho: [], hints: [] })),
  });
  opts = { ...opts,
    ...(opts.alignedSourceWords ? { alignedSourceWords: opts.alignedSourceWords.map(word => word ? cleanSource(word) : undefined) } : {}),
    ...(opts.alignedSourceGroups ? { alignedSourceGroups: opts.alignedSourceGroups.map(group => ({ ...group,
      source: group.source.map(item => ({ ...item, word: cleanSource(item.word) })) })) } : {}),
    ...(opts.alignedPreviousWord ? { alignedPreviousWord: cleanSource(opts.alignedPreviousWord) } : {}),
  };
  if (opts.riwayah && (opts.riwayah.maddMuttasil !== 6 || opts.riwayah.maddMunfasil !== 6 || opts.riwayah.maddLazim !== 6)) {
    throw new RangeError("Warsh al-Azraq requires six counts for muttaṣil, munfaṣil and lāzim");
  }
  const choices = warshChoices(opts.riwayah);
  const linCounts = choices.lin;
  const badalCounts = choices.badal;
  const noonQalam = opts.riwayah?.noonQalam ?? "idgham";
  if (noonQalam !== "idgham" && noonQalam !== "izhar") throw new RangeError("noonQalam must be idgham or izhar");
  const doubleHamzaFath = opts.riwayah?.doubleHamzaFath ?? "ibdal";
  if (doubleHamzaFath !== "ibdal" && doubleHamzaFath !== "tashil") throw new RangeError("doubleHamzaFath must be ibdal or tashil");
  const araayta = opts.riwayah?.araayta ?? "ibdal";
  if (araayta !== "ibdal" && araayta !== "tashil") throw new RangeError("araayta must be ibdal or tashil");
  const araaytaStop = opts.riwayah?.araaytaStop ?? "tashil";
  if (araaytaStop !== "tashil" && araaytaStop !== "ibdal-dani") throw new RangeError("araaytaStop must be tashil or ibdal-dani");
  const haantum = opts.riwayah?.haantum ?? "ibdal";
  if (haantum !== "ibdal" && haantum !== "tashil") throw new RangeError("haantum must be ibdal or tashil");
  const interrogativeWasl = opts.riwayah?.interrogativeWasl ?? "ibdal";
  if (interrogativeWasl !== "ibdal" && interrogativeWasl !== "tashil") throw new RangeError("interrogativeWasl must be ibdal or tashil");
  const alanLength = opts.riwayah?.alanIbdalLength ?? 2;
  if (alanLength !== 2 && alanLength !== 4 && alanLength !== 6) throw new RangeError("alanIbdalLength must be 2, 4 or 6");
  const alanBadal = opts.riwayah?.alanBadal ?? "qasr-only";
  if (alanBadal !== "qasr-only" && alanBadal !== "three-lengths") throw new RangeError("alanBadal must be qasr-only or three-lengths");
  const sawatLin = choices.sawat;
  const aridCounts = opts.riwayah?.maddArid ?? 6;
  if (aridCounts !== 2 && aridCounts !== 4 && aridCounts !== 6) throw new RangeError("maddArid must be 2, 4 or 6");
  const stopLin = opts.riwayah?.maddLinStop ?? 6;
  if (stopLin !== "qasr" && stopLin !== 4 && stopLin !== 6) throw new RangeError("maddLinStop must be qasr, 4 or 6");
  const aynCounts = opts.riwayah?.fawatihAyn ?? 6;
  if (aynCounts !== 4 && aynCounts !== 6) throw new RangeError("fawatihAyn must be 4 or 6");
  const mimNaqlLength = opts.riwayah?.openingMimNaql ?? 6;
  if (mimNaqlLength !== 2 && mimNaqlLength !== 6) throw new RangeError("openingMimNaql must be 2 or 6");
  const boundary = opts.riwayah?.surahBoundary ?? "sakt";
  if (!["basmalah", "sakt", "wasl"].includes(boundary)) throw new RangeError("surahBoundary must be basmalah, sakt or wasl");
  const baraaBoundary = opts.riwayah?.beforeBaraa ?? "sakt";
  if (!["waqf", "sakt", "wasl"].includes(baraaBoundary)) throw new RangeError("beforeBaraa must be waqf, sakt or wasl; basmalah is not permitted");
  const mahyaya = opts.riwayah?.mahyaya ?? "sukun";
  if (mahyaya !== "sukun" && mahyaya !== "fath") throw new RangeError("mahyaya must be sukun or fath");
  const stopVowel = opts.riwayah?.stopVowel ?? "sukun";
  if (!["sukun", "rawm", "ishmam"].includes(stopVowel)) throw new RangeError("stopVowel must be sukun, rawm or ishmam");
  const haApproach = opts.riwayah?.stopHaKinayah ?? "restricted";
  if (haApproach !== "restricted" && haApproach !== "allow-all") throw new RangeError("stopHaKinayah must be restricted or allow-all");
  const out: Annotation[] = [];
  const openingIndexes = new Set(openingWords(verse, opts).map((word) => word.index));
  out.push(...openingMimBeforeAllah(verse, opts, fawatihMadd(verse, opts)));
  out.push(...fawatihConsonants(verse, opts));
  out.push(...dhawatAlYa(verse, opts, choices));
  out.push(...headAyahTaqlil(verse, opts));
  out.push(...restoredInclination(verse, opts, choices).filter(a => !out.some(existing => existing.rule === a.rule && existing.range[0] === a.range[0] && existing.range[1] === a.range[1])));
  out.push(...raAlifTaqlil(verse, opts));
  out.push(...optionalLamRules(verse, opts));
  out.push(...mimRules(verse, opts, out));
  out.push(...openingMimAllahWeight(verse, opts, jalalahLam(verse, opts)));
  out.push(...specialMadd(verse));
  out.push(...openHamzaIbdal(verse));
  out.push(...fathaIbdal(verse));
  out.push(...alignedSakinIbdal(verse, opts, out));
  out.push(...medialIbdal(verse));
  out.push(...specialHamza(verse, opts, choices));
  out.push(...crossHamza(verse, opts));
  out.push(...crossVerseIqlab(verse, opts));
  out.push(...allai(verse, opts));
  out.push(...waslIbdal(verse, opts));
  out.push(...changedBadal(verse, opts, choices));
  out.push(...stopFeminineTa(verse, opts));
  out.push(...yaIdafahArticle(verse, opts));
  out.push(...yaZaidah(verse, opts));
  out.push(...qasrHaKinayah(verse, opts));
  out.push(...riwayahConsonants(verse, opts));
  out.push(...kitabiyahJunction(verse, opts));
  out.push(...identicalConsonants(verse, opts, out));
  const chars = [...verse.text];
  const sounding = (start: number, end: number) => chars.slice(start, end).filter((c) => ![0x06d6, 0x06de, 0x06e9, 0x200f].includes(c.codePointAt(0)!)).join("");
  // The range ends on the doubled letter itself, which in āl-dhakarayn and
  // āllāh follows the written article lām merged into it.
  const emitIbdalLazim = (alif: Letter, next: Letter, context?: "wasl" | "waqf", uncertain = false) => {
    const rule = next.shadda ? "madd-lazim-kalimi-muthaqqal" : "madd-lazim-kalimi-mukhaffaf";
    const meta = RULE_META[rule];
    out.push({ rule, name: meta.name, range: [alif.start, next.end],
      trigger: { letters: sounding(alif.start, alif.end), description: meta.name.english },
      derivation: "on the ibdāl wajh the substituted alif precedes an original sākin and has six counts",
      citation: { text: "shatibiyyah", lines: uncertain ? [176, 183, 184, 185] : [176, 183, 184] }, waqfDependent: !!context,
      confidence: uncertain ? "flagged" : "certain", counts: 6, wajh: { selected: "ibdal", options: ["ibdal", "tashil"] },
      ...(context ? { appliesIn: context } : {}) });
  };
  // These lexemes write the preceding inclined vowel without a separate
  // fatḥah. Their alif is still long even when the inclination sign is gone.
  const lexicalFinalAlif = (word: TokenizedVerse["words"][number], index: number): boolean => {
    const alif = word.letters[index], before = word.letters[index - 1];
    if (index !== word.letters.length - 1 || alif?.base !== ALEF || !before) return false;
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("");
    return (before.base === YEH && ["الدنيا", "الحوايا", "الرءيا"].some((x) => skeleton.endsWith(x))) ||
      (before.base === HAMZA && /^(?:و|ف)?رءا$/u.test(skeleton));
  };
  const finalMaddIndex = (word: TokenizedVerse["words"][number]): number => {
    let index = word.letters.length - 1;
    const last = word.letters[index], previous = word.letters[index - 1], before = word.letters[index - 2];
    if (last?.base !== ALEF || !previous || !before) return index;
    const pluralWaw = previous.base === WAW && isSakin(previous) && before.vowel === "damma";
    const smallWaw = previous.base === SMALL_WAW && before.base === WAW && before.vowel === "damma";
    const riba = previous.base === DAGGER_ALIF && before.base === WAW &&
      word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("").endsWith("الربوا");
    if (pluralWaw || smallWaw || riba) index--;
    return index;
  };
  // Identify article alifs from the article structure, not from the written
  // waṣl signs. A stop or explicit fresh start makes an initial alif audible.
  for (const word of verse.words) for (let i = 0; i + 2 < word.letters.length; i++) {
    const alif = word.letters[i]!, lam = word.letters[i + 1]!, next = word.letters[i + 2]!;
    if (alif.base !== ALEF || lam.base !== LAM || lam.vowel || lam.shadda ||
        !word.letters.slice(0, i).every((l, j) => [WAW, FEH, BEH, KAF, LAM].includes(l.base) || (j === 0 && l.base === ALEF_HAMZA_ABOVE && l.vowel === "fatha"))) continue;
    const lexical = word.letters.slice(i).filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map((l) => String.fromCodePoint(l.base)).join("");
    // These source-identified qaṭʿ-hamzah words are verbs or the plural
    // alwān, not the definite article, although their written alif-lām
    // resembles an article after naql.
    const nonArticle = /^(?:الق|القى|القي|القوا|القيا|الحقنا|الف|الفافا|الهىكم|الهيكم|الوان|الون)(?:ه|هم|ها|هما|هن|كم|ك|نا)?$/u.test(lexical);
    if (nonArticle) continue;
    if (ROOT_LAM_VERB.test(lexical)) {
      // At the head of the word the start vowel is given with the other verbs below.
      const wasl = RULE_META["hamzat-wasl"];
      if (i > 0) out.push({ rule: "hamzat-wasl", name: wasl.name, range: [alif.start, alif.end],
        trigger: { letters: sounding(alif.start, alif.end), description: wasl.name.english },
        derivation: "the connecting hamzah of this verb is omitted after the letter joined before it; the lām is a root letter, not the article",
        citation: { text: "shatibiyyah", lines: [174] }, otherCitations: [{ text: "jazariyyah", lines: [100, 101] }], waqfDependent: false, confidence: "certain" });
      continue;
    }
    const relative = ["الذي", "الذين", "التي", "الي"].includes(lexical);
    // The encoding writes the doubled article/root lām of al-layl once;
    // it also omits the expected shadda in this shafāʿah form.
    const lexicalSun = lexical === "اليل" || lexical === "الشفعة";
    const article = relative || (lam.sukun && (QAMARI_LETTERS.has(next.base) || HAMZA_FAMILY.has(next.base))) ||
      (SHAMSI_LETTERS.has(next.base) && next.shadda) || lexicalSun;
    if (!article) continue;
    {
      const fresh = i === 0 && ((word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1);
      const meta = RULE_META["hamzat-wasl"];
      out.push({ rule: "hamzat-wasl", name: meta.name, range: [alif.start, alif.end],
        trigger: { letters: sounding(alif.start, alif.end), description: meta.name.english },
        derivation: fresh ? "starting at the connecting alif of the article or relative pronoun: pronounce it with fatḥah" :
          relative ? "the connecting alif of this relative pronoun is omitted in connected recitation" : "the connecting alif of the definite article is omitted in connected recitation",
        citation: { text: "shatibiyyah", lines: [174] }, otherCitations: [{ text: "jazariyyah", lines: [100, 101, 102] }],
        waqfDependent: true, confidence: "certain" });
    }
    const jalalah = next.base === LAM && next.shadda && word.letters[i + 3]?.base === HEH;
    if (relative || jalalah) continue;
    const sun = (SHAMSI_LETTERS.has(next.base) && next.shadda) || lexicalSun;
    const rule = sun ? "lam-shamsiyyah" : "lam-qamariyyah";
    const meta = RULE_META[rule];
    out.push({ rule, name: meta.name, range: [lam.start, sun && !lexicalSun ? next.end : lam.end],
      trigger: { letters: sounding(lam.start, lam.end), description: meta.name.english },
      derivation: sun ? "the definite article lām is assimilated into the following sun letter" : "the definite article lām is pronounced clearly before the following moon letter",
      citation: { text: "shatibiyyah", lines: [226] }, otherCitations: [{ text: "tuhfah", lines: sun ? [24, 26, 27, 28] : [24, 25, 28] }],
      waqfDependent: false, confidence: "certain" });
  }
  // The alif of the definite article is omitted in writing after the
  // preposition li-, leaving two lām letters (li-l-...).
  for (const word of verse.words) for (let i = 0; i + 2 < word.letters.length; i++) {
    const prefix = word.letters[i]!, lam = word.letters[i + 1]!, next = word.letters[i + 2]!;
    if (prefix.base !== LAM || !["kasra", "fatha"].includes(prefix.vowel ?? "") || lam.base !== LAM || lam.vowel || lam.shadda ||
        !word.letters.slice(0, i).every((l) => [WAW, FEH].includes(l.base))) continue;
    const jalalah = next.base === LAM && next.shadda && word.letters[i + 3]?.base === HEH;
    if (jalalah) continue;
    const sun = SHAMSI_LETTERS.has(next.base) && next.shadda;
    if (!sun && !(lam.sukun && QAMARI_LETTERS.has(next.base))) continue;
    const rule = sun ? "lam-shamsiyyah" : "lam-qamariyyah", meta = RULE_META[rule];
    out.push({ rule, name: meta.name, range: [lam.start, sun ? next.end : lam.end],
      trigger: { letters: sounding(lam.start, lam.end), description: meta.name.english },
      derivation: sun ? "the article lām after li- or la- merges into the following sun letter" : "the article lām after li- or la- is clear before the following moon letter",
      citation: { text: "shatibiyyah", lines: [226] }, otherCitations: [{ text: "tuhfah", lines: sun ? [24, 26, 27, 28] : [24, 25, 28] }],
      waqfDependent: false, confidence: "certain" });
  }
  for (const word of verse.words) {
    const first = word.letters[0], second = word.letters[1];
    // Nāfiʿ has two interrogative hamzahs in a-ushhidū khalqahum (1022).
    if (tanwinSkeleton(word) === "اشهدوا" && verse.words[word.index + 1] && tanwinSkeleton(verse.words[word.index + 1]!) === "خلقهم") continue;
    if (tanwinSkeleton(word) === "اتخذتم" && word.index > 0 && tanwinSkeleton(verse.words[word.index - 1]!) === "قل") continue;
    const extraWasl = additionalWaslForm(word, verse.words[word.index - 1], verse.words[word.index + 1]);
    const qatKey = tanwinSkeleton(word);
    const excludedHomograph = first?.vowel === "fatha" && /^(?:اجعل|اتل|القوا|القيا|الحقنا|الف|الفافا|الهيكم)$/u.test(qatKey) ||
      first?.vowel === "damma" && /^اوتيت/u.test(qatKey);
    const contextual = excludedHomograph ? contextWaslClass(verse, word, opts) : undefined;
    if (excludedHomograph && contextual !== "wasl") continue;
    if (first?.base !== ALEF || !first.vowel || !second || !(isSakin(second) || second.shadda) ||
        !(contextual === "wasl" || WASL_PLURAL_FORMS.has(tanwinSkeleton(word)) || WASL_VOCALIZED_FORMS.has(waslFormKey(word)) || WASL_FINAL_VOWEL_FORMS.has(waslFormKey(word, true)) || WASL_SKELETON_FORMS.has(tanwinSkeleton(word)) || WASL_SHAPE_FORMS.has(waslShapeKey(word)) || extraWasl !== null)) continue;
    const fresh = (word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1;
    const bases = tanwinSkeleton(word);
    const farshIttaba = bases === "اتبع" && second.shadda && !!verse.words[word.index + 1] &&
      tanwinSkeleton(verse.words[word.index + 1]!) === "سببا";
    const sourceWasl = opts.alignedSourceWords?.[word.index]?.letters[0]?.base === HAMZAT_WASL;
    const certainWasl = sourceWasl || ROOT_LAM_VERB.test(bases) || namedRootHamzaWasl(word) || farshIttaba || !!extraWasl?.includes(765);
    const nominal = /^(?:ابن|ابنه|امر|اثن|اسم)/u.test(bases);
    const incidentalDamm = weakPluralWasl(word);
    const vowel = !nominal && !incidentalDamm && (passiveWaslDamma(word) || word.letters[2]?.vowel === "damma") ? "ḍammah" : "kasrah";
    if (out.some(a => a.rule === "hamzat-wasl" && a.range[0] === first.start)) continue;
    const meta = RULE_META["hamzat-wasl"];
    out.push({ rule: "hamzat-wasl", name: meta.name, range: [first.start, first.end],
      trigger: { letters: sounding(first.start, first.end), description: meta.name.english },
      derivation: fresh ? `starting at this connecting hamzah: pronounce it with ${vowel}${certainWasl ? "" : "; the lexical match remains under review"}` :
        `this sourced word form has a connecting hamzah, omitted when the preceding word is joined${certainWasl ? "" : "; the lexical match remains under review"}`,
      citation: { text: "shatibiyyah", lines: [174, ...(incidentalDamm || passiveWaslDamma(word) ? [495, 496] : []), ...(extraWasl ?? []), ...(farshIttaba ? [849] : [])] }, otherCitations: [{ text: "jazariyyah", lines: [100, 101] }],
      waqfDependent: true, confidence: certainWasl ? "certain" : "flagged" });
  }
  out.push(...exceptionalArticleLam(verse, out));
  out.push(...alignedPrefixedWasl(verse, opts, out));
  out.push(...alignedPluralRelativeMadd(verse, opts));
  // Naql makes the article lām moving in ʿādan al-ūlā, so the tanwīn of
  // ʿādan merges into it when the two words are connected.
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!, next = verse.words[i + 1]!;
    if (tanwinSkeleton(word) !== "عادا" || tanwinSkeleton(next) !== "الاولي") continue;
    const source = word.letters.at(-1), lam = next.letters[1];
    if (!source?.tanwin || lam?.base !== LAM || lam.vowel !== "damma") continue;
    const meta = RULE_META["idgham-bila-ghunnah"];
    out.push({ rule: "idgham-bila-ghunnah", name: meta.name, range: [source.start, lam.end],
      trigger: { letters: sounding(source.start, source.end), description: meta.name.english },
      derivation: "the tanwīn of ʿādan merges into the moving lām of al-ūlā after naql",
      citation: { text: "shatibiyyah", lines: [230, 231, 286] }, waqfDependent: true, confidence: "certain" });
  }
  for (const word of verse.words) {
    const skeleton = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (!/^(?:و)?محياي$/u.test(skeleton)) continue;
    const ya = word.letters.at(-1)!, alif = word.letters.at(-2)!;
    if (ya.base !== YEH || alif.base !== ALEF) continue;
    const original = opts.alignedSourceWords?.[word.index];
    const confirmed = !!original && tanwinSkeleton(original) === tanwinSkeleton(word) &&
      [YEH,ALEF_MAKSURA].includes(original.letters.at(-1)?.base ?? -1) && original.letters.at(-2)?.base === ALEF;
    const name = { arabic: "ياء الإضافة في محياي", transliteration: "yāʾ al-iḍāfah fī maḥyāya", english: "possessive yāʾ in maḥyāya" };
    out.push({ rule: "ya-idafah", name, range: [ya.start, ya.end],
      trigger: { letters: sounding(ya.start, ya.end), description: name.english },
      derivation: "Warsh has both sukūn and fatḥ for the final possessive yāʾ of maḥyāya",
      citation: { text: "shatibiyyah", lines: [413] }, waqfDependent: false, confidence: confirmed ? "certain" : "flagged",
      wajh: { selected: mahyaya, options: ["sukun", "fath"] } });
    const stop = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    const addMadd = (stopped: boolean, context?: "wasl" | "waqf") => {
      const lazim = mahyaya === "sukun";
      const rule = lazim ? "madd-lazim-kalimi-mukhaffaf" : stopped ? "madd-arid-lissukun" : "madd-tabii";
      const meta = RULE_META[rule];
      const count = lazim ? 6 : stopped ? aridCounts : 2;
      out.push({ rule, name: meta.name, range: [alif.start, ya.end],
        trigger: { letters: sounding(alif.start, alif.end), description: meta.name.english },
        derivation: lazim ? "with the sākin possessive yāʾ, the preceding alif has fixed-sukūn madd of six counts" : stopped ?
          "with open yāʾ selected, stopping makes it sākin and creates stop-induced madd" : "with open yāʾ selected, the preceding alif has its ordinary two counts",
        citation: { text: "shatibiyyah", lines: [176, 413] }, waqfDependent: !lazim, confidence: confirmed ? "certain" : "flagged", counts: count,
        ...(stopped && !lazim ? { wajh: { selected: `${count} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] } } : {}),
        ...(context ? { appliesIn: context } : {}) });
    };
    if (both && mahyaya === "fath") { addMadd(false, "wasl"); addMadd(true, "waqf"); }
    else addMadd(stop);
  }
  if (opts.nextSurah !== undefined && opts.mode !== "stop") {
    if (!opts.verseRef || !Number.isInteger(opts.nextSurah) || opts.nextSurah < 1 || opts.nextSurah > 114) {
      throw new RangeError("nextSurah requires the current verseRef and a valid sūrah number");
    }
    const lastWord = verse.words.at(-1)!;
    if (opts.stopAt !== lastWord.index) {
      const beforeBaraa = opts.nextSurah === 9;
      const bright = [75, 83, 90, 104].includes(opts.nextSurah);
      const reverseOrRepeat = opts.nextSurah <= opts.verseRef.surah;
      const options = beforeBaraa ? ["waqf", "sakt", "wasl"] : reverseOrRepeat ? ["basmalah"] : ["sakt", "wasl", "basmalah"];
      const selected = beforeBaraa ? baraaBoundary : reverseOrRepeat ? "basmalah" : boundary;
      const last = lastWord.letters.at(-1)!;
      const name = { arabic: "بين السورتين", transliteration: "bayn al-sūratayn", english: "between sūrahs" };
      out.push({ rule: "surah-boundary", name, range: [last.start, last.end],
        trigger: { letters: sounding(last.start, last.end), description: name.english },
        derivation: beforeBaraa ? "before Barāʾah the options are stopping, breathless pause, or joining, without basmalah" :
          reverseOrRepeat ? "repeating or reversing sūrahs requires basmalah at the following beginning" :
          bright ?
          "between the two sūrahs Warsh may use a breathless pause, joining, or basmalah; some teachers preferred basmalah here for those using sakt elsewhere, and sakt here for those using waṣl elsewhere, without a specific transmission; al-Wāfī reports the preferred general practice does not distinguish these sūrahs" :
          "between the two sūrahs Warsh may use a breathless pause, joining, or basmalah",
        citation: { text: "shatibiyyah", lines: beforeBaraa ? [105, 107] : [100, 101, 102, 103, 104, 107] },
        otherCitations: [{ text: "durar", lines: beforeBaraa ? [42] : bright ? [36, 37, 38, 39, 40, 41, 45] : [36, 37, 38, 41, 45] }],
        waqfDependent: true, confidence: "certain", wajh: { selected, options },
        ...(selected === "basmalah" ? { boundaryWays: {
          allowed: [
            { afterSurah: "stop" as const, afterBasmalah: "stop" as const },
            { afterSurah: "stop" as const, afterBasmalah: "join" as const },
            { afterSurah: "join" as const, afterBasmalah: "join" as const },
          ],
          forbidden: [{ afterSurah: "join" as const, afterBasmalah: "stop" as const }],
        } } : {}) });
    }
  }
  // In these demonstratives an unvowelled initial alif is the deleted
  // hamzah after naql. Limit this to preceding explicit tanwīn or the
  // independently identifiable particles min/bal; another preceding moving
  // hamzah, for example, belongs to a different rule.
  for (let i = 1; i < verse.words.length; i++) {
    if (opts.stopAt === i - 1) continue;
    const word = verse.words[i]!, previous = verse.words[i - 1]!;
    const [alif, waw, lam, dagger] = word.letters;
    if (alif?.base !== ALEF || alif.vowel || waw?.base !== WAW || !waw.sukun ||
        lam?.base !== LAM || lam.vowel !== "fatha" || dagger?.base !== DAGGER_ALIF) continue;
    const preceding = previous.letters.at(-1);
    const preceding2 = previous.letters.at(-2);
    const source = preceding?.tanwin ? preceding : preceding?.base === ALEF && preceding2?.tanwin ? preceding2 : preceding;
    const prevBases = previous.letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (!source || !(source.tanwin || (["من", "بل"].includes(prevBases) && source.vowel === "damma"))) continue;
    const silent = RULE_META.silent;
    out.push({ rule: "silent", name: silent.name, range: [alif.start, alif.end],
      trigger: { letters: sounding(alif.start, alif.end), description: silent.name.english },
      derivation: "the initial hamzah of this demonstrative is dropped after its vowel is transferred to the preceding sākin or tanwīn",
      citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence: "certain" });
    out.push({ rule: "naql", name: NAQL_META.name, range: [source.start, alif.end],
      trigger: { letters: sounding(source.start, source.end), description: NAQL_META.name.english },
      derivation: "the initial hamzah's ḍammah is transferred to preceding tanwīn or the sākin of min/bal, and the hamzah is dropped",
      citation: { text: "shatibiyyah", lines: [226] }, waqfDependent: true, confidence: "certain" });
  }
  if (!opts.alignedSourceWords) out.push(...lexicalNaql(verse, opts, out));
  out.push(...pluralWawNaql(verse, opts));
  out.push(...naqlBadal(verse, opts, choices, out));
  out.push(...naqlArticleIman(verse, choices));
  restrictDirectLamBadal(verse, opts, out);
  out.push(...naqlIi(verse, opts, choices));
  out.push(...ridaNaql(verse));
  out.push(...alignedNaql(verse, opts, out));
  if (opts.alignedSourceWords) {
    // Retain the conservative legacy inference only when an aligned source
    // word is unavailable; it remains flagged and is not the general gate.
    const legacy = lexicalNaql(verse, opts, out);
    for (const a of legacy) {
      // Both annotations end at the first letter of the target word.
      const targetIndex = verse.words.findIndex(w => w.letters[0]?.end === a.range[1]);
      const sourceBefore = targetIndex === 0 ? opts.alignedPreviousWord : opts.alignedSourceWords[targetIndex - 1];
      if (targetIndex >= 0 && (!opts.alignedSourceWords[targetIndex] || !sourceBefore) &&
          !out.some(x => x.rule === a.rule && x.range[0] === a.range[0] && x.range[1] === a.range[1])) out.push({ ...a, confidence: "flagged" });
    }
  }
  out.push(...prefixedArticleNaql(verse, opts, choices, out));
  // Some KFGQPC iqlāb forms write a single vowel where a separately sourced
  // vocalized lexical form has tanwīn. The source table is built from the
  // bundled Tanzil text; KFGQPC's small mīm is never read for this decision.
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const last = word.letters.at(-1);
    const next = verse.words[i + 1]!.letters[0];
    if (!last?.vowel || last.tanwin || next?.base !== BEH || hasExplicitArticle(word)) continue;
    const vowel = last.vowel === "fatha" ? "fath" : last.vowel === "damma" ? "damm" : "kasr";
    const variant = warshTanwinVariant(word, verse.words[i + 1]!, vowel);
    if (!variant && !TANWIN_IQLAB_FORMS.has(`${tanwinSkeleton(word)}:${vowel}`)) continue;
    const sourceWord = opts.alignedSourceWords?.[i], sourceNext = opts.alignedSourceWords?.[i + 1];
    const alignedTanwin = !!sourceWord && sourceWord.letters.slice(-2).some(l => l.tanwin === vowel) && sourceNext?.letters[0]?.base === BEH;
    const meta = RULE_META.iqlab;
    const trigger = sounding(last.start, last.end);
    out.push({ rule: "iqlab", name: meta.name, range: [last.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: variant ? "this sourced Warsh word pair has tanwīn before bāʾ → iqlāb" : alignedTanwin ?
        "the aligned source word has tanwīn before bāʾ → iqlāb" : "a separately sourced vocalized lexical form has tanwīn before bāʾ → iqlāb; the inferred tanwīn requires contextual review",
      citation: { text: "shatibiyyah", lines: [290, ...(variant ?? [])] }, waqfDependent: false, confidence: variant || alignedTanwin ? "certain" : "flagged" });
  }
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const bothFinal = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !bothFinal) continue;
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(l.base)).join("");
    if (!["العلمين", "المتقين", "الصلحين"].some((name) => skeleton.endsWith(name))) continue;
    const last = word.letters.at(-1);
    const madd = word.letters.at(-2);
    const prev = word.letters.at(-3);
    if (!last || !madd || !prev || last.base !== NOON || madd.base !== YEH || !isSakin(madd) || prev.vowel !== "kasra") continue;
    const original = opts.alignedSourceWords?.[word.index];
    const originalLast = original?.letters.at(-1), originalMadd = original?.letters.at(-2), originalBefore = original?.letters.at(-3);
    const confirmed = !!original && tanwinSkeleton(original) === tanwinSkeleton(word) && originalLast?.base === NOON &&
      originalMadd?.base === YEH && isSakin(originalMadd) && originalBefore?.vowel === "kasra";
    const meta = RULE_META["madd-arid-lissukun"];
    const trigger = sounding(madd.start, madd.end);
    out.push({ rule: "madd-arid-lissukun", name: meta.name, range: [madd.start, last.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "a madd yāʾ precedes the word-final nūn made sākin by the stop",
      citation: { text: "shatibiyyah", lines: [176] }, waqfDependent: true, confidence: confirmed ? "certain" : "flagged",
      counts: aridCounts, wajh: { selected: `${aridCounts} ḥarakāt`, options: ["6 ḥarakāt", "4 ḥarakāt", "2 ḥarakāt"] },
      ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
  }
  // Conservative original-vowel candidates; hāʾ, mīm al-jamʿ and known
  // junction-vowel particles are excluded by the shared eligibility helper.
  for (const word of verse.words) {
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const bothFinal = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !bothFinal) continue;
    const addedYa = word.letters.at(-1);
    const dropAddedYa = addedYa?.base === SMALL_YEH && out.some(a => a.rule === "ya-zaidah" &&
      a.range[0] === addedYa.start && a.wajh?.selected === "hadhf");
    const last = originalStopLetter(word, dropAddedYa)!;
    const h = pronominalHaStop(word);
    const nextWord = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ?
      tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
    const unrestrictedHa = unrestrictedHaBeforeSound(word, nextWord);
    // An opening letter is recited as its name, whose last consonant is sākin.
    const vowel = openingIndexes.has(word.index) ? null :
      originalStopVowel(word, haApproach, dropAddedYa, nextWord) ?? (h && stopVowel === "sukun" ? h.vowel : null);
    // Only the stop asked for is refused. A sūrah's last word, which sakt stops
    // as well, falls back to sukūn when it has no vowel for rawm or ishmām.
    const requested = opts.stopAt === undefined || opts.stopAt === word.index;
    if (!vowel) {
      if (stopVowel !== "sukun" && requested) throw new RangeError(`stopVowel ${stopVowel} is unavailable or not established for word ${word.index}. Use stopVowel sukun for this stop`);
      continue;
    }
    const restrictHa = h?.restricted && haApproach === "restricted";
    const choices = restrictHa ? (vowel === "damma" ? ["sukun", "rawm (allow-all)", "ishmam (allow-all)"] : ["sukun", "rawm (allow-all)"]) :
      vowel === "damma" ? ["sukun", "rawm", "ishmam"] : ["sukun", "rawm"];
    const trigger = chars.slice(last.start, last.end).join("");
    const applied = choices.includes(stopVowel) || requested ? stopVowel : "sukun";
    if (!choices.includes(applied)) throw new RangeError(`stopVowel ${stopVowel} is not available on this ${vowel} ending`);
    const stopConfidence = stopVowelConfidence(word, opts.alignedSourceWords?.[word.index], nextWord, dropAddedYa, opts.alignedSourceWords?.[word.index + 1]);
    const readingEvidence = stopVowelReadingEvidence(word, dropAddedYa, nextWord) ?? (h && tanwinSkeleton(word).endsWith("هذه") ?
      { description: "the hāʾ of hādhihi is treated like the pronoun, so after kasrah rawm rests on the wider opinion alone (Abū Shāmah, p. 105)", lines: [] } : undefined);
    const repeatedEvidence = repeatedOriginalVowelEvidence(word, opts.alignedSourceWords?.[word.index]);
    const waslEvidence = alignedWaslDammaEvidence(word, nextWord, opts.alignedSourceWords?.[word.index + 1], dropAddedYa);
    const biEvidence = alignedBiGenitiveEvidence(word, opts.alignedSourceWords?.[word.index], nextWord, opts.alignedSourceWords?.[word.index + 1]);
    const name = { arabic: "أوجه الوقف", transliteration: "awjuh al-waqf", english: "stop-vowel options" };
    out.push({ rule: "waqf-vowel", name, range: [last.start, last.end],
      trigger: { letters: trigger, description: name.english },
      derivation: `the original final vowel permits the listed stop methods${readingEvidence ? `; ${readingEvidence.description}` : last.tanwin === "damm" || last.tanwin === "kasr" ? "; the written tanwīn establishes the grammatical vowel" : soundedFollowingOnset(nextWord) ? "; the following sounded onset cannot introduce a naql or junction vowel" : repeatedEvidence ? `; the independently vocalized form also occurs before a sounded onset (${repeatedEvidence}, independent text numbering)` : waslEvidence ? "; the aligned connective onset rules out naql, and the written ḍammah is not a two-sukūn kasrah" : biEvidence ? "; the independently aligned bi- form is a genitive noun before a connective onset" : ""}${unrestrictedHa && !h ? "; both hāʾ opinions permit these methods after the preceding sound" : ""}`,
      citation: { text: "shatibiyyah", lines: h || unrestrictedHa ? [367, 368, 369, 370, 372, 374, 375] :
        [...new Set([...(/^(?:و|ف)?النسي$/u.test(tanwinSkeleton(word)) ? [224] : []), 367, 368, 369, 370, 372, 373, ...(readingEvidence?.lines ?? [])])] }, waqfDependent: true, confidence: stopConfidence,
      wajh: { selected: applied, options: choices }, ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
    if (applied !== "sukun") {
      const meta = RULE_META[applied];
      out.push({ rule: applied, name: meta.name, range: [last.start, last.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: applied === "rawm" ? "at the stop, a reduced audible portion of the original vowel is selected" : "at the stop, silent lip-rounding after sukūn is selected",
        citation: { text: "shatibiyyah", lines: h ? [367, 368, 369, 370, 374, 375] : applied === "rawm" ? [367, 368, 370] : [367, 369, 370] },
        waqfDependent: true, confidence: stopConfidence, wajh: { selected: applied, options: choices },
        ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
    }
  }
  for (const word of verse.words) for (let i = 1; i + 3 < word.letters.length; i++) {
    const seen = word.letters[i - 1]!;
    const waw = word.letters[i]!;
    const hamza = word.letters[i + 1]!;
    const alif = word.letters[i + 2]!;
    const ta = word.letters[i + 3]!;
    if (seen.base !== SEEN || seen.vowel !== "fatha" || waw.base !== WAW || !waw.sukun ||
        !HAMZA_FAMILY.has(hamza.base) || hamza.vowel !== "fatha" || alif.base !== DAGGER_ALIF || ta.base !== TEH) continue;
    const linName = { arabic: "لين سوآت", transliteration: "līn sawʾāt", english: "līn in sawʾāt" };
    const trigger = chars.slice(waw.start, waw.end).join("");
    out.push({ rule: "madd-lin-mahmuz", name: linName, range: [waw.start, hamza.end],
      trigger: { letters: trigger, description: linName.english },
      derivation: (sawatLin === "qasr" ? "the wāw of sawʾāt is read without extra lengthening" : "the wāw of sawʾāt is lengthened to tawassuṭ") + "; both qaṣr without extra lengthening and tawassuṭ are transmitted, with tawassuṭ requiring badal tawassuṭ. Al-Wāfī on 182 reports that the six-count reading was rejected by verifying scholars",
      citation: { text: "shatibiyyah", lines: [182] }, waqfDependent: false, confidence: "certain",
      ...(sawatLin === "tawassut" ? { counts: 4 } : {}),
      wajh: { selected: sawatLin, options: badalCounts === 4 ? ["qasr", "tawassut"] : ["qasr"] }, tahrirat: TAHRIRAT_SOURCE });
    const badalName = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
    out.push({ rule: "madd-badal", name: badalName, range: [hamza.start, alif.end],
      trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: badalName.english },
      derivation: "the alif after hamzah in sawʾāt has badal lengths subject to the līn restriction",
      citation: { text: "shatibiyyah", lines: [171, 172, 182] }, waqfDependent: false, confidence: "certain",
      counts: badalCounts, wajh: { selected: `${badalCounts} ḥarakāt`, options: (sawatLin === "tawassut" ? availableBadal(choices).filter((v) => v === 4) : availableBadal(choices)).map((v) => `${v} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const next = verse.words[i + 1]!.letters[0];
    const meem = word.letters.at(-1);
    if (!meem || !next || meem.base !== MEEM || next.base !== MEEM || !isSakin(meem)) continue;
    if (word.letters.every((l) => l.vowel === null && l.tanwin === null && !l.shadda && !l.sukun)) continue;
    const meta = RULE_META["idgham-shafawi"];
    const trigger = chars.slice(meem.start, meem.end).join("");
    out.push({ rule: "idgham-shafawi", name: meta.name, range: [meem.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "mīm sākinah followed by mīm across the word boundary → idghām with ghunnah",
      citation: { text: "shatibiyyah", lines: [276] }, waqfDependent: false, confidence: "certain" });
  }
  // Word-final madd before written qaṭʿ hamzah. A final alif after plural
  // wāw is a rasm seat, so inspect the wāw rather than that alif.
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const index = finalMaddIndex(word);
    const madd = word.letters[index];
    const prev = word.letters[index - 1];
    const hamza = verse.words[i + 1]!.letters[0];
    const daggerSeat = madd?.base === DAGGER_ALIF && prev?.base === ALEF_MAKSURA && isSakin(prev);
    if (!madd || !prev || !hamza || !(isMaddLetter(word.letters, index) || daggerSeat || lexicalFinalAlif(word, index)) ||
        !HAMZA_FAMILY.has(hamza.base) || (!hamza.vowel && !hamza.tanwin)) continue;
    const skeleton = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
    const ana = /^(?:و|ف)?(?:انا|أنا)$/u.test(skeleton) && !word.letters.some((l) => l.base === NOON && l.shadda);
    if (ana && hamza.vowel === "kasra") continue;
    const name = { arabic: "المد الجائز المنفصل", transliteration: "madd jāʾiz munfaṣil", english: "separated lengthening" };
    const trigger = sounding(madd.start, madd.end);
    out.push({ rule: "madd-munfasil", name, range: [madd.start, hamza.end],
      trigger: { letters: trigger, description: name.english },
      derivation: "a word-final madd letter meets an initial qaṭʿ hamzah in the next word → six counts for al-Azraq",
      citation: { text: "shatibiyyah", lines: ana ? [168, 169, 170, 521] : [168, 169, 170] }, waqfDependent: false, confidence: "certain", counts: 6 });
    if (madd.base === SMALL_WAW && prev.base === MEEM && prev.vowel === "damma") {
      const silaName = { arabic: "صلة ميم الجمع", transliteration: "ṣilat mīm al-jamʿ", english: "linking the plural mīm" };
      out.push({ rule: "sila-mim-jam", name: silaName, range: [prev.start, madd.end],
        trigger: { letters: sounding(prev.start, madd.end), description: silaName.english },
        derivation: "plural mīm is linked with wāw before a following qaṭʿ hamzah",
        citation: { text: "shatibiyyah", lines: [112] }, waqfDependent: true, confidence: "certain" });
    } else if (prev.base === HEH && !demonstrativeHa(word) && ((madd.base === SMALL_WAW && prev.vowel === "damma") || (madd.base === SMALL_YEH && prev.vowel === "kasra"))) {
      const silaName = { arabic: "صلة هاء الكناية", transliteration: "ṣilat hāʾ al-kināyah", english: "linking the pronominal hāʾ" };
      out.push({ rule: "sila-ha-kinayah", name: silaName, range: [prev.start, madd.end],
        trigger: { letters: sounding(prev.start, madd.end), description: silaName.english },
        derivation: "the written pronominal hāʾ links with a small madd letter before the following hamzah",
        citation: { text: "shatibiyyah", lines: haCitations(word) }, waqfDependent: true, confidence: "certain" });
    }
  }
  // Verse-level callers can supply the following text. Keep the annotation's
  // range within this verse; the hamzah itself belongs to the next verse.
  if (opts.followingText && opts.mode !== "stop") {
    const word = verse.words.at(-1);
    const following = tokenize(opts.followingText, { profile: "kfgqpc" }).words[0];
    const index = word ? finalMaddIndex(word) : -1;
    if (word && opts.stopAt !== word.index && following) {
      const madd = word.letters[index];
      const prev = word.letters[index - 1];
      const hamza = following.letters[0];
      const daggerSeat = madd?.base === DAGGER_ALIF && prev?.base === ALEF_MAKSURA && isSakin(prev);
      const skeleton = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
      const ana = /^(?:و|ف)?(?:انا|أنا)$/u.test(skeleton) && !word.letters.some((l) => l.base === NOON && l.shadda);
      if (madd && prev && hamza && (isMaddLetter(word.letters, index) || daggerSeat || lexicalFinalAlif(word, index)) &&
          HAMZA_FAMILY.has(hamza.base) && (hamza.vowel || hamza.tanwin) &&
          !(ana && hamza.vowel === "kasra")) {
        const name = { arabic: "المد الجائز المنفصل", transliteration: "madd jāʾiz munfaṣil", english: "separated lengthening" };
        out.push({ rule: "madd-munfasil", name, range: [madd.start, madd.end],
          trigger: { letters: sounding(madd.start, madd.end), description: name.english },
          derivation: "the final madd letter meets an initial qaṭʿ hamzah in the supplied following verse → six counts in connected recitation",
          citation: { text: "shatibiyyah", lines: ana ? [168, 169, 170, 521] : [168, 169, 170] }, waqfDependent: true,
          confidence: "certain", counts: 6 });
        if (madd.base === SMALL_WAW && prev.base === MEEM && prev.vowel === "damma") {
          const silaName = { arabic: "صلة ميم الجمع", transliteration: "ṣilat mīm al-jamʿ", english: "linking the plural mīm" };
          out.push({ rule: "sila-mim-jam", name: silaName, range: [prev.start, madd.end],
            trigger: { letters: sounding(prev.start, madd.end), description: silaName.english },
            derivation: "plural mīm links with wāw before a qaṭʿ hamzah at the beginning of the supplied following verse",
            citation: { text: "shatibiyyah", lines: [112] }, waqfDependent: true, confidence: "certain" });
        } else if (prev.base === HEH && !demonstrativeHa(word) && ((madd.base === SMALL_WAW && prev.vowel === "damma") || (madd.base === SMALL_YEH && prev.vowel === "kasra"))) {
          const silaName = { arabic: "صلة هاء الكناية", transliteration: "ṣilat hāʾ al-kināyah", english: "linking the pronominal hāʾ" };
          out.push({ rule: "sila-ha-kinayah", name: silaName, range: [prev.start, madd.end],
            trigger: { letters: sounding(prev.start, madd.end), description: silaName.english },
            derivation: "the written pronominal hāʾ links with a small madd letter before the following verse's hamzah",
            citation: { text: "shatibiyyah", lines: haCitations(word) }, waqfDependent: true, confidence: "certain" });
        }
      }
    }
  }
  // Joined to the basmalah the plural mīm has no ṣilah; its written wāw stays silent.
  const lastWord = verse.words.at(-1), written = lastWord && chars.slice(lastWord.start, lastWord.end);
  if ((opts as WarshJunctionOptions).basmalahAfterSurah === "join" && lastWord && written && lastWord.letters.at(-1)?.base === MEEM) {
    const at = written.findIndex(c => c.codePointAt(0) === SMALL_WAW && lastWord.letters.every(l => l.start !== lastWord.start + written.indexOf(c)));
    if (at >= 0) out.push(droppedLink(verse, { ...lastWord.letters.at(-1)!, start: lastWord.start + at, end: lastWord.start + at + 1 }, [111, 112]));
  }
  // A small wāw or yāʾ following a pronominal hāʾ is a written ṣilah letter.
  // The hamzah-followed cases above carry munfaṣil; these are the ordinary
  // two-count cases before a known moving non-hamzah.
  for (const word of verse.words) {
    const small = word.letters.at(-1), ha = word.letters.at(-2);
    if (small?.base === SMALL_WAW && ha?.base === MEEM && ha.vowel === "damma" &&
        (opts.stopAt === word.index || word.index === verse.words.length - 1 && opts.mode === "stop")) out.push(droppedLink(verse, small, [111, 112]));
    if (!small || !ha || ha.base !== HEH ||
        !((small.base === SMALL_WAW && ha.vowel === "damma") || (small.base === SMALL_YEH && ha.vowel === "kasra"))) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    if (stopped) { out.push(droppedLink(verse, small, haCitations(word))); continue; }
    const following = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
    const first = following?.letters[0];
    if (!first || first.base === ALEF || HAMZA_FAMILY.has(first.base)) continue;
    const silaName = { arabic: "صلة هاء الكناية", transliteration: "ṣilat hāʾ al-kināyah", english: "linking the pronominal hāʾ" };
    if(!demonstrativeHa(word))out.push({ rule: "sila-ha-kinayah", name: silaName, range: [ha.start, small.end],
      trigger: { letters: sounding(ha.start, small.end), description: silaName.english },
      derivation: "the written pronominal hāʾ is linked with a small madd letter before a following non-hamzah consonant",
      citation: { text: "shatibiyyah", lines: haCitations(word) }, waqfDependent: true, confidence: "certain" });
    const meta = RULE_META["madd-tabii"];
    out.push({ rule: "madd-tabii", name: meta.name, range: [small.start, small.end],
      trigger: { letters: sounding(small.start, small.end), description: meta.name.english },
      derivation: demonstrativeHa(word) ? "the written long vowel of the feminine demonstrative has two counts before the following consonant" : "ordinary ṣilat hāʾ has two counts when no hamzah follows",
      citation: { text: "shatibiyyah", lines: demonstrativeHa(word)?[168]:haCitations(word,true) }, waqfDependent: true, confidence: "certain", counts: 2 });
  }
  for (const word of verse.words) {
    const letters = word.letters;
    const bases = letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (bases === "ءالٰن" && letters[0]?.vowel === "fatha" && letters[2]?.vowel === "fatha") {
      const alif = letters[1]!, lam = letters[2]!, longAlif = letters[3]!;
      const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
      const badalLength = alanBadal === "qasr-only" ? 2 : choices.badal;
      const original = opts.alignedSourceWords?.[word.index]?.letters;
      const confirmed = !!original && original.length === letters.length + 1 && !!original[0] &&
        HAMZA_FAMILY.has(original[0].base) && original[0].vowel === "fatha" && original[1]?.base === ALEF &&
        original[2]?.base === LAM && isSakin(original[2]) && !!original[3] && HAMZA_FAMILY.has(original[3].base) &&
        original[3].vowel === "fatha" && letters.slice(3).every((l,i)=>l.base===original[i+4]?.base);
      out.push({ rule: "naql", name: NAQL_META.name, range: [lam.start, longAlif.end],
        trigger: { letters: sounding(lam.start, lam.end), description: NAQL_META.name.english },
        derivation: "the original hamzah's vowel is transferred to the article lām in interrogative āl-āna",
        citation: { text: "shatibiyyah", lines: [192, 193, 226] }, waqfDependent: false, confidence: "certain" });
      const name = { arabic: "آلآن", transliteration: "āl-āna", english: "interrogative āl-āna" };
      const selected = interrogativeWasl === "tashil" ? "tashil" : `ibdal-${alanLength}`;
      out.push({ rule: "hamzatayn-kalima", name, range: [alif.start, alif.end],
        trigger: { letters: sounding(alif.start, alif.end), description: name.english },
        derivation: "al-Budūr gives these connected pairs: ibdāl-2 with 2, ibdāl-6 with 2, 4 or 6, and tashīl with 2, 4 or 6 on the later vowel. At a stop, each of those three treatments combines with 2, 4 or 6. In isolation Ghayth also reports ibdāl-4 with 2 or 4 in a different badal analysis",
        citation: { text: "shatibiyyah", lines: [174, 192, 193] }, waqfDependent: true, confidence: confirmed ? "certain" : "flagged",
        ...(interrogativeWasl === "ibdal" ? { counts: alanLength } : {}),
        wajh: { selected, options: [selected] } });
      const badalName = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      if (!stopped) out.push({ rule: "madd-badal", name: badalName, range: [lam.start, longAlif.end],
        trigger: { letters: sounding(longAlif.start, longAlif.end), description: badalName.english },
        derivation: "the second alif has two counts with short ibdāl of the connecting hamzah; with long ibdāl or tashīl it permits two, four or six counts",
        citation: { text: "shatibiyyah", lines: [174, 193, 226] }, waqfDependent: true, confidence: confirmed ? "certain" : "flagged", counts: badalLength,
        wajh: { selected: `${alanBadal}: ${badalLength} ḥarakāt`, options: [`${alanBadal}: ${badalLength} ḥarakāt`] },
        tahrirat: TAHRIRAT_SOURCE });
      continue;
    }
    const dhakarayn = bases === "اٰلذكرين";
    const allah = bases === "اٰلله" || bases === "ءالله";
    if (!dhakarayn && !allah) continue;
    const alif = letters[1]!;
    if (![ALEF, DAGGER_ALIF].includes(alif.base)) continue;
    const original = opts.alignedSourceWords?.[word.index]?.letters;
    const confirmed = !!original && original.length === letters.length && !!original[0] &&
      HAMZA_FAMILY.has(original[0].base) && original[0].vowel === "fatha" && original[1]?.base === ALEF &&
      original[2]?.base === LAM && letters.slice(2).every((l,i)=>l.base===original[i+2]?.base);
    const name = { arabic: "همزة الاستفهام مع الوصل", transliteration: "hamzat al-istifhām maʿ al-waṣl", english: "interrogative and connecting hamzahs" };
    out.push({ rule: "hamzatayn-kalima", name, range: [alif.start, alif.end],
      trigger: { letters: sounding(alif.start, alif.end), description: name.english },
      derivation: interrogativeWasl === "ibdal" ? "the connecting hamzah after the interrogative hamzah becomes alif with six counts before the article's sākin lām" :
        "the connecting hamzah after the interrogative hamzah is softened between hamzah and alif, without inserted alif",
      citation: { text: "shatibiyyah", lines: [192, 193, 194] }, waqfDependent: false, confidence: confirmed ? "certain" : "flagged",
      ...(interrogativeWasl === "ibdal" ? { counts: 6 } : {}), wajh: { selected: interrogativeWasl, options: ["ibdal", "tashil"] } });
    if (interrogativeWasl === "ibdal" && letters[2]) emitIbdalLazim(alif, letters[3]?.shadda ? letters[3] : letters[2]);
  }
  for (const word of verse.words) {
    const bases = word.letters.filter((l) => l.base !== SMALL_WAW && l.base !== SMALL_YEH).map((l) => String.fromCodePoint(l.base)).join("");
    if (bases !== "هانتم" || word.letters[0]?.base !== HEH || word.letters[0]?.vowel !== "fatha") continue;
    const alif = word.letters[1]!;
    if (alif.base !== ALEF) continue;
    const original = opts.alignedSourceWords?.[word.index]?.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
    const target = word.letters.filter(l => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
    const confirmed = !!original && original.length === target.length && original[0]?.base === HEH &&
      original[0]?.vowel === "fatha" && !!original[1] && HAMZA_FAMILY.has(original[1].base) && original[1].vowel === "fatha" &&
      original[2]?.base === NOON && isSakin(original[2]) && target.every((l,i) => i === 1 || l.base === original[i]?.base);
    const name = { arabic: "همز هأنتم", transliteration: "hamz ha-antum", english: "hamzah in ha-antum" };
    out.push({ rule: "hamzatayn-kalima", name, range: [alif.start, alif.end],
      trigger: { letters: sounding(alif.start, alif.end), description: name.english },
      derivation: haantum === "ibdal" ? "the original interrogative hamzah is replaced by hāʾ and the following hamzah by alif before sākin nūn, with six counts" :
        "the original interrogative hamzah is replaced by hāʾ and the following hamzah is softened between hamzah and alif",
      citation: { text: "shatibiyyah", lines: [559, 560] }, waqfDependent: false, confidence: confirmed ? "certain" : "flagged",
      ...(haantum === "ibdal" ? { counts: 6 } : {}), wajh: { selected: haantum, options: ["ibdal", "tashil"] } });
    if (haantum === "ibdal" && word.letters[2]) emitIbdalLazim(alif, word.letters[2]!);
  }
  for (const word of verse.words) {
    const bases = word.letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (!/^(?:و|ف)?(?:أ|ا)ف?رٰيت/u.test(bases)) continue;
    const raIndex = word.letters.findIndex((l) => l.base === REH);
    const ra = word.letters[raIndex];
    const alif = word.letters[raIndex + 1];
    const ya = word.letters[raIndex + 2];
    const ta = word.letters[raIndex + 3];
    if (!ra || ra.vowel !== "fatha" || alif?.base !== DAGGER_ALIF || ya?.base !== YEH || !ya.sukun || ta?.base !== TEH) continue;
    const source = opts.alignedSourceWords?.[word.index]?.letters.filter(l => ![SMALL_WAW, SMALL_YEH].includes(l.base));
    const target = word.letters.filter(l => ![SMALL_WAW, SMALL_YEH].includes(l.base));
    const targetRa = target.findIndex(l => l.base === REH);
    const confirmed = !!source && source.length === target.length && targetRa >= 0 &&
      source.slice(0,targetRa).some(l => HAMZA_FAMILY.has(l.base) && l.vowel === "fatha") &&
      source[targetRa]?.base === REH && !!source[targetRa+1] && HAMZA_FAMILY.has(source[targetRa+1]!.base) &&
      source[targetRa+1]?.vowel === "fatha" && source[targetRa+2]?.base === YEH && isSakin(source[targetRa+2]!) &&
      source[targetRa+3]?.base === TEH && target.every((l,i) => i === targetRa+1 || l.base === source[i]?.base ||
        l.base === ALEF && !!source[i] && HAMZA_FAMILY.has(source[i]!.base));
    const stopSensitive = raIndex + 3 === word.letters.length - 1;
    const stopped = stopSensitive && (opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop"));
    const both = stopSensitive && word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    const emitAraayta = (selected: "ibdal" | "tashil" | "ibdal-dani", context?: "wasl" | "waqf") => {
      const name = { arabic: "همز أرأيت", transliteration: "hamz araʾayta", english: "hamzah in araʾayta" };
      out.push({ rule: "hamzatayn-kalima", name, range: [alif.start, alif.end],
        trigger: { letters: sounding(alif.start, alif.end), description: name.english },
        derivation: selected !== "tashil" ? "the medial hamzah of interrogative araʾayta is replaced by alif before sākin yāʾ, with six counts" :
          "the medial hamzah of interrogative araʾayta is softened between hamzah and alif" + (context === "waqf" || stopped ? "; al-Dānī also transmits ibdāl at this stop with tawassuṭ of yāʾ" : ""),
        citation: { text: "shatibiyyah", lines: [183, 184, 638] }, waqfDependent: stopSensitive,
        confidence: confirmed ? "certain" : "flagged", ...(selected !== "tashil" ? { counts: 6 } : {}),
        wajh: { selected, options: context === "waqf" || stopped ? ["tashil", "ibdal-dani"] : ["ibdal", "tashil"] },
        ...(context ? { appliesIn: context } : {}) });
      if (selected === "ibdal") emitIbdalLazim(alif, ya, context);
      if (selected === "ibdal-dani") {
        const linName = { arabic: "لين أرأيت وقفًا", transliteration: "līn araʾayta waqfan", english: "līn in araʾayta at a stop" };
        out.push({ rule: "madd-lin", name: linName, range: [ya.start, ta.end],
          trigger: { letters: sounding(ya.start, ya.end), description: linName.english },
          derivation: "al-Dānī's ibdāl at this stop requires tawassuṭ of the yāʾ",
          citation: { text: "shatibiyyah", lines: [183, 184, 638] }, waqfDependent: true,
          confidence: confirmed ? "certain" : "flagged", counts: 4, wajh: { selected: "4 ḥarakāt", options: ["4 ḥarakāt"] },
          ...(context ? { appliesIn: context } : {}) });
      }
    };
    if (both) { emitAraayta(araayta, "wasl"); emitAraayta(araaytaStop, "waqf"); }
    else emitAraayta(stopped ? araaytaStop : araayta);
  }
  for (const word of verse.words) {
    const bases = word.letters.filter((l) => l.base !== SMALL_WAW && l.base !== SMALL_YEH)
      .map((l) => String.fromCodePoint(l.base)).join("");
    const source=opts.alignedSourceWords?.[word.index]?.letters;
    const alignedPair=word.letters[0]?.base===HAMZA && word.letters[0]?.vowel==="fatha" && word.letters[1]?.base===ALEF &&
      !!word.letters[2]?.shadda && !!source && HAMZA_FAMILY.has(source[0]?.base??-1) && source[0]?.vowel==="fatha" &&
      HAMZA_FAMILY.has(source[1]?.base??-1) && source[1]?.vowel==="fatha" && !!source[2]?.shadda && source[2]?.base===word.letters[2]?.base;
    // The aligned lexical spelling independently supplies the two open
    // hamzahs and the following original sākin. Its hint fields are stripped.
    const sourcePairConfirmed=word.letters[0]?.base===HAMZA&&word.letters[0]?.vowel==="fatha"&&word.letters[1]?.base===ALEF&&
      !!source&&HAMZA_FAMILY.has(source[0]?.base??-1)&&source[0]?.vowel==="fatha"&&
      HAMZA_FAMILY.has(source[1]?.base??-1)&&source[1]?.vowel==="fatha"&&!!source[2]&&
      source[2].base===word.letters[2]?.base&&(source[2].shadda||isSakin(source[2]));
    const ordinary = alignedPair || /^ءا(?:نذرتهم|نتم|نت|سلمتم|قررتم|رباب|سجد|شكر|عجمي)$/u.test(bases) && word.letters[0]?.vowel === "fatha";
    const afterNaql = ["اٰنتم", "اٰشفقتم"].includes(bases);
    if (!ordinary && !afterNaql) continue;
    const startsAfterStop = (word.index === 0 && !!opts.startFresh) || (word.index > 0 && opts.stopAt === word.index - 1);
    const naqlPairConfirmed = afterNaql && !!source && !!source[0] && HAMZA_FAMILY.has(source[0].base) &&
      source[0].vowel === "fatha" && !!source[1] && HAMZA_FAMILY.has(source[1].base) && source[1].vowel === "fatha" &&
      !!source[2] && source[2].base === word.letters[2]?.base && isSakin(source[2]) &&
      (startsAfterStop || out.some(a => a.rule === "naql" && a.range[1] === word.letters[0]?.end && a.confidence === "certain"));
    // Ghayth al-Nafʿ on Fuṣṣilat explicitly transmits both treatments of
    // aʿjamiyyun, with six counts before the sākin ʿayn on ibdāl.
    const ajami=bases==="ءاعجمي";
    const ajamiAyn = word.letters[2];
    const ajamiConfirmed = ajami && opts.verseRef?.surah === 41 && opts.verseRef.ayah === 43 &&
      !!ajamiAyn && ajamiAyn.base === AIN && isSakin(ajamiAyn);
    const alif = word.letters[1]!;
    const trigger = chars.slice(alif.start, alif.end).join("");
    const stopSensitive = bases === "ءانت";
    const stopped = stopSensitive && (opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop"));
    const both = stopSensitive && word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    const emitHamzatayn = (selected: "ibdal" | "tashil", context?: "wasl" | "waqf") => { out.push({ rule: "hamzatayn-kalima",
      name: { arabic: "الهمزتان من كلمة", transliteration: "hamzatān min kalimah", english: "two hamzahs in one word" },
      range: [alif.start, alif.end], trigger: { letters: trigger, description: "second open hamzah" },
      derivation: (selected === "ibdal" ? "the second open hamzah is replaced by alif before a fixed sākin; the alif is prolonged six counts" : "the second open hamzah is softened between hamzah and alif, without idkhāl") + (ajami ? "; Ghayth al-Nafʿ on Fuṣṣilat explicitly gives Warsh both treatments" : ""),
      citation: { text: "shatibiyyah", lines: ajami ? [183, 184, 185] : naqlPairConfirmed ? [183, 184, 226] : [183, 184] }, waqfDependent: stopSensitive, confidence: sourcePairConfirmed || naqlPairConfirmed || ajamiConfirmed ? "certain" : "flagged",
      ...(selected === "ibdal" ? { counts: 6 } : {}),
      wajh: { selected, options: context === "waqf" || stopped ? ["tashil"] : ["ibdal", "tashil"] },
      ...(context ? { appliesIn: context } : {}) });
      if (selected === "ibdal" && word.letters[2]) emitIbdalLazim(alif, word.letters[2]!, context, ajami && !sourcePairConfirmed && !ajamiConfirmed);
      const treatmentRule = selected === "ibdal" ? "ibdal-hamzah" : "tashil-hamzah";
      const treatmentName = selected === "ibdal" ? { arabic: "إبدال الهمزة", transliteration: "ibdāl al-hamzah", english: "hamzah substitution" } :
        { arabic: "تسهيل الهمزة", transliteration: "tashīl al-hamzah", english: "hamzah softening" };
      out.push({ rule: treatmentRule, name: treatmentName, range: [alif.start, alif.end],
        trigger: { letters: trigger, description: treatmentName.english },
        derivation: selected === "ibdal" ? "the second open hamzah is replaced by alif" : "the second open hamzah is softened between hamzah and alif",
        citation: { text: "shatibiyyah", lines: ajami ? [183, 184, 185] : [183, 184] }, waqfDependent: stopSensitive, confidence: ajami && !sourcePairConfirmed && !ajamiConfirmed ? "flagged" : "certain",
        wajh: { selected, options: context === "waqf" || stopped ? ["tashil"] : ["ibdal", "tashil"] },
        ...(context ? { appliesIn: context } : {}) });
    };
    if (both) { emitHamzatayn(doubleHamzaFath, "wasl"); emitHamzatayn("tashil", "waqf"); }
    else emitHamzatayn(stopped ? "tashil" : doubleHamzaFath);
  }
  // Explicit forms of the ʾ-m-n family in which its sākin first radical is
  // written wāw after ḍammah. Other ibdāl families are not inferred here.
  for (const word of verse.words) for (let i = 1; i + 2 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const waw = word.letters[i]!;
    const meem = word.letters[i + 1]!;
    const noon = word.letters[i + 2]!;
    if (![YEH, TEH, NOON, MEEM].includes(prev.base) || prev.vowel !== "damma" ||
        waw.base !== WAW || !isSakin(waw) || meem.base !== MEEM || meem.vowel !== "kasra" || noon.base !== NOON) continue;
    // The source-aligned first-radical pass can already account for this
    // same written wāw. Keep its independently supported annotation once.
    if (out.some(a => a.rule === "ibdal-hamzah" && a.range[0] === waw.start && a.range[1] === waw.end)) continue;
    const trigger = chars.slice(waw.start, waw.end).join("");
    out.push({ rule: "ibdal-hamzah",
      name: { arabic: "إبدال الهمز المفرد", transliteration: "ibdāl al-hamz al-mufrad", english: "substitution of a single hamzah" },
      range: [waw.start, waw.end], trigger: { letters: trigger, description: "substitution of a single hamzah" },
      derivation: "in this ʾ-m-n form, the originally sākin first-radical hamzah is replaced by wāw after ḍammah",
      citation: { text: "shatibiyyah", lines: [214] }, waqfDependent: false, confidence: "certain" });
  }
  out.push(...dammaIbdal(verse, out));
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const following = verse.words[i + 1]!;
    const skeleton = (letters: typeof word.letters) => letters.map((l) => String.fromCodePoint(l.base)).join("");
    if (skeleton(word.letters) !== "اركب" || skeleton(following.letters) !== "معنا") continue;
    const ba = word.letters.at(-1)!;
    const meem = following.letters[0]!;
    const trigger = chars.slice(ba.start, ba.end).join("");
    out.push({ rule: "izhar-mutajanisayn",
      name: { arabic: "إظهار الباء عند الميم", transliteration: "iẓhār al-bāʾ ʿinda al-mīm", english: "clear bāʾ before mīm" },
      range: [ba.start, meem.end], trigger: { letters: trigger, description: "clear bāʾ before mīm" },
      derivation: "Warsh reads the bāʾ of irkab maʿanā clearly before mīm in connected recitation",
      citation: { text: "shatibiyyah", lines: [284] }, waqfDependent: true, confidence: "certain" });
  }
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const lam = word.letters[i]!;
    const next = word.letters[i + 1]!;
    const tanwinOpen = !lam.vowel && !lam.tanwin && next.base === ALEF && next.tanwin === "fath";
    if (lam.base !== LAM || !(lam.vowel === "fatha" || tanwinOpen) || ![SAD, TAH, ZAH].includes(prev.base) ||
        !(prev.vowel === "fatha" || prev.sukun) || next.base === ALEF_MAKSURA || next.base === YEH) continue;
    const trigger = chars.slice(lam.start, lam.end).join("");
    out.push({ rule: "lam-taghliz", name: LAM_TAGHLIZ_META.name, range: [lam.start, lam.end],
      trigger: { letters: trigger, description: LAM_TAGHLIZ_META.name.english },
      derivation: "open lām directly after ṣād, ṭāʾ or ẓāʾ that is open or explicitly sākin → heavy lām",
      citation: LAM_TAGHLIZ_META.citation, waqfDependent: false, confidence: "certain" });
  }
  for (const word of verse.words) for (let i = 0; i + 2 < word.letters.length; i++) {
    const alif = word.letters[i]!;
    const lam = word.letters[i + 1]!;
    const next = word.letters[i + 2]!;
    if (alif.base !== ALEF || lam.base !== LAM || !lam.vowel || ![ALEF, DAGGER_ALIF].includes(next.base) ||
        !word.letters.slice(0, i).every((l) => [WAW, FEH, BEH, KAF, LAM].includes(l.base))) continue;
    const skeleton = word.letters.slice(i).filter((l) => l.base !== DAGGER_ALIF)
      .map((l) => String.fromCodePoint(l.base)).join("");
    if (ARTICLE_NAQL_EXCEPTIONS.has(skeleton) || (next.base === DAGGER_ALIF && skeleton !== "الن")) continue;
    const trigger = chars.slice(lam.start, lam.end).join("");
    const fresh = i === 0 && ((word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1);
    const start = opts.riwayah?.startOnNaqlArticle ?? "hamzat-wasl";
    // In al-ism the second written alif is the noun's connecting hamzah,
    // not a transferred qaṭʿ hamzah. The lām moves to break the cluster.
    const source = opts.alignedSourceWords?.[word.index]?.letters;
    const sourceArticle = source?.findIndex(l=>l.base===HAMZAT_WASL) ?? -1;
    const sourceLam=sourceArticle>=0?source?.[sourceArticle+1]:undefined;
    const sourceHamza=sourceArticle>=0?source?.[sourceArticle+2]:undefined;
    // Al-Wāfī on 230–233 explicitly names al-ākhirah as an article-naql
    // word, including both fresh-start options. Its exact vocalized form is
    // unambiguous even where the external word alignment is unavailable.
    const namedAkhirah=skeleton==="الاخرة"&&lam.vowel==="fatha"&&word.letters[i+3]?.vowel==="kasra";
    // Al-Wāfī f204 on 742 identifies the noun and its preceding verb in
    // nufaṣṣilu al-āyāt; this also resolves a missing source alignment.
    const previous=verse.words[word.index-1];
    const namedAyat=!source&&skeleton==="الايت"&&lam.vowel==="fatha"&&!!previous&&tanwinSkeleton(previous)==="نفصل";
    const sourceNaql=namedAkhirah || namedAyat || !!sourceLam&&sourceLam.base===LAM&&isSakin(sourceLam)&&!!sourceHamza&&
      HAMZA_FAMILY.has(sourceHamza.base)&&!!sourceHamza.vowel&&sourceHamza.vowel===lam.vowel;
    // The spelling with a moving lām and sākin sīn has no other reading.
    const ism = skeleton==="الاسم" && lam.vowel==="kasra" && !next.vowel && !!word.letters[i+3]?.sukun || sourceArticle>=0 && source?.[sourceArticle+1]?.base===LAM && source[sourceArticle+2]?.base===HAMZAT_WASL &&
      source[sourceArticle+3]?.base===SEEN && source[sourceArticle+4]?.base===MEEM;
    if(ism){
      const wasl=RULE_META["hamzat-wasl"];
      for(const letter of [alif,next]) if(!out.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===letter.start)) out.push({
        rule:"hamzat-wasl",name:wasl.name,range:[letter.start,letter.end],
        trigger:{letters:chars.slice(letter.start,letter.end).join(""),description:wasl.name.english},
        derivation:letter===alif && fresh ? start === "lam" ? "begin on the moving article lām and omit its connecting hamzah; al-Budūr on 49:11 records both starts" :
          "at a fresh start pronounce the article's connecting hamzah with fatḥah; al-Budūr on 49:11 records both starts" :
          letter===next ? "the noun ism has a connecting hamzah, omitted after the article lām" : "the article's connecting hamzah is omitted in connected recitation",
        citation:{text:"shatibiyyah",lines:[174]},otherCitations:[{text:"jazariyyah",lines:[100,101,102]}],waqfDependent:true,confidence:"certain",
        ...(letter===alif && fresh ? { wajh: { selected: start, options: ["hamzat-wasl", "lam"] } } : {}) });
      continue;
    }
    if (!out.some(a => a.rule === "hamzat-wasl" && a.range[0] === alif.start && a.range[1] === alif.end)) {
      const wasl = RULE_META["hamzat-wasl"];
      out.push({ rule: "hamzat-wasl", name: wasl.name, range: [alif.start, alif.end],
        trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: wasl.name.english },
        derivation: fresh ? start === "lam" ? "starting directly on the moving lām omits the connecting alif" : "starting on the connecting alif of the article: pronounce it with fatḥah" :
          "the connecting alif of this naql article is omitted in connected recitation",
        citation: { text: "shatibiyyah", lines: [226, 233, ...(namedAyat ? [742] : [])] }, waqfDependent: true, confidence: sourceNaql ? "certain" : "flagged" });
    }
    out.push({ rule: "naql", name: NAQL_META.name, range: [lam.start, next.end],
      trigger: { letters: trigger, description: NAQL_META.name.english },
      derivation: fresh ? "the article has naql; at a fresh start the reader may retain hamzat al-waṣl or begin on the moving lām" :
        "in this article shape, the hamzah's vowel transfers to the preceding lām and the hamzah is dropped",
      citation: fresh || namedAkhirah || namedAyat ? { text: "shatibiyyah", lines: [226, 233, ...(namedAyat ? [742] : [])] } : NAQL_META.citation, waqfDependent: fresh, confidence: sourceNaql ? "certain" : "flagged",
      ...(fresh ? { wajh: { selected: start, options: ["hamzat-wasl", "lam"] } } : {}) });
  }
  const first = verse.words[0];
  const second = verse.words[1];
  if (first && second && opts.stopAt !== 0 && second.letters[0]?.base === WAW) {
    const firstBases = first.letters.map((l) => l.base);
    const nextBases = second.letters.map((l) => l.base);
    const yasin = firstBases.length === 2 && firstBases[0] === YEH && firstBases[1] === SEEN &&
      nextBases.slice(0, 4).join(",") === [WAW, ALEF, LAM, QAF].join(",") && nextBases[4] === REH;
    const qalam = firstBases.length === 1 && firstBases[0] === NOON &&
      nextBases.slice(0, 6).join(",") === [WAW, ALEF, LAM, QAF, LAM, MEEM].join(",");
    if (yasin || qalam) {
      const selected = qalam ? noonQalam : "idgham";
      const rule = selected === "idgham" ? "idgham-bighunnah" : "izhar-mutlaq";
      const meta = RULE_META[rule];
      const source = first.letters.at(-1)!;
      const next = second.letters[0]!;
      const trigger = chars.slice(source.start, source.end).join("");
      out.push({ rule, name: meta.name, range: [source.start, next.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: selected === "idgham" ? "the nūn of the opening letter name is merged into the following wāw" : "the nūn of the opening letter name is pronounced clearly before wāw",
        citation: { text: "shatibiyyah", lines: [281] }, waqfDependent: false,
        confidence: !qalam || opts.verseRef?.surah === 68 && opts.verseRef.ayah === 1 ? "certain" : "flagged",
        ...(qalam ? { wajh: { selected, options: ["idgham", "izhar"] } } : {}) });
    }
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt === i) continue;
    const word = verse.words[i]!;
    const following = verse.words[i + 1]!;
    const last = word.letters.at(-1);
    const beforeLast = word.letters.at(-2);
    // Tanwīn fatḥ may precede an orthographic alif seat or be written on it.
    const source = last?.tanwin ? last : last?.base === ALEF && beforeLast?.tanwin ? beforeLast : last;
    const next = following.letters[0];
    if (!source || !next || !(source.tanwin || (source.base === NOON && isSakin(source)))) continue;
    // Unvocalized fawātiḥ have their own treatment. A word whose initial
    // hamzah has changed across a word boundary can also be written wholly
    // without vowels; its final nūn still follows the ordinary partition.
    const changedInitial = !!word.letters[0] && out.some(a => a.rule === "hamzatayn-kalimatayn" && a.range[1] === word.letters[0]!.end);
    const original = opts.alignedSourceWords?.[word.index]?.letters;
    const sourcedInitial = word.letters[0]?.base === ALEF && !!original?.[0] && HAMZA_FAMILY.has(original[0].base) &&
      !!original[0].vowel && original[1]?.base === word.letters[1]?.base;
    const unvocalized = word.letters.every((l) => l.vowel === null && l.tanwin === null && !l.shadda && !l.sukun);
    if (unvocalized && !changedInitial && !sourcedInitial) continue;
    let rule: RuleId;
    let line: number;
    if (THROAT_LETTERS.has(next.base) || HAMZA_FAMILY.has(next.base)) { rule = "izhar-halqi"; line = 289; }
    else if (YANMU.has(next.base)) { rule = "idgham-bighunnah"; line = 287; }
    else if (LAM_REH.has(next.base)) { rule = "idgham-bila-ghunnah"; line = 286; }
    else if (next.base === BEH) { rule = "iqlab"; line = 290; }
    else if (IKHFA_LETTERS.has(next.base)) { rule = "ikhfa-haqiqi"; line = 290; }
    else continue; // e.g. an alif requiring a separate waṣl/hamzah analysis
    const meta = RULE_META[rule];
    const trigger = chars.slice(source.start, source.end).join("");
    const nextChar = String.fromCodePoint(next.base);
    out.push({
      rule, name: meta.name, range: [source.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: meta.derivation.replace("{t}", trigger).replace("{n}", nextChar),
      citation: { text: "shatibiyyah", lines: [line] },
      waqfDependent: unvocalized && (changedInitial || sourcedInitial), confidence: "certain",
    });
  }
  // Internal nūn sākinah: yāʾ/wāw in the same word are the iẓhār exception;
  // the other following letters follow the common nūn partition.
  for (const word of verse.words) for (let i = 0; i + 1 < word.letters.length; i++) {
    const noon = word.letters[i]!;
    const next = word.letters[i + 1]!;
    if (noon.base !== NOON || !isSakin(noon)) continue;
    // A bare yāʾ seat under a dagger alif spells a long vowel, so this nūn
    // carries the (inclined) vowel before it: aghnāhum, ināhu. Contrast
    // bunyān, whose yāʾ has its own vowel.
    if (next.base === YEH && isSakin(next) && word.letters[i + 2]?.base === DAGGER_ALIF) continue;
    let rule: HafsRuleId;
    let line: number;
    if (next.base === YEH || next.base === WAW) { rule = "izhar-mutlaq"; line = 288; }
    else if (THROAT_LETTERS.has(next.base) || HAMZA_FAMILY.has(next.base)) { rule = "izhar-halqi"; line = 289; }
    else if (YANMU.has(next.base)) { rule = "idgham-bighunnah"; line = 287; }
    else if (LAM_REH.has(next.base)) { rule = "idgham-bila-ghunnah"; line = 286; }
    else if (next.base === BEH) { rule = "iqlab"; line = 290; }
    else if (IKHFA_LETTERS.has(next.base)) { rule = "ikhfa-haqiqi"; line = 290; }
    else continue;
    const meta = RULE_META[rule];
    const trigger = chars.slice(noon.start, noon.end).join("");
    out.push({
      rule, name: meta.name, range: [noon.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: rule === "idgham-bighunnah" ? `nūn sākinah followed by ${String.fromCodePoint(next.base)} in the same word → idghām with ghunnah` :
        meta.derivation.replace("{t}", trigger).replace("{n}", String.fromCodePoint(next.base)),
      citation: { text: "shatibiyyah", lines: [line] }, waqfDependent: false, confidence: "certain",
    });
  }
  // A doubled mīm or nūn contains a sākin consonant with ghunnah. A shaddah
  // already accounted for as the target of cross-word idghām is not emitted
  // twice, and a word-initial assimilation is released at a fresh start.
  for (const word of verse.words) for (let i = 0; i < word.letters.length; i++) {
    if (openingIndexes.has(word.index)) continue;
    const letter = word.letters[i]!;
    if ((letter.base !== NOON && letter.base !== MEEM) || !letter.shadda) continue;
    if (i === 0 && ((word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1)) continue;
    if (out.some((a) => (a.rule === "idgham-bighunnah" || a.rule === "idgham-shafawi") &&
      a.range[0] < letter.start && a.range[1] === letter.end)) continue;
    const meta = RULE_META["ghunnah-mushaddadah"];
    const trigger = sounding(letter.start, letter.end);
    out.push({ rule: "ghunnah-mushaddadah", name: meta.name, range: [letter.start, letter.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "a doubled nūn or mīm contains a sākin consonant pronounced with ghunnah",
      citation: { text: "shatibiyyah", lines: [1151] }, waqfDependent: false, confidence: "certain" });
  }
  // A written madd letter before a vocalized hamzah. The vocative yāʾ and
  // deictic hāʾ are separate particles even when the rasm joins the words.
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const madd = word.letters[i]!;
    const hamza = word.letters[i + 1]!;
    const afterHamza = word.letters[i + 2];
    const daggerSeat = madd.base === DAGGER_ALIF && prev.base === ALEF_MAKSURA && isSakin(prev);
    const following = verse.words[word.index + 1]?.letters[0];
    const inferredTanwinSeat = afterHamza?.base === ALEF && afterHamza.vowel === "fatha" &&
      following?.base === BEH && TANWIN_IQLAB_FORMS.has(`${tanwinSkeleton(word)}:fath`);
    const original = opts.alignedSourceWords?.[word.index];
    const confirmedTanwin = inferredTanwinSeat && !!original && tanwinSkeleton(original) === tanwinSkeleton(word) &&
      original.letters[i+1]?.tanwin === "fath" && HAMZA_FAMILY.has(original.letters[i+1]!.base);
    const tanwinSeat = afterHamza?.base === ALEF && (afterHamza.tanwin === "fath" || inferredTanwinSeat);
    if (!(isMaddLetter(word.letters, i) || daggerSeat) ||
        !HAMZA_FAMILY.has(hamza.base) || (!hamza.vowel && !hamza.tanwin && !tanwinSeat)) continue;
    const particle = madd.base === DAGGER_ALIF && (prev.base === YEH || prev.base === HEH) &&
      (i === 1 || (i === 2 && word.letters[0]!.vowel === "fatha" && [WAW, FEH, ALEF_HAMZA_ABOVE].includes(word.letters[0]!.base)));
    const name = particle ?
      { arabic: "المد الجائز المنفصل", transliteration: "madd jāʾiz munfaṣil", english: "separated lengthening" } :
      { arabic: "المد الواجب المتصل", transliteration: "madd wājib muttaṣil", english: "obligatory connected lengthening" };
    const trigger = chars.slice(madd.start, madd.end).join("");
    out.push({
      rule: particle ? "madd-munfasil" : "madd-muttasil", name, range: [madd.start, hamza.end],
      trigger: { letters: trigger, description: name.english },
      derivation: particle ? "a joined vocative or deictic particle meets hamzah in the following word → separated madd, six counts" :
        "a madd letter followed by a vocalized hamzah in the same word → connected madd, six counts for al-Azraq",
      citation: { text: "shatibiyyah", lines: particle ? [168, 169, 170] : [168, 170] },
      waqfDependent: false, confidence: inferredTanwinSeat && !confirmedTanwin ? "flagged" : "certain", counts: 6,
    });
  }
  // Alif before a doubled consonant in a word. Exclude connective alif after
  // a short prefix (فَاتَّقُوا) and the hamzah seat after article naql.
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const alif = word.letters[i]!;
    const next = word.letters[i + 1]!;
    if (prev.vowel !== "fatha" || (alif.base !== ALEF && alif.base !== DAGGER_ALIF) || !isSakin(alif) || !next.shadda) continue;
    const prefixedWasl = i <= 2 && [WAW, FEH, LAM].includes(prev.base) &&
      word.letters.slice(0, i).every((l) => [WAW, FEH, LAM, ALEF, ALEF_HAMZA_ABOVE].includes(l.base));
    const articleSeat = prev.base === LAM && i >= 2 && word.letters[i - 2]!.base === ALEF;
    if (prefixedWasl || articleSeat) continue;
    // The same alif may already belong to a selectable two-hamzah reading.
    // Tashīl has no replacement alif, and ibdāl's lāzim was emitted above.
    if (out.some(a=>a.rule==="hamzatayn-kalima"&&a.range[0]===alif.start) ||
        out.some(a=>a.rule.startsWith("madd-lazim-")&&a.range[0]===alif.start)) continue;
    const meta = RULE_META["madd-lazim-kalimi-muthaqqal"];
    const trigger = chars.slice(alif.start, alif.end).join("");
    out.push({ rule: "madd-lazim-kalimi-muthaqqal", name: meta.name, range: [alif.start, next.end],
      trigger: { letters: trigger, description: meta.name.english },
      derivation: "a madd alif before a doubled consonant in the same word → fixed-sukūn madd, six counts",
      citation: { text: "shatibiyyah", lines: [176] }, waqfDependent: false, confidence: "certain", counts: 6 });
  }
  out.push(...fixedHamzaBadal(verse, opts, choices, out));
  out.push(...alignedArticleBadal(verse, opts, choices, out));
  const orthographic = orthographicSilence(verse, opts);
  out.push(...alignedInitialBadal(verse, opts, choices, [...out, ...orthographic]));
  // Explicitly sukūned wāw/yāʾ before hamzah in the same word. The exceptional
  // mawʾil, mawʾūdah and sawʾāt families are deliberately not annotated here.
  for (const word of verse.words) for (let i = 1; i + 1 < word.letters.length; i++) {
    const prev = word.letters[i - 1]!;
    const lin = word.letters[i]!;
    const hamza = word.letters[i + 1]!;
    const seatBeforeLin = prev.base === ALEF && prev.sukun && word.letters[i - 2]?.vowel === "fatha";
    if (!(prev.vowel === "fatha" || seatBeforeLin) || (lin.base !== YEH && lin.base !== WAW) || !lin.sukun ||
        !HAMZA_FAMILY.has(hamza.base)) continue;
    if (seatBeforeLin) {
      const silent = RULE_META.silent;
      out.push({ rule: "silent", name: silent.name, range: [prev.start, prev.end],
        trigger: { letters: chars.slice(prev.start, prev.end).join(""), description: silent.name.english },
        derivation: "the written alif before this līn yāʾ is an orthographic seat, not a pronounced long vowel; Ibn al-Jazarī, al-Nashr vol. 1 p. 448, identifies these alifs as additional",
        citation: { text: "shatibiyyah", lines: [179, 180] }, waqfDependent: false, confidence: "certain" });
    }
    const skeleton = word.letters.filter((l) => l.base !== DAGGER_ALIF && l.base !== SMALL_WAW && l.base !== SMALL_YEH)
      .map((l) => String.fromCodePoint(HAMZA_FAMILY.has(l.base) ? HAMZA : l.base)).join("");
    if (/موءل|الموءدة|سوءت/u.test(skeleton)) continue;
    const name = { arabic: "مد اللين المهموز", transliteration: "madd līn mahmūz", english: "līn lengthening before hamzah" };
    const trigger = chars.slice(lin.start, lin.end).join("");
    out.push({
      rule: "madd-lin-mahmuz", name, range: [lin.start, hamza.end],
      trigger: { letters: trigger, description: "līn before hamzah in the same word" },
      derivation: "līn wāw or yāʾ followed by hamzah in the same word has transmitted lengths of 4 or 6 counts in continuation and at a stop; the listed options reflect the current badal choice",
      citation: { text: "shatibiyyah", lines: [179, 180] }, waqfDependent: false,
      confidence: "certain", counts: linCounts,
      wajh: { selected: `${linCounts} ḥarakāt`, options: availableLin(choices).map((v) => `${v} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE,
    });
  }
  // The seven elevated letters keep their weight under every vowel and with
  // sukūn (1155). A qāf merged completely, as in nakhluqkum, is not heard.
  for (const word of verse.words) for (let i = 0; i < word.letters.length; i++) {
    const letter = word.letters[i]!;
    const next = word.letters[i + 1];
    const trigger = chars.slice(letter.start, letter.end).join("");
    if (ISTILA_LETTERS.has(letter.base) && !out.some(a => a.range[0] === letter.start &&
        (a.rule === "silent" || a.rule === "idgham-mithlayn" || a.rule === "idgham-riwayah" && a.wajh?.selected === "complete"))) {
      const meta = RULE_META["tafkhim-istila"];
      out.push({ rule: "tafkhim-istila", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: meta.derivation.replace("{t}", trigger), citation: { text: "shatibiyyah", lines: [1155] },
        waqfDependent: false, confidence: "certain" });
    }
    if (openingIndexes.has(word.index) || !QALQALAH_LETTERS.has(letter.base)) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const bothFinal = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    const deletedZaidah = next?.base === SMALL_YEH && i + 1 === word.letters.length - 1 &&
      out.some(a => a.rule === "ya-zaidah" && a.range[0] === next.start && a.wajh?.selected === "hadhf");
    const audibleRawm = stopVowel === "rawm" && originalStopVowel(word, haApproach, deletedZaidah) !== null;
    if ((!next || deletedZaidah) && (stopped || bothFinal) && letter.tanwin !== "fath" && !audibleRawm) {
      const meta = RULE_META["qalqalah-kubra"];
      out.push({ rule: "qalqalah-kubra", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: meta.derivation.replace("{t}", trigger), citation: { text: "shatibiyyah", lines: [1158] },
        waqfDependent: true, confidence: "certain", ...(bothFinal ? { appliesIn: "waqf" as const } : {}) });
    } else if (next && letter.sukun) {
      // These pairs can assimilate, so do not claim qalqalah without the
      // relevant riwāyah-specific idghām analysis.
      if ((letter.base === QAF && next.base === KAF) || (letter.base === BEH && next.base === MEEM) ||
          (letter.base === DAL && (next.base === TEH || next.base === TAH)) ||
          (letter.base === TAH && next.base === TEH) || letter.base === next.base) continue;
      const meta = RULE_META["qalqalah-sughra"];
      out.push({ rule: "qalqalah-sughra", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: meta.derivation.replace("{t}", trigger), citation: { text: "shatibiyyah", lines: [1158] },
        waqfDependent: false, confidence: "certain" });
    }
    // In connected recitation an explicitly sākin final qalqalah letter is
    // also pronounced before the next word, unless a sourced assimilation
    // removes it. Opening-letter names and ambiguous close-letter pairs are
    // excluded; the two bāʾ/mīm iẓhār sites are recognized separately.
    if (!next && !stopped && isSakin(letter) && letter.sukun) {
      const following = verse.words[word.index + 1] ?? (bothFinal || word.index === verse.words.length - 1 ?
        opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined : undefined);
      const first = following?.letters[0];
      if (!first || first.base === letter.base) continue;
      const knownClear = out.some((a) => (a.rule === "izhar-riwayah" || a.rule === "izhar-mutajanisayn") &&
        a.range[0] <= letter.start && letter.start < a.range[1]);
      const absorbed = out.some((a) => (a.rule === "idgham-riwayah" || a.rule.startsWith("idgham-")) &&
        a.range[0] <= letter.start && letter.start < a.range[1]);
      const close = (letter.base === QAF && first.base === KAF) || (letter.base === BEH && first.base === MEEM) ||
        (letter.base === DAL && [TEH, TAH].includes(first.base)) || (letter.base === TAH && first.base === TEH);
      if (absorbed || (close && !knownClear)) continue;
      const meta = RULE_META["qalqalah-sughra"];
      out.push({ rule: "qalqalah-sughra", name: meta.name, range: [letter.start, letter.end],
        trigger: { letters: trigger, description: meta.name.english },
        derivation: "this clearly pronounced sākin qalqalah letter continues into the next word",
        citation: { text: "shatibiyyah", lines: [1158] }, waqfDependent: true, confidence: "certain",
        ...(bothFinal ? { appliesIn: "wasl" as const } : {}) });
    }
  }
  out.push(...raaa(verse, opts, choices, out));
  out.push(...azraqRa(verse, opts, out));
  confirmNaqlArid(verse, opts, out);
  out.push(...aridMadd(verse, opts, out));
  out.push(...stopLinMadd(verse, opts, out));
  out.push(...iwadMadd(verse, opts));
  out.push(...orthographic);
  // Classify the next verse from its letters, never from KFGQPC outcome marks.
  // The nested pass has no following text, so the boundary lookup cannot recurse.
  let externalWasl = false;
  if (opts.followingText && opts.mode !== "stop") {
    const following = tokenize(opts.followingText, { profile: "kfgqpc" });
    const first = following.words[0]?.letters[0];
    if (first?.base === ALEF) {
      const nextAnnotations = annotateWarshPartial(following, { ...(opts.riwayah ? { riwayah: opts.riwayah } : {}), startFresh: true });
      externalWasl = nextAnnotations.some(a => a.rule === "hamzat-wasl" && a.range[0] === first.start);
    }
  }
  out.push(...restoredWaslMadd(verse, opts, out));
  out.push(...naturalMadd(verse, opts, out, externalWasl));
  // The sourced isri imperative has a connecting, not transferred, hamzah.
  for (const word of verse.words) if (tanwinSkeleton(word) === "اسر" && word.letters[0]?.vowel === "kasra") {
    const first = word.letters[0]!;
    for (let i = out.length - 1; i >= 0; i--) {
      const a = out[i]!;
      if ((a.rule === "naql" || a.rule === "silent") && a.range[0] <= first.start && first.start < a.range[1]) out.splice(i, 1);
    }
  }
  out.push(...verseFinalLongBeforeWasl(verse, opts, out));
  out.push(...verseFinalTwoHamza(verse, opts));
  out.push(...verseFinalNoon(verse, opts, out));
  nameTanwinVowelBeforeWasl(verse, opts, out);
  const finalNaql = verseFinalConsonantNaql(verse, opts, out);
  // The source-confirmed transfer makes this consonant moving in waṣl.
  for (const moved of finalNaql) for (let i = out.length - 1; i >= 0; i--) {
    const a = out[i]!;
    if (a.rule === "qalqalah-sughra" && a.range[0] === moved.range[0]) out.splice(i, 1);
  }
  out.push(...finalNaql);
  const finalWasl = verseFinalConsonantBeforeWasl(verse, opts, out);
  for (const moved of finalWasl.filter(a => a.rule === "hamzat-wasl")) for (let i = out.length - 1; i >= 0; i--) {
    const a = out[i]!;
    if (a.rule === "qalqalah-sughra" && a.range[0] === moved.range[0]) out.splice(i, 1);
  }
  out.push(...finalWasl);
  out.push(...verseFinalMim(verse, opts, out));
  out.push(...verseInitialJunction(verse, opts, out));
  // Sakt between sūrahs is a brief stop without a breath (Wāfī c73), so
  // the preceding word takes its stop form even in continuation mode.
  // Keep the boundary annotation from the joining request itself.
  const forwardBoundary = opts.nextSurah !== undefined && opts.verseRef && opts.nextSurah > opts.verseRef.surah;
  const boundaryPause = forwardBoundary && (opts.nextSurah === 9 ? baraaBoundary !== "wasl" :
    boundary === "sakt" || boundary === "basmalah" && (opts as WarshJunctionOptions).basmalahAfterSurah !== "join");
  if (boundaryPause && opts.mode !== "stop" && opts.stopAt !== verse.words.length - 1) {
    const stopped = annotateWarshPartial(verse, { ...opts, mode: "stop" });
    const markers = out.filter(a => a.rule === "surah-boundary");
    transmittedReadings(markers, verse, opts);
    return [...stopped, ...markers].sort((a,b)=>a.range[0]-b.range[0]);
  }
  // Recover only the evidence from the connected form; its naql annotations
  // are never emitted across the stop. The nested pass has no fresh start.
  const freshIndexes = new Set<number>();
  if (opts.startFresh) freshIndexes.add(0);
  if (opts.stopAt !== undefined) freshIndexes.add(opts.stopAt + 1);
  for (const freshIndex of freshIndexes) {
    const freshWord = verse.words[freshIndex], original = opts.alignedSourceWords?.[freshIndex];
    const initial = freshWord?.letters[0];
    if (!freshWord || initial?.base !== ALEF || initial.vowel || !original) continue;
    let evidence = restoredInitialQatOnset(freshWord, original);
    if (!evidence && freshIndex > 0 && original.letters[0] && HAMZA_FAMILY.has(original.letters[0].base)) {
      const { stopAt: _stopAt, startFresh: _startFresh, ...connectedOpts } = opts;
      const connected = annotateWarshPartial(verse, { ...connectedOpts, mode: "continue", startFresh: false });
      const naql = connected.find(a => a.rule === "naql" && a.range[0] < freshWord.start && a.range[1] === initial.end);
      evidence = restoredQatOnset(freshWord, original, verse.words[freshIndex - 1], naql);
    }
    evidence ??= sourceQatOnset(freshWord, original);
    if (evidence) {
      out.push(qatOnsetAnnotation(evidence, verse.text));
      const long = freshWord.letters[1], sourceLong = original.letters[1];
      const isLong = long && sourceLong && isSakin(long) && sourceLong.base === long.base &&
        (evidence.vowel === "damma" && long.base === WAW || evidence.vowel === "kasra" && long.base === YEH);
      if (isLong && !out.some(a => (a.rule.startsWith("madd-") || a.rule === "silent") && a.range[0] <= long.start && long.start < a.range[1])) {
        const meta = RULE_META["madd-badal"];
        out.push({ rule: "madd-badal", name: meta.name, range: [long.start, long.end],
          trigger: { letters: [...verse.text].slice(long.start, long.end).join(""), description: meta.name.english },
          derivation: "at a fresh start the restored initial qaṭʿ hamzah precedes this original long vowel",
          citation: { text: "shatibiyyah", lines: [171, 172, 226] }, waqfDependent: true, confidence: evidence.confidence,
          counts: choices.badal, wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map(n => `${n} ḥarakāt`) },
          tahrirat: TAHRIRAT_SOURCE });
      }
    }
  }
  applyQadiPassageChoices(verse, opts, out, choices);
  transmittedReadings(out, verse, opts);
  out.sort((a, b) => a.range[0] - b.range[0]);
  return out;
}
