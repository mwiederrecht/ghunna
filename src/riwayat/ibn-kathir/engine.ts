import type { Annotation } from "../../annotation.js";
import { BAZZI, QUNBUL, type RiwayahParams } from "../../riwayah.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { clearConsonantRules } from "../common/clear-consonants.js";
import { annotateWithProfile, recitationOutput, type SharedAnnotateOptions, type SharedProfile } from "../common/core.js";
import { crossHamzaRules, withCrossHamzas } from "../common/cross-hamza.js";
import { withHadihiSila } from "../common/demonstrative-ha.js";
import { haKinayahRules, withHaKinayah } from "../common/ha-kinayah.js";
import { inWordHamzaRules, withInWordHamzas } from "../common/inword-hamza.js";
import { interrogativeWasl } from "../common/interrogative-wasl.js";
import { lexicalRules } from "../common/lexical-readings.js";
import { withMergerPartners } from "../common/merger-reading.js";
import { mimJamRules, withMimJam } from "../common/mim-jam.js";
import { withNakhluqkum } from "../common/nakhluqkum.js";
import { withFeminineOpenTaStop } from "../common/open-ta.js";
import { openingMimRules } from "../common/opening-rules.js";
import { raRules } from "../common/ra.js";
import { rootHaStops } from "../common/root-ha-stop.js";
import { silenceHaJunction } from "../common/silence-ha.js";
import { waslRules } from "../common/wasl.js";
import { withSpecialMergers } from "../common/special-mergers.js";
import { stopPerformance } from "../common/stop-performance.js";
import { taamannaReading } from "../common/taamanna.js";
import { crossPolicy, inWordPolicy, joinedWaw } from "./hamzas.js";
import { allaiYaisna, clearConsonants, doubledNunLinRules, hadhihiStop, IBN_KATHIR_MIM, ibnKathirHaPolicy, ibnKathirSurahJoin, joiningVowels, ismuStart, MERGER_PAIRS, mergedSakinStop, namedTashil, openTaStop, raStops, SPECIAL_MERGERS, wordEnd } from "./junctions.js";
import type { Transmitter } from "./lexical.js";
import { explained, joinedWays } from "./explanations.js";
import { checkOptions, linStop } from "./options.js";
import { ibnKathirReader } from "./reading.js";

const profile = (reader: Transmitter, params: RiwayahParams): SharedProfile => {
  const output = recitationOutput(MERGER_PAIRS, [mimJamRules, hadhihiStop(haKinayahRules), inWordHamzaRules, crossHamzaRules, lexicalRules, doubledNunLinRules,
    ibnKathirSurahJoin, openingMimRules, (reading) => clearConsonantRules(reading, clearConsonants)]);
  return {
    inputProfile: "kfgqpc",
    read: ibnKathirReader(reader, params),
    transforms: [
      interrogativeWasl, namedTashil, wordEnd, ismuStart(reader),
      (reading, chosen) => withMimJam(reading, chosen, IBN_KATHIR_MIM),
      (reading, chosen) => withHaKinayah(reading, ibnKathirHaPolicy(reader)(chosen)),
      withHadihiSila, rootHaStops, withFeminineOpenTaStop, openTaStop(reader),
      mergedSakinStop, stopPerformance, taamannaReading, silenceHaJunction,
      (reading, chosen) => withInWordHamzas(reading, chosen, inWordPolicy),
      joinedWaw(reader),
      (reading, chosen) => withCrossHamzas(reading, chosen, crossPolicy(reader)),
      (reading, chosen) => withSpecialMergers(reading, chosen, SPECIAL_MERGERS[reader]),
      allaiYaisna(reader), withNakhluqkum,
      (reading, chosen) => withMergerPartners(reading, MERGER_PAIRS, chosen),
    ],
    ...output, passes: output.passes.map((pass) => pass === raRules ? raStops(reader, pass) : pass === waslRules ? joiningVowels(pass) : pass), label: (annotations, chosen) => joinedWays(output.label!(annotations, chosen)).map((entry) => explained(entry, chosen)),
  };
};
export const BAZZI_PROFILE = profile("bazzi", BAZZI), QUNBUL_PROFILE = profile("qunbul", QUNBUL);

const annotator = (reader: Transmitter, own: RiwayahParams, shared: SharedProfile) =>
  (verse: TokenizedVerse, opts: SharedAnnotateOptions = {}): Annotation[] => {
    const params = opts.riwayah ?? own;
    if (params.id !== own.id) throw new RangeError(`${own.name.english} needs its own parameters`);
    checkOptions(reader, params);
    // 100–102: the basmalah also stands between al-Nās and al-Fātiḥah.
    if (opts.verseRef?.surah === 114 && opts.verseRef.ayah === 7 && opts.nextSurah === undefined) opts = { ...opts, nextSurah: 1 };
    return annotateWithProfile(verse, { ...opts, riwayah: { ...params, maddLinStop: linStop(params) } }, shared);
  };
/** Experimental, as the other recitations on the shared core. */
export const annotateBazziPartial = annotator("bazzi", BAZZI, BAZZI_PROFILE);
export const annotateQunbulPartial = annotator("qunbul", QUNBUL, QUNBUL_PROFILE);
