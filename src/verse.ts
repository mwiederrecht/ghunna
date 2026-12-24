/**
 * Verse-level API: ask for a verse, get its tajweed rules.
 *
 * Bundles the canonical corpus (Tanzil Uthmani: see corpus-data.ts header for
 * attribution) and the Ḥafṣ/Shāṭibiyyah riwāyah data (sakt sites), so
 * `annotateVerse(2, 255)` needs no configuration.
 */
import type { Annotation } from "./annotation.js";
import { CORPUS_LINES } from "./corpus-data.js";
import { annotate, annotateTokens } from "./engine.js";
import { HAFS_SHATIBIYYAH, WARSH_AZRAQ, type RiwayahParams } from "./riwayah.js";
import type { RiwayahCorpus } from "./riwayat/common/kfgqpc-corpus.js";
import { endingBeforeBasmalah, type WarshJunctionOptions } from "./riwayat/warsh/verse-junction.js";
import { annotateBasmalahJunction, validateBasmalahPerformance, type BasmalahPerformance, type BasmalahResult } from "./riwayat/warsh/basmalah.js";
import { alignedTanzilGroups, alignedTanzilWords } from "./riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "./riwayat/warsh/aligned-farsh.js";
import { tokenize, type TokenizedVerse } from "./tokenizer.js";

let corpus: Map<string, string> | null = null;
// Only the most recently requested verse is kept per caller-supplied corpus.
// This bounded cache speeds repeated parameter choices without exposing the
// mutable token objects or retaining an additional copy of the corpus.
const lastWarshVerse = new WeakMap<RiwayahCorpus, {
  text: string; precedingText: string | undefined; previousIndex: number; tokens: TokenizedVerse;
}>();

function loadCorpus(): Map<string, string> {
  if (corpus !== null) return corpus;
  corpus = new Map();
  for (const line of CORPUS_LINES.split("\n")) {
    const sep1 = line.indexOf("|");
    const sep2 = line.indexOf("|", sep1 + 1);
    corpus.set(line.slice(0, sep2), line.slice(sep2 + 1));
  }
  if (corpus.size !== 6236) throw new Error(`corpus corrupt: ${corpus.size} verses`);
  return corpus;
}

export interface VerseAnnotationResult {
  surah: number;
  ayah: number;
  /** The verse text the ranges index into (codepoints). */
  text: string;
  annotations: Annotation[];
  riwayah: string;
  /** The caller-supplied basmalah and next sūrah, when requested. Their
   * annotation ranges index their own respective texts. */
  basmalah?: BasmalahResult;
}

export interface AnnotateVerseOptions {
  riwayah?: RiwayahParams; // default Ḥafṣ/Shāṭibiyyah
  corpus?: RiwayahCorpus;
  /** "continue" (default): flow into the next verse. "stop": waqf at verse
   *  end. "both": union with appliesIn labels. */
  mode?: "continue" | "stop" | "both";
  /** Stop after this word index (recitation-tutor use). */
  stopAt?: number;
  /** A selected permitted basmalah performance at the end of a sūrah.
   * Supply its KFGQPC text. With a basmalah boundary but no performance,
   * the first sūrah uses its stop form and no basmalah text is returned. */
  basmalah?: BasmalahPerformance;
  /** Connected opening mīm before Allāh in Āl ʿImrān: six or two counts. */
  openingMimAllah?: 2 | 6;
  /** Join the preceding sūrah directly to this sūrah's first verse. Requires
   * the applicable boundary parameter to be "wasl" and a Warsh corpus. */
  previousSurahWasl?: boolean;
  /** Treat the verse start as an utterance start (fresh recitation). */
  startFresh?: boolean;
}

/** Number of ayat per surah (1-indexed surah). */
export function getVerseText(surah: number, ayah: number): string {
  const text = loadCorpus().get(`${surah}|${ayah}`);
  if (text === undefined) {
    throw new RangeError(`No such verse: ${surah}:${ayah}`);
  }
  return text;
}

/**
 * Annotate one verse of the Qur'an (Ḥafṣ ʿan ʿĀṣim, ṭarīq al-Shāṭibiyyah).
 * Continuation (waṣl) mode: waqf modes arrive with the Phase 2 stop model.
 */
export function annotateVerse(
  surah: number,
  ayah: number,
  opts: AnnotateVerseOptions = {}
): VerseAnnotationResult {
  const riwayah = opts.riwayah ?? HAFS_SHATIBIYYAH;
  if (riwayah.inputProfile === "kfgqpc" && opts.corpus === undefined) throw new TypeError("KFGQPC riwayah requires a caller-supplied corpus");
  const text = opts.corpus === undefined ? getVerseText(surah, ayah) : opts.corpus.get(surah, ayah);
  if (text === undefined) throw new RangeError(`No such verse: ${surah}:${ayah}`);
  const nextInSurah = riwayah.inputProfile === "kfgqpc" ? opts.corpus?.get(surah, ayah + 1) : undefined;
  const nextSurahText = riwayah.inputProfile === "kfgqpc" && nextInSurah === undefined ? opts.corpus?.get(surah + 1, 1) : undefined;
  const boundaryChoice = surah + 1 === 9 ? (riwayah.beforeBaraa ?? "sakt") : (riwayah.surahBoundary ?? "sakt");
  if (opts.basmalah) validateBasmalahPerformance(opts.basmalah,
    riwayah.inputProfile === "kfgqpc" && !!opts.corpus && nextInSurah === undefined && !!nextSurahText && surah + 1 !== 9 && boundaryChoice === "basmalah");
  const followingText = nextInSurah ?? (nextSurahText !== undefined && boundaryChoice === "wasl" ? nextSurahText :
    opts.basmalah?.afterSurah === "join" ? opts.basmalah.text : undefined);
  let previousSurahLast = 0;
  if (riwayah.inputProfile === "kfgqpc" && opts.previousSurahWasl !== undefined && typeof opts.previousSurahWasl !== "boolean") {
    throw new RangeError("previousSurahWasl must be true or false");
  }
  if (opts.previousSurahWasl) {
    if (riwayah.inputProfile !== "kfgqpc" || !opts.corpus || ayah !== 1 || surah <= 1 || opts.startFresh) {
      throw new RangeError("previousSurahWasl requires a non-fresh first verse and a preceding Warsh sūrah");
    }
    if ((surah === 9 ? riwayah.beforeBaraa ?? "sakt" : riwayah.surahBoundary ?? "sakt") !== "wasl") {
      throw new RangeError("previousSurahWasl requires the boundary choice wasl");
    }
    while (opts.corpus.get(surah - 1, previousSurahLast + 1) !== undefined) previousSurahLast++;
    if (!previousSurahLast) throw new RangeError("previous sūrah is absent from the corpus");
  }
  const precedingText = riwayah.inputProfile === "kfgqpc" ?
    ayah > 1 ? opts.corpus?.get(surah, ayah - 1) :
      previousSurahLast ? opts.corpus?.get(surah - 1, previousSurahLast) : undefined : undefined;
  let prepared: { text: string; precedingText: string | undefined; previousIndex: number; tokens: TokenizedVerse } | undefined;
  if (riwayah.inputProfile === "kfgqpc" && opts.corpus) {
    prepared = lastWarshVerse.get(opts.corpus);
    if (!prepared || prepared.text !== text || prepared.precedingText !== precedingText) {
      prepared = { text, precedingText,
        previousIndex: precedingText ? tokenize(precedingText, { profile: "kfgqpc" }).words.length - 1 : -1,
        tokens: tokenize(text, { profile: "kfgqpc" }) };
      lastWarshVerse.set(opts.corpus,prepared);
    }
  }
  const alignmentException = riwayah.id === WARSH_AZRAQ.id ? NAFI_ALIGNMENT_POLICY : undefined;
  const aligned = riwayah.inputProfile === "kfgqpc" && opts.corpus ? alignedTanzilWords(opts.corpus, loadCorpus(), surah, ayah, alignmentException) : undefined;
  const groups = aligned && opts.corpus ? alignedTanzilGroups(opts.corpus, loadCorpus(), surah, ayah, alignmentException) : undefined;
  const previousAligned = aligned && opts.corpus && precedingText ?
    alignedTanzilWords(opts.corpus, loadCorpus(), previousSurahLast ? surah - 1 : surah,
      previousSurahLast || ayah - 1, alignmentException) : undefined;
  if (opts.basmalah && opts.stopAt === prepared?.tokens.words.at(-1)?.index && opts.basmalah.afterSurah === "join") {
    throw new RangeError("cannot join the basmalah after an explicit stop on the final word");
  }
  const nextAligned = opts.corpus && followingText && opts.basmalah?.afterSurah !== "join" ? alignedTanzilWords(opts.corpus, loadCorpus(),
    nextInSurah !== undefined ? surah : surah + 1, nextInSurah !== undefined ? ayah + 1 : 1, alignmentException) : undefined;
  const previousIndex = prepared?.previousIndex ?? (precedingText ? tokenize(precedingText, { profile: "kfgqpc" }).words.length - 1 : -1);
  const alignedPrevious = previousAligned?.[previousIndex];
  const engineOpts: WarshJunctionOptions = {
    ...(opts.basmalah ? { basmalahAfterSurah: opts.basmalah.afterSurah } : {}),
    ...(nextAligned?.[0] ? { alignedNextWord: nextAligned[0] } : {}),
    ...(opts.openingMimAllah !== undefined ? { openingMimAllah: opts.openingMimAllah } : {}),
    ...(alignedPrevious ? { alignedPreviousWord: alignedPrevious } : {}),
    ...(aligned !== undefined ? { alignedSourceWords: aligned } : {}),
    ...(groups?.length ? { alignedSourceGroups: groups } : {}),
    ...(riwayah.inputProfile === "kfgqpc" ? { riwayah } : {}),
    ...(riwayah.inputProfile === "kfgqpc" ? { verseRef: { surah, ayah } } : {}),
    ...(followingText !== undefined ? { followingText } : {}),
    ...(precedingText !== undefined ? { precedingText } : {}),
    ...(nextSurahText !== undefined ? { nextSurah: surah + 1 } : {}),
    saktAfterWord: riwayah.saktSites
      .filter((s) => s.surah === surah && s.ayah === ayah)
      .map((s) => s.afterWord),
    ...(opts.mode !== undefined ? { mode: opts.mode } : {}),
    ...(opts.stopAt !== undefined ? { stopAt: opts.stopAt } : {}),
    ...(opts.startFresh !== undefined ? { startFresh: opts.startFresh } : {}),
  };
  const performed = prepared && (opts.basmalah?.afterSurah === "join" && opts.mode !== "stop" ?
    endingBeforeBasmalah(prepared.tokens, aligned?.[prepared.tokens.words.length - 1]) : prepared.tokens);
  const annotations = performed ? annotateTokens(performed, engineOpts) : annotate(text, engineOpts);
  const result: VerseAnnotationResult = { surah, ayah, text, annotations, riwayah: riwayah.id };
  if (opts.basmalah && opts.corpus && nextSurahText && opts.mode !== "stop") {
    const lastAligned = aligned?.at(-1);
    result.basmalah = annotateBasmalahJunction({ performance: opts.basmalah, corpus: opts.corpus, tanzil: loadCorpus(),
      riwayah, surah, precedingText: text, followingText: nextSurahText,
      ...(lastAligned ? { alignedPreviousWord: lastAligned } : {}) });
  }
  return result;
}
