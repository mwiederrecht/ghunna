/** Warsh's own verse function: what a verse of his edition needs from its
 *  neighbours, from the sūrah boundary and from the lexical text. */
import { annotate, annotateTokens } from "../../engine.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../../riwayah.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import type { AnnotateVerseOptions, VerseAnnotationResult } from "../../verse.js";
import type { RiwayahCorpus } from "../common/kfgqpc-corpus.js";
import { NAFI_ALIGNMENT_POLICY } from "./aligned-farsh.js";
import { annotateBasmalahJunction, validateBasmalahPerformance } from "./basmalah.js";
import { alignedTanzilGroups, alignedTanzilWords } from "./verse-alignment.js";
import { endingBeforeBasmalah, type WarshJunctionOptions } from "./verse-junction.js";

/** Only the last verse is kept for each corpus the caller supplies. */
const lastWarshVerse = new WeakMap<RiwayahCorpus, {
  text: string; precedingText: string | undefined; previousIndex: number; tokens: TokenizedVerse;
}>();

export function annotateWarshVerse(surah: number, ayah: number, text: string, riwayah: RiwayahParams,
  opts: AnnotateVerseOptions, lexical: Map<string, string>): VerseAnnotationResult {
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
  const aligned = riwayah.inputProfile === "kfgqpc" && opts.corpus ? alignedTanzilWords(opts.corpus, lexical, surah, ayah, alignmentException) : undefined;
  const groups = aligned && opts.corpus ? alignedTanzilGroups(opts.corpus, lexical, surah, ayah, alignmentException) : undefined;
  const previousAligned = aligned && opts.corpus && precedingText ?
    alignedTanzilWords(opts.corpus, lexical, previousSurahLast ? surah - 1 : surah,
      previousSurahLast || ayah - 1, alignmentException) : undefined;
  if (opts.basmalah && opts.stopAt === prepared?.tokens.words.at(-1)?.index && opts.basmalah.afterSurah === "join") {
    throw new RangeError("cannot join the basmalah after an explicit stop on the final word");
  }
  const nextAligned = opts.corpus && followingText && opts.basmalah?.afterSurah !== "join" ? alignedTanzilWords(opts.corpus, lexical,
    nextInSurah !== undefined ? surah : surah + 1, nextInSurah !== undefined ? ayah + 1 : 1, alignmentException) : undefined;
  const previousIndex = prepared?.previousIndex ?? (precedingText ? tokenize(precedingText, { profile: "kfgqpc" }).words.length - 1 : -1);
  const alignedPrevious = previousAligned?.[previousIndex];
  const engineOpts: WarshJunctionOptions = {
    ...(opts.basmalah ? { basmalahAfterSurah: opts.basmalah.afterSurah } : {}),
    ...(nextAligned?.[0] ? { alignedNextWord: nextAligned[0] } : {}),
    ...(opts.openingMimAllah !== undefined ? { openingMimAllah: opts.openingMimAllah } : {}),
    ...(alignedPrevious ? { alignedPreviousWord: alignedPrevious } : {}),
    ...(aligned !== undefined ? { alignedSourceWords: aligned } : {}),
    ...(groups?.length ? { warshSourceGroups: groups } : {}),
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
    result.basmalah = annotateBasmalahJunction({ performance: opts.basmalah, corpus: opts.corpus, tanzil: lexical,
      riwayah, surah, precedingText: text, followingText: nextSurahText,
      ...(lastAligned ? { alignedPreviousWord: lastAligned } : {}) });
  }
  return result;
}
