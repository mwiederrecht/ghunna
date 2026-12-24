/**
 * Verse-level API: ask for a verse, get its tajweed rules.
 *
 * Bundles the canonical corpus (Tanzil Uthmani: see corpus-data.ts header for
 * attribution) and the Ḥafṣ/Shāṭibiyyah riwāyah data (sakt sites), so
 * `annotateVerse(2, 255)` needs no configuration.
 */
import type { Annotation } from "./annotation.js";
import { CORPUS_LINES } from "./corpus-data.js";
import { annotate, annotateTokens, type AnnotateOptions } from "./engine.js";
import { HAFS_SHATIBIYYAH, type RiwayahParams } from "./riwayah.js";
import type { RiwayahCorpus } from "./riwayat/common/kfgqpc-corpus.js";
import type { SharedAnnotateOptions } from "./riwayat/common/core.js";
import { alignedTanzilWords } from "./riwayat/common/verse-alignment.js";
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
}

export interface AnnotateVerseOptions {
  riwayah?: RiwayahParams; // default Ḥafṣ/Shāṭibiyyah
  corpus?: RiwayahCorpus;
  /** "continue" (default): flow into the next verse. "stop": waqf at verse
   *  end. "both": union with appliesIn labels. */
  mode?: "continue" | "stop" | "both";
  /** Stop after this word index (recitation-tutor use). */
  stopAt?: number;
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
  const followingText = nextInSurah ?? (nextSurahText !== undefined && boundaryChoice === "wasl" ? nextSurahText : undefined);
  const precedingText = riwayah.inputProfile === "kfgqpc" && ayah > 1 ? opts.corpus?.get(surah, ayah - 1) : undefined;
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
  const aligned = riwayah.inputProfile === "kfgqpc" && opts.corpus ? alignedTanzilWords(opts.corpus, loadCorpus(), surah, ayah) : undefined;
  const previousAligned = aligned && opts.corpus && precedingText && ayah > 1 ? alignedTanzilWords(opts.corpus, loadCorpus(), surah, ayah - 1) : undefined;
  const followingAligned = aligned && opts.corpus && followingText ? alignedTanzilWords(opts.corpus, loadCorpus(),
    nextInSurah !== undefined ? surah : surah + 1, nextInSurah !== undefined ? ayah + 1 : 1) : undefined;
  const previousIndex = prepared?.previousIndex ?? (precedingText ? tokenize(precedingText, { profile: "kfgqpc" }).words.length - 1 : -1);
  const alignedPrevious = previousAligned?.[previousIndex];
  const engineOpts: AnnotateOptions & SharedAnnotateOptions = {
    ...(alignedPrevious ? { alignedPreviousWord: alignedPrevious } : {}),
    ...(aligned !== undefined ? { alignedSourceWords: aligned } : {}),
    ...(followingAligned !== undefined ? { alignedFollowingWords: followingAligned } : {}),
    ...(previousAligned !== undefined ? { alignedPrecedingWords: previousAligned } : {}),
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
  return {
    surah,
    ayah,
    text,
    annotations: prepared ? annotateTokens(prepared.tokens, engineOpts) : annotate(text, engineOpts),
    riwayah: riwayah.id,
  };
}
