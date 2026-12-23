import type { Annotation } from "../../annotation.js";
import { annotate } from "../../engine.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { VerseAnnotationResult } from "../../verse.js";
import { tokenize, type Word } from "../../tokenizer.js";
import { alignedTanzilWords } from "../common/verse-alignment.js";
import type { RiwayahCorpus } from "../common/kfgqpc-corpus.js";
import type { WarshJunctionOptions } from "./verse-junction.js";

import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Check the caller's text without bundling a KFGQPC basmalah. */
export function validateBasmalah(text: string): void {
  const words = tokenize(text, { profile: "kfgqpc" }).words.map(tanwinSkeleton);
  if (words.join(" ") !== ["بسم", "الله", "الرحمن", "الرحيم"].join(" ")) {
    throw new RangeError("basmalah text must contain the four words of the basmalah");
  }
}

export interface BasmalahPerformance {
  text: string;
  afterSurah: "stop" | "join";
  afterBasmalah: "stop" | "join";
}
export interface BasmalahResult extends BasmalahPerformance {
  annotations: Annotation[];
  followingVerse: VerseAnnotationResult;
}

export function validateBasmalahPerformance(performance: BasmalahPerformance, eligible: boolean): void {
  if (!eligible) throw new RangeError("basmalah performance requires a Warsh sūrah boundary selected as basmalah, other than before Barāʾah");
  if (!["stop", "join"].includes(performance.afterSurah) || !["stop", "join"].includes(performance.afterBasmalah) ||
      performance.afterSurah === "join" && performance.afterBasmalah === "stop") {
    throw new RangeError("joining the first sūrah to the basmalah and stopping on it is not permitted");
  }
  validateBasmalah(performance.text);
}

/** Annotate each text in its own coordinates and carry the chosen context
 * through the two junctions. */
export function annotateBasmalahJunction(args: {
  performance: BasmalahPerformance; corpus: RiwayahCorpus; tanzil: ReadonlyMap<string, string>;
  riwayah: RiwayahParams; surah: number; precedingText: string; followingText: string;
  alignedPreviousWord?: Word;
}): BasmalahResult {
  const { performance, corpus, tanzil, riwayah, surah, precedingText, followingText, alignedPreviousWord } = args;
  const basmalahOpts: WarshJunctionOptions = {
    riwayah, junctionStart: true, mode: performance.afterBasmalah === "stop" ? "stop" : "continue",
    ...(performance.afterSurah === "join" ? { precedingText, ...(alignedPreviousWord ? { alignedPreviousWord } : {}) } : { startFresh: true }),
    ...(performance.afterBasmalah === "join" ? { followingText } : {}),
  };
  const nextSurah = surah + 1;
  const followingAligned = alignedTanzilWords(corpus, tanzil, nextSurah, 1);
  const followingNext = corpus.get(nextSurah, 2);
  const afterFollowingAligned = followingNext ? alignedTanzilWords(corpus, tanzil, nextSurah, 2) : undefined;
  const followingOpts: WarshJunctionOptions = {
    riwayah, verseRef: { surah: nextSurah, ayah: 1 },
    ...(followingAligned ? { alignedSourceWords: followingAligned } : {}),
    ...(afterFollowingAligned?.[0] ? { alignedNextWord: afterFollowingAligned[0] } : {}),
    ...(followingNext ? { followingText: followingNext } : {}),
    ...(performance.afterBasmalah === "join" ? { precedingText: performance.text } : { startFresh: true }),
    saktAfterWord: riwayah.saktSites.filter(s => s.surah === nextSurah && s.ayah === 1).map(s => s.afterWord),
  };
  return { ...performance, annotations: annotate(performance.text, basmalahOpts),
    followingVerse: { surah: nextSurah, ayah: 1, text: followingText,
      annotations: annotate(followingText, followingOpts), riwayah: riwayah.id } };
}
