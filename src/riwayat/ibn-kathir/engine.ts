import type { Annotation } from "../../annotation.js";
import { BAZZI, QUNBUL, type RiwayahParams } from "../../riwayah.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { clearConsonantRules } from "../common/clear-consonants.js";
import { annotateWithProfile, recitationOutput, type SharedAnnotateOptions, type SharedProfile } from "../common/core.js";
import { crossHamzaRules, withCrossHamzas } from "../common/cross-hamza.js";
import { withHadihiSila } from "../common/demonstrative-ha.js";
import { haKinayahRules, withHaKinayah } from "../common/ha-kinayah.js";
import { inWordHamzaRules, withInWordHamzas } from "../common/inword-hamza.js";
import { lexicalRules } from "../common/lexical-readings.js";
import { withMergerPartners } from "../common/merger-reading.js";
import { mimJamRules, withMimJam } from "../common/mim-jam.js";
import { withFeminineOpenTaStop } from "../common/open-ta.js";
import { silenceHaJunction } from "../common/silence-ha.js";
import { withSpecialMergers } from "../common/special-mergers.js";
import { stopPerformance } from "../common/stop-performance.js";
import { taamannaReading } from "../common/taamanna.js";
import { crossPolicy, inWordPolicy, joinedWaw } from "./hamzas.js";
import { allaiYaisna, clearConsonants, doubledNunLinRules, IBN_KATHIR_MIM, ibnKathirHaPolicy, ibnKathirSurahJoin, interrogativeArticle, MERGER_PAIRS, nakhluqkum, namedTashil, openTaStop, specialMergers } from "./junctions.js";
import type { Transmitter } from "./lexical.js";
import { checkOptions, waysOf } from "./options.js";
import { ibnKathirReader } from "./reading.js";

const profile = (reader: Transmitter, params: RiwayahParams): SharedProfile => {
  const sites = specialMergers(reader);
  const output = recitationOutput(MERGER_PAIRS, [mimJamRules, haKinayahRules, inWordHamzaRules, crossHamzaRules, lexicalRules, doubledNunLinRules,
    ibnKathirSurahJoin, (reading) => clearConsonantRules(reading, clearConsonants)]);
  return {
    inputProfile: "kfgqpc",
    read: ibnKathirReader(reader, params),
    transforms: [
      interrogativeArticle, namedTashil,
      (reading, chosen) => withMimJam(reading, chosen, IBN_KATHIR_MIM),
      (reading, chosen) => withHaKinayah(reading, ibnKathirHaPolicy(chosen)),
      withHadihiSila, withFeminineOpenTaStop, openTaStop(reader),
      stopPerformance, taamannaReading, silenceHaJunction,
      (reading, chosen) => withInWordHamzas(reading, chosen, inWordPolicy),
      joinedWaw(reader),
      (reading, chosen) => withCrossHamzas(reading, chosen, crossPolicy(reader)),
      (reading, chosen) => withSpecialMergers(reading, chosen, sites),
      allaiYaisna(reader), nakhluqkum,
      (reading, chosen) => withMergerPartners(reading, MERGER_PAIRS, chosen),
    ],
    ...output, label: (annotations, chosen) => joinedWays(output.label!(annotations, chosen)).map(preferredFirst),
  };
};
export const BAZZI_PROFILE = profile("bazzi", BAZZI), QUNBUL_PROFILE = profile("qunbul", QUNBUL);

const LENGTH_OPTIONS = { "madd-arid-lissukun": "maddArid", "madd-lin": "maddLinStop" } as const;
/** The lengths before a sukūn of stopping, in this recitation's order. */
function preferredFirst(entry: Annotation): Annotation {
  const option = LENGTH_OPTIONS[entry.rule as keyof typeof LENGTH_OPTIONS];
  if (!option || !entry.wajh || entry.wajh.options.length < 3) return entry;
  return { ...entry, wajh: { selected: entry.wajh.selected, options: waysOf("bazzi", option).map((way) => `${way === "qasr" ? 2 : way} ḥarakāt`) } };
}

/** The alif of lā in 744 has one entry, which gives its length and its ways. */
function joinedWays(annotations: readonly Annotation[]): Annotation[] {
  const ways = annotations.filter((entry) => entry.rule === "madd-munfasil" && entry.counts === undefined);
  return annotations.flatMap((entry): Annotation[] => {
    if (ways.includes(entry)) return [];
    const own = entry.rule === "madd-munfasil" ? ways.find((way) => way.range[0] === entry.range[0]) : undefined;
    return [own?.wajh ? { ...entry, wajh: own.wajh, citation: own.citation } : entry];
  });
}

const annotator = (reader: Transmitter, own: RiwayahParams, shared: SharedProfile) =>
  (verse: TokenizedVerse, opts: SharedAnnotateOptions = {}): Annotation[] => {
    const params = opts.riwayah ?? own;
    if (params.id !== own.id) throw new RangeError(`${own.name.english} needs its own parameters`);
    checkOptions(reader, params);
    return annotateWithProfile(verse, { ...opts, riwayah: params }, shared);
  };
/** Experimental, as the other recitations on the shared core. */
export const annotateBazziPartial = annotator("bazzi", BAZZI, BAZZI_PROFILE);
export const annotateQunbulPartial = annotator("qunbul", QUNBUL, QUNBUL_PROFILE);
