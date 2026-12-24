import { AIN, BEH, DAL, HEH, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, TAH, TEH, THAL, THEH, YEH, ZAH } from "../../chars.js";
import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { ClearConsonantPolicy } from "../common/clear-consonants.js";
import { clearInDispute } from "../common/disputed-mergers.js";
import type { HaKinayahPolicy } from "../common/ha-kinayah.js";
import type { MergerPair } from "../common/mergers.js";
import type { Reading, ReadingItem, ReadingPass } from "../common/phonology.js";
import { PRONOMINAL_MIM } from "../common/plural-mim.js";
import type { MimJamPolicy } from "../common/mim-jam.js";
import { isPronominalHa } from "../common/pronominal-ha.js";
import { emitRule, nextConsonant } from "../common/reading-rules.js";
import { isKnownRootHa } from "../common/root-ha.js";
import type { SpecialMergerSite } from "../common/special-mergers.js";
import { surahJoinPass } from "../common/surah-join.js";
import { ALLAI_YAISNA } from "./allai.js";
import { doubledTa } from "./doubled-ta.js";
import type { Transmitter } from "./lexical.js";
import { chosen, waysOf } from "./options.js";
import { HAYHAT_SITES, OPEN_TA_SITES } from "./stops.js";
import { kufanSite } from "./verses.js";

const siteOf = (reader: Transmitter, reading: Reading, word: number) =>
  reading.verseRef && reading.verseRef.ayah > 0 ? kufanSite(reader, reading.verseRef.surah, reading.verseRef.ayah, word).site : undefined;

/** 158–167. The link of the hāʾ also follows a sākin letter. In ʿanhu
 * ttalahhā it meets al-Bazzī's doubled tāʾ and stays (533). */
export const ibnKathirHaPolicy = (reader: Transmitter) => (params: RiwayahParams): HaKinayahPolicy => ({
  linkAfterSakin: true, stopApproach: params.stopHaKinayah ?? "restricted",
  isKinayah: isPronominalHa, isRootHa: isKnownRootHa,
  treatment: (origin, reading) => doubledTa(reader, siteOf(reader, reading, origin.word + 1) ?? "", false)?.keepsLink ? "sila" : "regular",
});
export const IBN_KATHIR_MIM: MimJamPolicy = { ...PRONOMINAL_MIM, options: ["sila"], poemLines: [111] };

/** 276–285. What all readers merge, and the two places of 284–285. */
export const MERGER_PAIRS: readonly MergerPair[] = [
  ...[[TEH, TAH], [TAH, TEH], [TEH, DAL], [DAL, TEH], [THAL, ZAH]].map(([first, second]): MergerPair => ({ first: first!, second: second!, rule: "idgham-mutajanisayn" })),
  ...[[BEH, MEEM], [THEH, THAL]].map(([first, second]): MergerPair => ({ first: first!, second: second!, rule: "idgham-mutajanisayn", poemLines: [284, 285],
    applies: (reading, at) => Object.values(SPECIAL_MERGERS).flat().some((site) => site.first === first && site.surah === reading.verseRef?.surah && site.ayah === reading.verseRef.ayah && site.word === at.word) })),
  ...[[LAM, REH], [QAF, KAF]].map(([first, second]): MergerPair => ({ first: first!, second: second!, rule: "idgham-mutaqaribayn" })),
];
const clear = { name: "iẓhār", option: "izhar" } as const, merged = { name: "idghām", option: "idgham" } as const;
const places = (irkab: SpecialMergerSite["readings"]): SpecialMergerSite[] => [
  { surah: 7, ayah: 176, word: 19, first: THEH, second: THAL, parameter: "yalhath", readings: [clear], poemLines: [284] },
  { surah: 11, ayah: 42, word: 13, first: BEH, second: MEEM, parameter: "irkab", readings: irkab, poemLines: [284, 285] },
];
/** In the Meccan count. Yalhath is clear for both (284). */
export const SPECIAL_MERGERS: Readonly<Record<Transmitter, SpecialMergerSite[]>> = { bazzi: places([clear, merged]), qunbul: places([merged]) };

/** 259–285. Ibn Kathīr keeps the disputed meetings of the shared table clear,
 * and three more: akhadhtu and ittakhadhtu in all their persons (283), and on
 * this road the jussive yuʿadhdhib man (285). */
const disputed = clearInDispute("Ibn Kathīr", "Ibn Kathīr");
export const clearConsonants: ClearConsonantPolicy = (reading, first, second) => {
  const letters = reading.items.flatMap((item): number[] => item.kind === "consonant" && item.origin.word === first.origin.word ? [item.base] : []);
  const before = letters[letters.lastIndexOf(first.base) - 1];
  if (first.base === THAL && second.base === TEH && second.origin.word === first.origin.word && before === KHAH)
    return { poemLines: [283], description: "Ibn Kathīr reads the dhāl clearly before the tāʾ in akhadhta and ittakhadhta" };
  if (first.base === BEH && second.base === MEEM && letters.length >= 4 && [YEH, AIN, THAL, BEH].every((base, k) => letters[letters.length - 4 + k] === base))
    return { poemLines: [285], description: "Ibn Kathīr reads the jussive bāʾ of yuʿadhdhib clearly before the mīm on this road" };
  return disputed(reading, first, second);
};

/** 131 with 965–966: al-Bazzī's sākin yāʾ before yaʾisna. */
export const allaiYaisna = (reader: Transmitter): ReadingPass => (reading, params) => {
  if (reader !== "bazzi" || reading.verseRef?.surah !== 65) return reading;
  const at = reading.items.findIndex((item) => item.kind === "consonant" && item.base === YEH && !!item.sakin && ALLAI_YAISNA.sites.has(siteOf(reader, reading, item.origin.word) ?? ""));
  const first = reading.items[at], next = at < 0 ? undefined : nextConsonant(reading, at);
  if (first?.kind !== "consonant" || !next || next.sound.kind !== "consonant" || next.sound.base !== YEH) return reading;
  return { ...reading, mergerChoices: [...reading.mergerChoices ?? [], { first: first.origin, second: next.sound.origin,
    selected: chosen(reader, params, "allaiYaisna") as "izhar" | "idgham", options: ["izhar", "idgham"], poemLines: [131, 965, 966] }] };
};

/** 100–107. The basmalah between two sūrahs, and never before Barāʾah. */
export const ibnKathirSurahJoin = surahJoinPass({ regular: ["basmalah"], beforeBaraa: ["waqf", "sakt", "wasl"], poemLines: [100, 105, 107] });

/** 376–380. Feminine tāʾs written open that the shared list does not hold:
 * the words Ibn Kathīr reads in the singular, ghayābat, yā abat, and for
 * al-Bazzī hayhāt. */
const HAMZA_KEY = -1;
const ABAT = [YEH, HAMZA_KEY, BEH, TEH];
export const openTaStop = (reader: Transmitter): ReadingPass => (reading) => ({ ...reading, items: reading.items.map((item): ReadingItem => {
  if (item.kind !== "consonant" || item.base !== TEH || !item.stopTail) return item;
  const site = siteOf(reader, reading, item.origin.word) ?? "";
  const abat = () => { const word = reading.items.flatMap((x): number[] => !("origin" in x) || x.origin.word !== item.origin.word ? [] : x.kind === "hamzah" ? [HAMZA_KEY] : x.kind === "consonant" ? [x.base] : []);
    return word.length === ABAT.length && ABAT.every((base, i) => base === word[i]) && item.sourceVowel === "kasra"; };
  return OPEN_TA_SITES.has(site) || reader === "bazzi" && HAYHAT_SITES.has(site) || abat() ? { ...item, base: HEH, feminineOpenTaStop: "ha" } : item;
}) });

const softened = (item: Extract<ReadingItem, { kind: "hamzah" }>): ReadingItem => ({ ...item, state: "softened" });
/** Hamzahs that a word reading softens (509, 965). At a stop al-lāʾī keeps a
 * trace of its kasrah with the softened hamzah. */
export const namedTashil: ReadingPass = (reading) => {
  const chosenSites = (reading.lexicalChoices ?? []).filter((choice) => choice.rule === "tashil-hamzah" && choice.selected !== "tahqiq");
  if (!chosenSites.length) return reading;
  return { ...reading, items: reading.items.flatMap((item): ReadingItem[] => {
    if (item.kind !== "hamzah" || !chosenSites.some((choice) => choice.origin.word === item.origin.word && choice.origin.letter === item.origin.letter)) return [item];
    if (!item.stopTail) return [softened(item)];
    const { stopTail: _tail, ...sound } = item;
    return [{ ...sound, state: "softened", vowel: "kasra", stopMethod: "rawm" }, { kind: "vowel", origin: item.origin, vowel: "kasra", length: "short", intensity: "rawm" }];
  }) };
};

/** 177 with 593: a sākin yāʾ after fatḥah before the doubled nūn of the two
 * duals hātaynni and alladhaynni. */
export function doubledNunLinRules(reading: Reading, params: RiwayahParams): Annotation[] {
  return reading.items.flatMap((item, index): Annotation[] => {
    if (item.kind !== "consonant" || item.base !== YEH || !item.sakin || item.opening) return [];
    const next = nextConsonant(reading, index), before = reading.items[index - 1];
    if (!next || next.external || next.sound.kind !== "consonant" || next.sound.base !== NOON || !next.sound.geminated || next.sound.origin.word !== item.origin.word || before?.kind !== "vowel" || before.vowel !== "fatha") return [];
    const annotation = emitRule(reading, "madd-lin", item.origin, next.sound.origin.range[1], NOON);
    annotation.derivation = "the sākin yāʾ after fatḥah stands before a doubled nūn: six counts for the fixed sukūn, four, or two";
    annotation.citation = { text: "shatibiyyah", lines: [177, 593] };
    annotation.counts = params.doubledNunLin ?? 6;
    annotation.waqfDependent = false;
    annotation.wajh = { selected: String(annotation.counts), options: waysOf("bazzi", "doubledNunLin").map(String) };
    return [annotation];
  });
}

