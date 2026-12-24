import type { Annotation } from "../../annotation.js";
import { ALEF_MAKSURA, LAM } from "../../chars.js";
import { SHUBAH, type RiwayahParams } from "../../riwayah.js";
import { tokenize, type TokenizedVerse, type Vowel } from "../../tokenizer.js";
import { clearConsonantRules } from "../common/clear-consonants.js";
import { annotateWithProfile, recitationOutput, type SharedAnnotateOptions, type SharedProfile } from "../common/core.js";
import { withHadihiSila } from "../common/demonstrative-ha.js";
import { clearInDispute } from "../common/disputed-mergers.js";
import { haKinayahRules, withHaKinayah } from "../common/ha-kinayah.js";
import { inclinationRules, withInclinations } from "../common/inclination.js";
import { interrogativeWasl } from "../common/interrogative-wasl.js";
import { lexicalRules } from "../common/lexical-readings.js";
import { withMergerPartners } from "../common/merger-reading.js";
import { withMimJam } from "../common/mim-jam.js";
import { withNakhluqkum } from "../common/nakhluqkum.js";
import { withFeminineOpenTaStop } from "../common/open-ta.js";
import type { Reading, ReadingItem } from "../common/phonology.js";
import { openingMimRules } from "../common/opening-rules.js";
import { PRONOMINAL_MIM } from "../common/plural-mim.js";
import { rootHaStops } from "../common/root-ha-stop.js";
import { silenceHaJunction } from "../common/silence-ha.js";
import { stopPerformance } from "../common/stop-performance.js";
import { surahJoinPass } from "../common/surah-join.js";
import { taamannaReading } from "../common/taamanna.js";
import { wordChoiceRules } from "../common/word-choices.js";
import { shubahInclinations, type InclinedLetter } from "./inclination.js";
import { SHUBAH_MERGER_PAIRS } from "./mergers.js";
import { SHUBAH_READER, shubahReading } from "./reading.js";

/** 928: al-aykati in 26:176 and 38:13 with the article, whose alif is not
 * written there. No word of his begins with a still lām otherwise. A start on
 * it has the connecting hamzah all the same (Ghayth al-Nafʿ on 26:176). */
function unwrittenArticle(reading: Reading): Reading {
  return { ...reading, items: reading.items.flatMap((item, i): ReadingItem[] => {
    if (item.kind !== "consonant" || item.base !== LAM || !item.sakin || item.origin.letter !== 0 || reading.items[i + 1]?.kind !== "hamzah") return [item];
    const before = reading.items[i - 1], article = { ...item, article: true };
    return before?.kind === "word-boundary" && before.stop ?
      [{ kind: "wasl", origin: item.origin, state: "realized", vowel: "fatha", startVowel: "fatha" }, article] : [article];
  }) };
}

/** Give the dotted letters of the table their sound (536, 832, 847). */
function dottedLetters(reading: Reading): Reading {
  const short = new Set((reading.vowelChoices ?? []).filter((c) => c.selected === "ikhtilas").map((c) => `${c.origin.word}:${c.origin.letter}`));
  const lips = new Set((reading.lexicalChoices ?? []).filter((c) => c.rule === "ishmam-vowel" && c.selected === "ishmam").map((c) => `${c.origin.word}:${c.origin.letter}`));
  if (!short.size && !lips.size) return reading;
  return { ...reading, items: reading.items.map((item): ReadingItem => {
    if (!("origin" in item)) return item;
    const key = `${item.origin.word}:${item.origin.letter}`;
    if (item.kind === "vowel" && item.length === "short" && short.has(key)) return { ...item, intensity: "ikhtilas" };
    return item.kind === "consonant" && lips.has(key) ? { ...item, performance: "ishmam" } : item;
  }) };
}

interface InclinedAt { readonly letters: readonly { readonly base: number }[]; readonly found: readonly InclinedLetter[] }
/** The rule knows letters and vowels; the reading knows whether the alif is
 * there, and whether the word is stopped on. */
function inclinedIn(reading: Reading): Map<number, InclinedAt> {
  const out = new Map<number, InclinedAt>();
  if (!reading.verseRef) return out;
  for (const { letters, index: word } of tokenize(reading.text, { profile: "kfgqpc" }).words) {
    const vowels = letters.map((l): { base: number; vowel: Vowel | null } => ({ base: l.base, vowel: null }));
    let stop = false, beforeStill = false;
    for (const item of reading.items) {
      if (item.kind === "word-boundary" && item.afterWord === word) stop = item.stop;
      if (!("origin" in item) || item.origin.word !== word) continue;
      if (item.kind === "vowel" && item.length === "short") vowels[item.origin.letter]!.vowel = item.vowel;
      if (item.kind === "omitted" && item.reason === "madd-before-wasl") beforeStill = true;
    }
    const found = shubahInclinations(vowels, { ...reading.verseRef, word, stop, beforeStill });
    if (found.length) out.set(word, { letters, found });
  }
  return out;
}
function withShubahInclinations(reading: Reading): Reading {
  const inclined = inclinedIn(reading);
  return withInclinations(reading, (vowel) => {
    const { word, letter } = vowel.origin, here = inclined.get(word);
    if (!here || vowel.vowel !== "fatha") return undefined;
    // An alif written on a yāʾ sounds at the small alif after it.
    const hit = here.found.find((x) => x.sound === "fatha" ? vowel.length === "short" && x.letter === letter :
      (vowel.length === "long" || vowel.opening) && letter >= x.letter && here.letters.slice(x.letter, letter).every((l) => l.base === ALEF_MAKSURA));
    return hit && { rule: "imala-kubra", selected: "imala", options: ["imala"], poemLines: hit.lines };
  });
}

/** 100, 105 to 107. */
const surahJoin = surahJoinPass({ regular: ["basmalah"], beforeBaraa: ["waqf", "sakt", "wasl"], poemLines: [100, 107] });

export const SHUBAH_PROFILE: SharedProfile = {
  inputProfile: "kfgqpc",
  read: shubahReading,
  transforms: [
    dottedLetters, unwrittenArticle, interrogativeWasl,
    (reading, params) => withMimJam(reading, { ...params, mimJam: "sukun" }, PRONOMINAL_MIM),
    (reading, params) => withHaKinayah(reading, { ...SHUBAH_READER.haPolicy(params), ...(params.stopHaKinayah ? { stopApproach: params.stopHaKinayah } : {}) }),
    rootHaStops, withHadihiSila, withFeminineOpenTaStop, stopPerformance, taamannaReading, silenceHaJunction,
    withShubahInclinations,
    withNakhluqkum,
    (reading, params) => withMergerPartners(reading, SHUBAH_MERGER_PAIRS, params),
  ],
  ...recitationOutput(SHUBAH_MERGER_PAIRS, [haKinayahRules, inclinationRules, lexicalRules, wordChoiceRules, openingMimRules, surahJoin,
    (reading) => clearConsonantRules(reading, clearInDispute("ʿĀṣim", "Shuʿbah"))]),
};

/** What can be chosen in this recitation, the preferred value first. */
export const SHUBAH_OPTIONS: Partial<Record<keyof RiwayahParams, readonly (string | number)[]>> = {
  nimma: ["ikhtilas", "sukun"], annaha: ["kasr", "fath"], bais: ["bayas", "bais"], ladunni: ["ishmam", "ikhtilas"],
  atuni: ["wasl", "qat"], munshaat: ["kasr", "fath"], unshuzu: ["damm", "kasr"],
  interrogativeWasl: ["ibdal", "tashil"], taamanna: ["ishmam", "ikhtilas"], nakhluqkum: ["complete", "partial"], maliyahHa: ["sakt", "idgham"],
  raFirq: ["tarqiq", "tafkhim"], raMisrStop: ["tafkhim", "tarqiq"], raQitrStop: ["tarqiq", "tafkhim"], raZaidahStop: ["tarqiq", "tafkhim"],
  fawatihAyn: [6, 4], openingMimNaql: [6, 2], maddArid: [6, 4, 2], maddLinStop: [6, 4, "qasr"], maddMuttasilStop: [4, 6],
  stopVowel: ["sukun", "rawm", "ishmam"], stopHaKinayah: ["restricted", "allow-all"], beforeBaraa: ["waqf", "sakt", "wasl"],
};

function check(params: RiwayahParams): void {
  if (params.id !== SHUBAH.id) throw new RangeError("Shuʿbah's profile requires Shuʿbah's parameters");
  for (const [key, value] of Object.entries(params) as [keyof RiwayahParams, unknown][]) {
    if (value === undefined || JSON.stringify(value) === JSON.stringify(SHUBAH[key])) continue;
    const allowed = SHUBAH_OPTIONS[key];
    if (!allowed) throw new RangeError(`${key} cannot be changed: al-Shāṭibiyyah gives Shuʿbah one way there, ${SHUBAH[key] === undefined ? "or the choice belongs to another recitation" : JSON.stringify(SHUBAH[key])}`);
    if (!allowed.includes(value as string | number)) throw new RangeError(`Shuʿbah has ${key} ${allowed.join(" or ")}`);
  }
  // Al-Nashr I, 360–361: six on a final hamzah counts the passing sukūn as a
  // cause, and whoever counts it lengthens before the other letters too.
  if (params.maddMuttasilStop === 6 && params.maddArid === 2)
    throw new RangeError("Six counts on a final hamzah (maddMuttasilStop) go with a lengthened maddArid, 4 or 6, not with 2 (al-Nashr I, 360–361)");
}

/** Experimental: see docs/riwayat/shubah.md. */
export function annotateShubah(verse: TokenizedVerse, opts: SharedAnnotateOptions = {}): Annotation[] {
  const params = opts.riwayah ?? SHUBAH;
  check(params);
  return annotateWithProfile(verse, { ...opts, riwayah: params }, SHUBAH_PROFILE);
}
