import { ALEF_HAMZA_ABOVE, DAL, DAD, FEH, HEH, JEEM, LAM, NOON, QAF, REH, SAD, SMALL_WAW, TEH, WAW, WAW_HAMZA, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { HaKinayahPolicy } from "../common/ha-kinayah.js";
import type { Reading, ReadingItem, SoundOrigin } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";
import { isFunctionWordPronominalHa } from "../common/pronominal-ha.js";
import { isPossessiveHa } from "../common/possessive-ha.js";
import { isKnownRootHa } from "../common/root-ha.js";

type Site = Extract<FarshEntry<"qasr" | "sila">, { readonly surah: number }> & {
  readonly bases: readonly number[];
  readonly vowel: Vowel;
};
const fixed = [{ name: "qaṣr", option: "qasr" }] as const;
const optional = [{ name: "qaṣr", option: "qasr" }, { name: "ṣilah", option: "sila" }] as const;
/** Al-Wāfī on Shāṭibiyyah 160–167. Positions use Qālūn's own verse count. */
export const QALUN_HA_WORDS: readonly Site[] = [
  ...[7, 15].map((word): Site => ({ surah: 3, ayah: 74, word, bases: [YEH, WAW_HAMZA, DAL, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [160, 163] })),
  ...[14, 20].map((word): Site => ({ surah: 3, ayah: 145, word, bases: [NOON, WAW_HAMZA, TEH, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [160, 163] })),
  { surah: 4, ayah: 114, word: 13, bases: [NOON, WAW, LAM, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [160, 163] },
  { surah: 4, ayah: 114, word: 16, bases: [WAW, NOON, SAD, LAM, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [160, 163] },
  { surah: 20, ayah: 74, word: 1, bases: [YEH, ALEF_HAMZA_ABOVE, TEH, HEH], vowel: "kasra", parameter: "yatihiHa", readings: optional, poemLines: [162, 163] },
  { surah: 24, ayah: 50, word: 6, bases: [WAW, YEH, TEH, QAF, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [161, 163] },
  { surah: 27, ayah: 28, word: 3, bases: [FEH, ALEF_HAMZA_ABOVE, LAM, QAF, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [161, 163] },
  { surah: 39, ayah: 8, word: 12, bases: [YEH, REH, DAD, HEH], vowel: "damma", parameter: "fixed", readings: fixed, poemLines: [164] },
  { surah: 42, ayah: 18, word: 14, bases: [NOON, WAW_HAMZA, TEH, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [160, 163] },
  { surah: 7, ayah: 110, word: 1, bases: [ALEF_HAMZA_ABOVE, REH, JEEM, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [166, 167] },
  { surah: 26, ayah: 35, word: 1, bases: [ALEF_HAMZA_ABOVE, REH, JEEM, HEH], vowel: "kasra", parameter: "fixed", readings: fixed, poemLines: [166, 167] },
];

/** Al-Wāfī on 164–165 confirms ṣilah in the two Zilzāl words and the
 * comparable word in al-Balad. Indices use this corpus's own count. */
export const QALUN_YARAHU = [
  { surah: 90, ayah: 7, word: 3 }, { surah: 99, ayah: 8, word: 5 }, { surah: 99, ayah: 9, word: 5 },
] as const;

export function qalunYarahuWord(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if ((positions.length !== 3 && positions.length !== 4) || positions[0]?.base !== YEH || positions[1]?.base !== REH ||
      positions[2]?.base !== HEH || positions.length === 4 && positions[3]?.base !== SMALL_WAW) return undefined;
  const normalized = positions.map((p, i) => i === 0 || i === 1 ? { ...p, vowel: "fatha" as const, shadda: false } :
    i === 2 ? { ...p, vowel: "damma" as const, shadda: false } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}

export function qalunHaWord(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => i === positions.length - 1 ? { ...p, vowel: site.vowel, tanwin: null, shadda: false, silent: null } :
    i === 0 ? { ...p, shadda: false } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}

export function qalunHaPolicy(params: RiwayahParams): HaKinayahPolicy {
  const matches = (reading: Reading, word: number, bases: readonly number[]) => bases.every((base, letter) =>
    reading.items.some((item) => "origin" in item && item.origin.word === word && item.origin.letter === letter &&
      (item.kind === "consonant" ? (item.sourceBase ?? item.base) === base : item.kind === "hamzah" && item.base === base)));
  const locate = (origin: SoundOrigin, reading: Reading) => QALUN_HA_WORDS.find((site) => site.surah === reading.verseRef?.surah &&
    site.ayah === reading.verseRef.ayah && site.word === origin.word && site.bases.length - 1 === origin.letter && matches(reading, origin.word, site.bases));
  const yarahu = (origin: SoundOrigin, reading: Reading) => origin.letter === 2 && QALUN_YARAHU.some((site) =>
    site.surah === reading.verseRef?.surah && site.ayah === reading.verseRef?.ayah && site.word === origin.word) &&
    matches(reading, origin.word, [YEH, REH, HEH]);
  return {
    stopApproach: params.stopHaKinayah ?? "restricted",
    isKinayah: (origin, reading) => !!locate(origin, reading) || yarahu(origin, reading) ||
      isFunctionWordPronominalHa(origin, reading) || isPossessiveHa(origin, reading),
    isRootHa: isKnownRootHa,
    treatment: (origin, reading) => locate(origin, reading) ? "qasr" : "regular",
    choice: (origin, reading) => {
      const site = locate(origin, reading);
      if (!site || site.parameter !== "yatihiHa") return undefined;
      const selected = params.yatihiHa ?? "qasr";
      if (selected !== "qasr" && selected !== "sila") throw new RangeError("Unsupported yaʾtihi hāʾ reading");
      return { selected, options: ["qasr", "sila"] };
    },
    poemLines: (origin, reading) => locate(origin, reading)?.poemLines ?? (yarahu(origin, reading) ? [164, 165] : undefined),
  };
}
