import { annotateTokens } from "../../engine.js";
import { tokenize } from "../../tokenizer.js";
import type { VerseAnnotationResult } from "../../verse.js";
import type { SharedAnnotateOptions } from "./core.js";
import { tanwinSkeleton } from "./tanwin-key.js";

export interface BasmalahPerformance {
  text: string;
  afterSurah: "stop" | "join";
  afterBasmalah: "stop" | "join";
}
export interface BasmalahResult extends BasmalahPerformance {
  annotations: VerseAnnotationResult["annotations"];
  followingVerse: VerseAnnotationResult;
}

/** Shāṭibiyyah 100, 105–107. Preserve separate coordinate systems for
 * the preceding verse, the basmalah, and verse one of the next sūrah. */
export function withBasmalah(performance: BasmalahPerformance, precedingText: string, followingText: string | undefined,
  sourceText: string, opts: SharedAnnotateOptions): { current: SharedAnnotateOptions; basmalah: BasmalahResult } {
  const { riwayah, verseRef, nextSurah } = opts;
  if (!riwayah || !verseRef || !nextSurah || nextSurah === 9 || !followingText || riwayah.surahBoundary !== "basmalah")
    throw new RangeError("Basmalah requires a boundary between sūrahs other than before Barāʾah");
  const { text, afterSurah, afterBasmalah } = performance;
  if (!["join", "stop"].includes(afterSurah) || !["join", "stop"].includes(afterBasmalah) ||
      afterSurah === "join" && afterBasmalah === "stop") throw new RangeError("Invalid basmalah performance");
  const middle = tokenize(text, {profile: "kfgqpc"}), following = tokenize(followingText, {profile: "kfgqpc"});
  if (middle.words.map(tanwinSkeleton).join(" ") !== "بسم الله الرحمن الرحيم") throw new RangeError("Expected the four words of the basmalah");
  const words = tokenize(sourceText).words;
  const joining = afterSurah === "join";
  const next = afterBasmalah === "join";
  const ref = {surah: nextSurah, ayah: 0};
  const middleOpts: SharedAnnotateOptions = {riwayah, verseRef: ref, startFresh: !joining, alignedSourceWords: words,
    mode: next ? "continue" : "stop",
    ...(joining && opts.alignedSourceGroups ? {alignedPrecedingGroups: opts.alignedSourceGroups} : {}),
    ...(next && opts.alignedFollowingGroups ? {alignedFollowingGroups: opts.alignedFollowingGroups} : {}),
    ...(joining ? {precedingText, precedingRef: verseRef, ...(opts.alignedSourceWords ? {alignedPrecedingWords: opts.alignedSourceWords} : {})} : {}),
    ...(next ? {followingText, ...(opts.alignedFollowingWords ? {alignedFollowingWords: opts.alignedFollowingWords} : {})} : {})};
  const nextOpts: SharedAnnotateOptions = {riwayah, verseRef: {surah: nextSurah, ayah: 1}, startFresh: !next,
    ...(opts.alignedFollowingGroups ? {alignedSourceGroups: opts.alignedFollowingGroups} : {}),
    ...(opts.alignedFollowingWords ? {alignedSourceWords: opts.alignedFollowingWords} : {}),
    ...(next ? {precedingText: text, precedingRef: ref, alignedPrecedingWords: words} : {})};
  return {
    current: joining ? {...opts, basmalahWay: "basmalah-wasl-wasl", followingText: text, followingRef: ref, alignedFollowingWords: words, joinBasmalah: true} : {...opts, basmalahWay: next ? "basmalah-waqf-wasl" : "basmalah-waqf-waqf"},
    basmalah: {...performance, annotations: annotateTokens(middle, middleOpts),
      followingVerse: {text: followingText, surah: nextSurah, ayah: 1, riwayah: riwayah.id, annotations: annotateTokens(following, nextOpts)}}
  };
}
