import type { Annotation } from "../../annotation.js";
import type { AnnotateOptions } from "../../engine.js";
import { HAFS_SHATIBIYYAH } from "../../riwayah.js";
import { tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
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
import { HAFS_MERGER_PAIRS, mergerRules, type MergerPair } from "./mergers.js";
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
import { openingMimJunction } from "./opening-junction.js";
import { withMimJam } from "./mim-jam.js";
import { PRONOMINAL_MIM } from "./plural-mim.js";
import { withFeminineOpenTaStop } from "./open-ta.js";
import { hafsSalasilStop } from "./salasil-stop.js";
import { withHaKinayah } from "./ha-kinayah.js";
import { HAFS_HA_POLICY } from "./hafs-ha.js";

/** A recitation supplies its own reader and ordered, validated rule passes. */
export interface SharedProfile {
  readonly inputProfile: "tanzil" | "kfgqpc";
  readonly read: (text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions) => Reading;
  /** Allows a corpus caller to supply the following verse's own alignment. */
  readonly readFollowing?: (text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions) => Reading;
  readonly readPreceding?: (text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions) => Reading;
  readonly transforms?: readonly ReadingPass[];
  readonly passes: readonly RulePass[];
}

/** Optional neighbour alignments belong to those verses, not the current
 * verse. Corpus adapters can provide them without changing sound origins. */
export interface SharedAnnotateOptions extends AnnotateOptions {
  readonly alignedFollowingWords?: readonly (Word | undefined)[];
  readonly alignedPrecedingWords?: readonly (Word | undefined)[];
}

export function annotateWithProfile(verse: TokenizedVerse, opts: SharedAnnotateOptions, profile: SharedProfile): Annotation[] {
  const params = opts.riwayah ?? HAFS_SHATIBIYYAH;
  if ((verse.profile ?? "tanzil") !== profile.inputProfile || (params.inputProfile ?? "tanzil") !== profile.inputProfile)
    throw new RangeError("Tokenized input and recitation profile do not match");
  return runModes(verse, opts, (boundaries) => {
    const sakt = opts.saktAfterWord ?? (opts.verseRef ? params.saktSites.filter((site) => site.surah === opts.verseRef!.surah && site.ayah === opts.verseRef!.ayah).map((site) => site.afterWord) : []);
    const acrossSurah = opts.nextSurah !== undefined && opts.nextSurah !== opts.verseRef?.surah;
    const boundaryChoice = opts.nextSurah === 9 ? params.beforeBaraa : params.surahBoundary;
    const canFollow = opts.followingText && verse.words.length > 0 && !boundaries.isStopAfter(verse.words.length - 1) &&
      (!acrossSurah || boundaryChoice === "wasl");
    const following = canFollow ? (() => {
      const nextVerse = tokenize(opts.followingText!, { profile: profile.inputProfile });
      const { alignedSourceWords: _aligned, alignedFollowingWords, alignedPrecedingWords: _previous, followingText: _following, stopAt: _stop, verseRef: _ref, ...remaining } = opts;
      const nextOpts: AnnotateOptions = { ...remaining, startFresh: false,
        ...(alignedFollowingWords ? { alignedSourceWords: alignedFollowingWords } : {}),
        ...(opts.verseRef ? { verseRef: acrossSurah ? { surah: opts.nextSurah!, ayah: 1 } : { surah: opts.verseRef.surah, ayah: opts.verseRef.ayah + 1 } } : {}) };
      const nextReading = (profile.readFollowing ?? profile.read)(nextVerse.text, readingInput(nextVerse, boundariesFor(nextVerse, {}, "continue")), nextOpts);
      return applyReadingPasses({ ...nextReading, ...(nextOpts.verseRef ? { verseRef: nextOpts.verseRef } : {}) }, params, profile.transforms ?? []);
    })() : undefined;
    const initial = { ...profile.read(verse.text, readingInput(verse, boundaries), opts),
      ...(opts.verseRef ? { verseRef: opts.verseRef } : {}), ...(opts.nextSurah !== undefined ? { nextSurah: opts.nextSurah } : {}),
      ...(following ? { following } : {}), saktAfterWord: new Set(sakt) };
    const preceding = opts.precedingText && !opts.startFresh && opts.verseRef?.ayah !== 1 ? (() => {
      const previousVerse = tokenize(opts.precedingText!, { profile: profile.inputProfile });
      const { alignedSourceWords: _aligned, alignedFollowingWords: _next, alignedPrecedingWords, followingText: _following, precedingText: _preceding, stopAt: _stop, verseRef: _ref, ...remaining } = opts;
      const previousOpts: AnnotateOptions = { ...remaining, startFresh: false,
        ...(alignedPrecedingWords ? { alignedSourceWords: alignedPrecedingWords } : {}),
        ...(opts.verseRef && opts.verseRef.ayah > 1 ? { verseRef: { surah: opts.verseRef.surah, ayah: opts.verseRef.ayah - 1 } } : {}) };
      const previous = (profile.readPreceding ?? profile.read)(previousVerse.text, readingInput(previousVerse, boundariesFor(previousVerse, {}, "continue")), previousOpts);
      const previousSakt = previousOpts.verseRef ? params.saktSites.filter((site) => site.surah === previousOpts.verseRef!.surah && site.ayah === previousOpts.verseRef!.ayah).map((site) => site.afterWord) : [];
      const connected = crossVerseJunction({ ...previous, following: initial, saktAfterWord: new Set(previousSakt),
        ...(previousOpts.verseRef ? { verseRef: previousOpts.verseRef } : {}) }, params);
      return applyReadingPasses(openingMimJunction(connected, params), params, profile.transforms ?? []);
    })() : undefined;
    // A predecessor's cross-word transforms may change the first sound of
    // this verse (for example, the second of two hamzahs). Carry those
    // resolved sounds into this verse while keeping their local origins.
    const contextual = preceding?.following ? { ...initial, items: preceding.following.items } : initial;
    const connected = crossVerseJunction({ ...contextual, ...(preceding ? { preceding } : {}) }, params);
    const reading = applyReadingPasses(openingMimJunction(connected, params), params, profile.transforms ?? []);
    return applyRulePasses(reading, params, profile.passes).sort((a, b) => a.range[0] - b.range[0] || a.range[1] - b.range[1]);
  });
}

/** The ordinary rule families, independent of the spelling reader. A profile
 * can add lexical families or supply a different merger table as needed. */
export function sharedRulePasses(pairs: readonly MergerPair[]): readonly RulePass[] { return [
    istilaa, articleRules, waslRules, maddRules, linRules, raRules, silenceRules, jalalahRules, stopRules, openingRules, articulationRules, saktRules, taamannaRules,
    (reading) => { const result = nasalAnalysis(reading); return [...result.annotations, ...ghunnah(reading, result.mergedTargets)]; },
    (reading) => { const result = mergerRules(reading, pairs); return [...result.annotations, ...qalqalah(reading, result.consumed)]; },
]; }

const HAFS_PROFILE: SharedProfile = {
  inputProfile: "tanzil", read: (text, input) => resolveReading(text, input),
  transforms: [hafsSalasilStop, (reading) => withHaKinayah(reading, HAFS_HA_POLICY),
    (reading, params) => withMimJam(reading, { ...params, mimJam: "sukun" }, PRONOMINAL_MIM),
    withFeminineOpenTaStop, stopPerformance, taamannaReading, (reading) => withMergerPartners(reading, HAFS_MERGER_PAIRS)],
  passes: sharedRulePasses(HAFS_MERGER_PAIRS),
};

/** Experimental Ḥafṣ configuration, not a replacement for the Ḥafṣ engine. */
export function annotateShared(verse: TokenizedVerse, opts: AnnotateOptions = {}): Annotation[] {
  if (opts.riwayah && opts.riwayah.id !== HAFS_SHATIBIYYAH.id)
    throw new RangeError("Use an explicitly configured shared profile for other recitations");
  return annotateWithProfile(verse, opts, HAFS_PROFILE);
}
