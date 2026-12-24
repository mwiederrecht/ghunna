import type { Annotation } from "../../annotation.js";
import { DURI_ABU_AMR, SUSI, type RiwayahParams } from "../../riwayah.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { annotateWithProfile, recitationOutput, type SharedAnnotateOptions, type SharedProfile } from "../common/core.js";
import { crossHamzaRules, withCrossHamzas } from "../common/cross-hamza.js";
import { withHadihiSila } from "../common/demonstrative-ha.js";
import { haKinayahRules, withHaKinayah } from "../common/ha-kinayah.js";
import { inclinationRules } from "../common/inclination.js";
import { inWordHamzaRules, withInWordHamzas } from "../common/inword-hamza.js";
import { openingMimRules } from "../common/opening-rules.js";
import { lexicalRules } from "../common/lexical-readings.js";
import { withMergerPartners } from "../common/merger-reading.js";
import { mimJamRules, withMimJam } from "../common/mim-jam.js";
import { withFeminineOpenTaStop } from "../common/open-ta.js";
import { silenceHaJunction } from "../common/silence-ha.js";
import { stopPerformance } from "../common/stop-performance.js";
import { surahJoinPass } from "../common/surah-join.js";
import { taamannaReading } from "../common/taamanna.js";
import { rootHaStops } from "../common/root-ha-stop.js";
import { abuAmrHaPolicy } from "./ha-policy.js";
import { withNakhluqkum } from "../common/nakhluqkum.js";
import { clearConsonantRules } from "../common/clear-consonants.js";
import { ABU_AMR_MERGERS, clearConsonants, crossHamzas, interrogativeWasl, inWordHamzas, mimPolicy, ownAlifAtStop, raLamChoice, waslHamza, withAbuAmrGreatMergers, withAbuAmrInclinations } from "./policies.js";
import { abuAmrReading } from "./reading.js";
import { explained } from "./explanations.js";
import { scriptStops } from "./script-stops.js";
import type { Transmitter } from "./word-readings.js";

/** 100 to 107: a pause without breath, a direct join or the basmalah between
 * two surahs, and never the basmalah before al-Tawbah. */
const surahJoin = surahJoinPass({ regular: ["sakt", "wasl", "basmalah"], beforeBaraa: ["waqf", "sakt", "wasl"], poemLines: [100, 101, 102] });

function profile(who: Transmitter, own: RiwayahParams): SharedProfile {
  return {
    inputProfile: "kfgqpc",
    read: abuAmrReading(who, own),
    transforms: [
      interrogativeWasl,
      ...(who === "susi" ? [waslHamza] : []),
      (reading, params) => withMimJam(reading, params, mimPolicy),
      (reading, params) => withHaKinayah(reading, abuAmrHaPolicy(params)),
      withHadihiSila, scriptStops, withFeminineOpenTaStop, rootHaStops, stopPerformance, taamannaReading, silenceHaJunction,
      // The merger looks at the word before the changes that follow, and the
      // inclination stays although the kasra behind it is lost (154).
      (reading, params) => withAbuAmrInclinations(who, reading, params),
      ownAlifAtStop,
      (reading, params) => withInWordHamzas(reading, params, inWordHamzas),
      (reading, params) => withCrossHamzas(reading, params, crossHamzas(who)),
      (reading, params) => withAbuAmrGreatMergers(who, reading, params),
      // Whoever has the great merger merges the qaf of nakhluqkum whole (al-Nashr II 20).
      ...(who === "duri" ? [withNakhluqkum] : []),
      (reading, params) => raLamChoice(who, reading, params),
      (reading, params) => withMergerPartners(reading, ABU_AMR_MERGERS, params),
    ],
    ...explained(recitationOutput(ABU_AMR_MERGERS, [mimJamRules, haKinayahRules, inWordHamzaRules, crossHamzaRules, inclinationRules, lexicalRules, surahJoin, openingMimRules, (reading) => clearConsonantRules(reading, clearConsonants)])),
  };
}
/** Every choice that is open to a caller, the preferred way first where the
 * parameter is left out. The page in docs/riwayat has the lines of each. */
export const ABU_AMR_OPTIONS = {
  both: {
    interrogativeWasl: ["ibdal", "tashil"], dammaHamzaFasl: ["no-fasl", "fasl"], maddBeforeChangedHamza: [2, 4], differentHamzaDammKasr: ["tashil", "ibdal"],
    allai: ["ibdal", "tashil"], laiYaisna: ["izhar", "idgham"], ulaStart: ["original", "wasl-naql", "lam-naql"], bushraya: ["fath", "imala", "taqlil"],
    nimma: ["ikhtilas", "sukun"], taamanna: ["ishmam", "ikhtilas"], akramani: ["hadhf", "ithbat"], ataniStop: ["ithbat", "hadhf"], maliyahHa: ["sakt", "idgham"],
    manTagha: ["fath", "taqlil"], tatraStop: ["fath", "imala"], kiltaStop: ["fath", "taqlil"], maLiStop: ["ma", "lam"], waykaannaStop: ["whole", "kaf"],
    maddArid: [6, 4, 2], maddLinStop: [6, 4, "qasr"], maddMuttasilStop: [6, 4], fawatihAyn: [6, 4], openingMimNaql: [6, 2],
    raFirq: ["tarqiq", "tafkhim"], raMisrStop: ["tafkhim", "tarqiq"], raQitrStop: ["tarqiq", "tafkhim"], raZaidahStop: ["tarqiq", "tafkhim"],
    stopVowel: ["sukun", "rawm", "ishmam"], stopHaKinayah: ["restricted", "allow-all"], surahBoundary: ["sakt", "wasl", "basmalah"], beforeBaraa: ["waqf", "sakt", "wasl"],
  },
  duri: { maddMunfasil: [2, 4], haAntum: [2, 4], yardahuHa: ["sukun", "sila"], barikum: ["sukun", "ikhtilas"], raLam: ["idgham", "izhar"], nakhluqkum: ["complete", "partial"] },
  susi: { maddMunfasil: [2], haAntum: [2], bashshirIbad: ["hadhf", "fath"], greatMergerVowel: ["sukun", "ishmam", "rawm"], greatMergerNamed: ["idgham", "izhar"],
    raBeforeSakin: ["imala", "fath"], jalalahAfterImala: ["tafkhim", "tarqiq"] },
} as const satisfies Record<string, Partial<{ readonly [K in keyof RiwayahParams]: readonly NonNullable<RiwayahParams[K]>[] }>>;

const FIXED = ["waslSakinVowel", "mimJam", "saadDhikr", "noonYasin", "noonQalam", "feminineOpenTaStop"] as const satisfies readonly (keyof RiwayahParams)[];
export const PROFILES = { duri: profile("duri", DURI_ABU_AMR), susi: profile("susi", SUSI) };

function check(params: RiwayahParams, own: RiwayahParams, who: Transmitter): void {
  const name = who === "duri" ? "Al-Dūrī" : "Al-Sūsī", munfasil = who === "duri" ? [2, 4] : [2];
  if (params.id !== own.id) throw new RangeError(`${name}'s profile requires ${name}'s parameters`);
  // What Abu Amr reads in one way only is not open to choice.
  for (const key of FIXED) if (params[key] !== own[key]) throw new RangeError(`${name} has only one way for ${key}: ${String(own[key])}`);
  const open: Readonly<Record<string, readonly unknown[]>> = { ...ABU_AMR_OPTIONS.both, ...ABU_AMR_OPTIONS[who] };
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === own[key as keyof RiwayahParams]) continue;
    if (key in open ? key !== "maddMunfasil" && !open[key]!.includes(value) : !(key in own))
      throw new RangeError(key in open ? `${name}: ${key} must be ${open[key]!.join(" or ")}` : `${name} has no option ${key}`);
  }
  // Al-Nashr I 350: a lin letter is not longer at a stop than a long vowel.
  const lin = params.maddLinStop === "qasr" || params.maddLinStop === undefined ? 2 : params.maddLinStop;
  if (lin > (params.maddArid ?? 2)) throw new RangeError(`${name}: a līn letter of ${lin} counts at a stop does not go with a long vowel of ${params.maddArid ?? 2} (al-Nashr I 350)`);
  if (!munfasil.includes(params.maddMunfasil) || params.maddMuttasil !== 4 || params.maddLazim !== 6)
    throw new RangeError(`${name} requires munfaṣil ${munfasil.join(" or ")}, muttaṣil 4 and lāzim 6 (168–170)`);
}
const run = (who: Transmitter, own: RiwayahParams) => (verse: TokenizedVerse, opts: SharedAnnotateOptions = {}): Annotation[] => {
  const params = opts.riwayah ?? own;
  check(params, own, who);
  return annotateWithProfile(verse, { ...opts, riwayah: params }, PROFILES[who]);
};
export const annotateDuri = run("duri", DURI_ABU_AMR);
export const annotateSusi = run("susi", SUSI);
