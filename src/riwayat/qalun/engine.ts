import type { Annotation } from "../../annotation.js";
import { QALUN } from "../../riwayah.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { annotateWithProfile, recitationOutput, type SharedAnnotateOptions, type SharedProfile } from "../common/core.js";
import { withMimJam, mimJamRules } from "../common/mim-jam.js";
import { PRONOMINAL_MIM } from "../common/plural-mim.js";
import { withHaKinayah, haKinayahRules } from "../common/ha-kinayah.js";
import { withInWordHamzas, inWordHamzaRules } from "../common/inword-hamza.js";
import { withCrossHamzas, crossHamzaRules } from "../common/cross-hamza.js";
import { withInclinations, inclinationRules } from "../common/inclination.js";
import { withSpecialMergers } from "../common/special-mergers.js";
import { withMergerPartners } from "../common/merger-reading.js";
import { taamannaReading } from "../common/taamanna.js";
import { silenceHaJunction } from "../common/silence-ha.js";
import { stopPerformance } from "../common/stop-performance.js";
import { lexicalRules } from "../common/lexical-readings.js";
import { interrogativeWasl, vowelPerformances } from "./performance.js";
import { qalunReading } from "./reading.js";
import { qalunAnaReading, qalunAnaRules } from "./ana.js";
import { qalunInWordHamzaPolicy } from "./inword-hamza.js";
import { qalunCrossHamzaPolicy } from "./cross-hamza.js";
import { qalunInclinationPolicy } from "./inclination.js";
import { qalunHaPolicy } from "./ha-kinayah.js";
import { QALUN_SPECIAL_MERGERS } from "./farsh.js";
import { qalunSurahJoin } from "./surah-join.js";
import { QALUN_MERGER_PAIRS } from "./mergers.js";
import { withHadihiSila } from "../common/demonstrative-ha.js";
import { withFeminineOpenTaStop } from "../common/open-ta.js";
import { clearConsonantRules } from "../common/clear-consonants.js";
import { qalunClearConsonants } from "./clear-consonants.js";
import { withQalunNakhluqkum } from "./nakhluqkum.js";
import { withYaat } from "../common/yaat.js";
import { qalunMaiYaPolicy, qalunOrdinaryPossessiveYa } from "./ordinary-possessive-ya.js";

/** Experimental composition; unsupported lexical readings remain explicit
 * in the reader and must not be treated as established. */
export const QALUN_PROFILE: SharedProfile = {
  inputProfile: "kfgqpc",
  read: qalunReading,
  transforms: [
    interrogativeWasl, vowelPerformances,
    (reading, params) => withMimJam(reading, params, PRONOMINAL_MIM),
    (reading, params) => withHaKinayah(reading, qalunHaPolicy(params)),
    withHadihiSila,
    withFeminineOpenTaStop,
    (reading, params) => withYaat(reading, params, qalunMaiYaPolicy),
    (reading, params) => withYaat(reading, params, qalunOrdinaryPossessiveYa),
    stopPerformance, taamannaReading, silenceHaJunction,
    (reading, params) => withInWordHamzas(reading, params, qalunInWordHamzaPolicy),
    (reading, params) => withCrossHamzas(reading, params, qalunCrossHamzaPolicy),
    qalunAnaReading,
    (reading, params) => withInclinations(reading, qalunInclinationPolicy(params)),
    (reading, params) => withSpecialMergers(reading, params, QALUN_SPECIAL_MERGERS),
    withQalunNakhluqkum,
    (reading, params) => withMergerPartners(reading, QALUN_MERGER_PAIRS, params),
  ],
  ...recitationOutput(QALUN_MERGER_PAIRS, [mimJamRules, haKinayahRules, inWordHamzaRules, crossHamzaRules,
    qalunAnaRules, inclinationRules, lexicalRules, qalunSurahJoin, (reading) => clearConsonantRules(reading, qalunClearConsonants)]),
};

export function annotateQalunPartial(verse: TokenizedVerse, opts: SharedAnnotateOptions = {}): Annotation[] {
  const params = opts.riwayah ?? QALUN;
  if (params.id !== QALUN.id) throw new RangeError("Qālūn profile requires Qālūn parameters");
  if (![2, 4].includes(params.maddMunfasil) || params.maddMuttasil !== 4 || params.maddLazim !== 6)
    throw new RangeError("Qālūn requires munfaṣil 2 or 4, muttaṣil 4 and lāzim 6");
  if (params.surahBoundary && params.surahBoundary !== "basmalah") throw new RangeError("Qālūn separates ordinary sūrahs with the basmalah");
  if ((params.noonYasin && params.noonYasin !== "izhar") || (params.noonQalam && params.noonQalam !== "izhar"))
    throw new RangeError("Qālūn reads the opening nūn clearly in both sūrahs");
  if (params.feminineOpenTaStop && params.feminineOpenTaStop !== "ta") throw new RangeError("Qālūn retains the open feminine tāʾ at a stop");
  return annotateWithProfile(verse, { ...opts, riwayah: params }, QALUN_PROFILE);
}
