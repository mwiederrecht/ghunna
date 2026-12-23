import type { Annotation } from "../../annotation.js";
import type { AnnotateOptions } from "../../engine.js";
import { HAFS_SHATIBIYYAH } from "../../riwayah.js";
import { tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { applyReadingPasses, applyRulePasses, type Reading, type ReadingPass, type RulePass } from "./phonology.js";
import type { ReadingInputItem } from "./reading-input.js";
import { istilaa } from "./istila.js";
import { runModes } from "./modes.js";
import { readingInput } from "./reading-input.js";
import { resolveReading } from "./resolve-reading.js";
import { nasalAnalysis } from "./nasal.js";
import { ghunnah } from "./ghunnah.js";
import { articleRules } from "./article.js";
import { waslRules } from "./wasl.js";
import { HAFS_MERGER_PAIRS, mergerRules } from "./mergers.js";
import { qalqalah } from "./qalqalah.js";
import { maddRules } from "./madd.js";
import { raRules } from "./ra.js";
import { silenceRules } from "./silence.js";
import { jalalahRules } from "./jalalah.js";
import { stopRules } from "./stops.js";
import { openingRules } from "./opening-rules.js";
import { linRules } from "./lin.js";
import { articulationRules } from "./articulation.js";
import { withMergerPartners } from "./merger-reading.js";
import { stopPerformance } from "./stop-performance.js";
import { saktRules } from "./sakt.js";
import { taamannaReading, taamannaRules } from "./taamanna.js";
import { boundariesFor } from "./boundaries.js";
import { crossVerseJunction } from "./verse-junction.js";

/** A recitation supplies its own reader and ordered, validated rule passes. */
export interface SharedProfile {
  readonly inputProfile: "tanzil" | "kfgqpc";
  readonly read: (text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions) => Reading;
  readonly transforms?: readonly ReadingPass[];
  readonly passes: readonly RulePass[];
}

export function annotateWithProfile(verse: TokenizedVerse, opts: AnnotateOptions, profile: SharedProfile): Annotation[] {
  const params = opts.riwayah ?? HAFS_SHATIBIYYAH;
  if ((verse.profile ?? "tanzil") !== profile.inputProfile || (params.inputProfile ?? "tanzil") !== profile.inputProfile)
    throw new RangeError("Tokenized input and recitation profile do not match");
  return runModes(verse, opts, (boundaries) => {
    const sakt = opts.saktAfterWord ?? (opts.verseRef ? params.saktSites.filter((site) => site.surah === opts.verseRef!.surah && site.ayah === opts.verseRef!.ayah).map((site) => site.afterWord) : []);
    const canFollow = opts.followingText && verse.words.length > 0 && !boundaries.isStopAfter(verse.words.length - 1) &&
      (opts.nextSurah === undefined || opts.nextSurah === opts.verseRef?.surah);
    const following = canFollow ? (() => {
      const nextVerse = tokenize(opts.followingText!, { profile: profile.inputProfile });
      const { alignedSourceWords: _aligned, followingText: _following, stopAt: _stop, verseRef: _ref, ...remaining } = opts;
      const nextOpts: AnnotateOptions = { ...remaining, startFresh: false,
        ...(opts.verseRef ? { verseRef: { surah: opts.verseRef.surah, ayah: opts.verseRef.ayah + 1 } } : {}) };
      const nextReading = profile.read(nextVerse.text, readingInput(nextVerse, boundariesFor(nextVerse, {}, "continue")), nextOpts);
      return applyReadingPasses(nextReading, params, profile.transforms ?? []);
    })() : undefined;
    const initial = { ...profile.read(verse.text, readingInput(verse, boundaries), opts),
      ...(opts.verseRef ? { verseRef: opts.verseRef } : {}), ...(opts.nextSurah !== undefined ? { nextSurah: opts.nextSurah } : {}),
      ...(following ? { following } : {}), saktAfterWord: new Set(sakt) };
    const reading = applyReadingPasses(crossVerseJunction(initial), params, profile.transforms ?? []);
    return applyRulePasses(reading, params, profile.passes).sort((a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1]);
  });
}

const HAFS_PROFILE: SharedProfile = {
  inputProfile: "tanzil", read: (text, input) => resolveReading(text, input),
  transforms: [stopPerformance, taamannaReading, (reading) => withMergerPartners(reading, HAFS_MERGER_PAIRS)],
  passes: [istilaa, articleRules, waslRules, maddRules, linRules, raRules, silenceRules, jalalahRules, stopRules, openingRules, articulationRules, saktRules, taamannaRules,
    (reading) => { const result = nasalAnalysis(reading); return [...result.annotations, ...ghunnah(reading, result.mergedTargets)]; },
    (reading) => { const result = mergerRules(reading, HAFS_MERGER_PAIRS); return [...result.annotations, ...qalqalah(reading, result.consumed)]; }],
};

/** Experimental Ḥafṣ configuration, not a replacement for the Ḥafṣ engine. */
export function annotateShared(verse: TokenizedVerse, opts: AnnotateOptions = {}): Annotation[] {
  if (opts.riwayah && opts.riwayah.id !== HAFS_SHATIBIYYAH.id)
    throw new RangeError("Use an explicitly configured shared profile for other recitations");
  return annotateWithProfile(verse, opts, HAFS_PROFILE);
}
