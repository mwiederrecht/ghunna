import { AIN, BEH, DAL, FEH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, TAH, TEH, THAL, THEH, WAW, YEH, ZAH } from "../../chars.js";
import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { ClearConsonantPolicy } from "../common/clear-consonants.js";
import { clearInDispute } from "../common/disputed-mergers.js";
import { isHadihiHa } from "../common/demonstrative-ha.js";
import type { HaKinayahPolicy } from "../common/ha-kinayah.js";
import type { MergerPair } from "../common/mergers.js";
import type { LexicalChoice, Reading, ReadingItem, ReadingPass, RulePass } from "../common/phonology.js";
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
import { HAYHAT_SITES, OPEN_TA_SITES, RA_STOP_SITES } from "./stops.js";
import { kufanSite } from "./verses.js";

const HAMZA_KEY = -1;
const siteOf = (reader: Transmitter, reading: Reading, word: number) =>
  reading.verseRef && reading.verseRef.ayah > 0 ? kufanSite(reader, reading.verseRef.surah, reading.verseRef.ayah, word).site : undefined;

/** 158–167. The link of the hāʾ also follows a sākin letter. In ʿanhu
 * ttalahhā it meets al-Bazzī's doubled tāʾ and stays (533). */
export const ibnKathirHaPolicy = (reader: Transmitter) => (params: RiwayahParams): HaKinayahPolicy => ({
  linkAfterSakin: true, stopApproach: params.stopHaKinayah ?? "restricted",
  isKinayah: isPronominalHa, isRootHa: isKnownRootHa,
  treatment: (origin, reading) => doubledTa(reader, siteOf(reader, reading, origin.word + 1) ?? "", false)?.keepsLink ? "sila" : "regular",
});
export const IBN_KATHIR_MIM: MimJamPolicy = { options: ["sila"], poemLines: [111],
  // Yudrikkumu: the kāf of the pronoun after a kāf of the verb.
  isMimJam: (origin, reading) => PRONOMINAL_MIM.isMimJam(origin, reading) || lettersOf(reading, origin.word).join() === [YEH, DAL, REH, KAF, KAF, MEEM].join() };

const lettersOf = (reading: Reading, word: number) => reading.items.flatMap((item): number[] => !("origin" in item) || item.origin.word !== word ? [] :
  item.kind === "hamzah" ? [HAMZA_KEY] : item.kind === "consonant" ? [item.sourceBase ?? item.base] : []);

/** 168: a wāw or yāʾ that loses its fatḥah at a stop is a long vowel after
 * ḍammah or kasrah of its own kind (huwa, hiya, niʿmatiya). */
export const wordEnd: ReadingPass = (reading) => ({ ...reading, items: reading.items.map((item, i): ReadingItem => {
  if (item.kind !== "consonant" || !item.stopTail) return item;
  const before = reading.items[i - 1];
  if (before?.kind === "vowel" && before.length === "short" && before.origin.word === item.origin.word && !item.geminated &&
      (item.base === WAW && before.vowel === "damma" || item.base === YEH && before.vowel === "kasra"))
    return { kind: "vowel", origin: item.origin, vowel: before.vowel, length: "long", carrier: item.base === WAW ? "waw" : "ya", stopTail: true };
  return item;
}) });

/** Biʾsa l-ismu: the lām of the article has a passing kasrah, so a start can
 * do without its hamzah. Al-Nashr 1:416 allows both and puts the hamzah
 * first. */
export const ISMU_SITES = new Set(["49:11:29"]);
export const ismuStart = (reader: Transmitter): ReadingPass => (reading, params) => {
  const choices: LexicalChoice[] = [];
  const items = reading.items.map((item, i): ReadingItem => {
    const lam = reading.items[i + 1];
    if (item.kind !== "wasl" || item.state !== "realized" || lam?.kind !== "consonant" || lam.base !== LAM || lam.sakin) return item;
    if (!ISMU_SITES.has(siteOf(reader, reading, item.origin.word) ?? "")) return item;
    const selected = params.startOnNaqlArticle ?? "hamzat-wasl";
    choices.push({ origin: item.origin, rule: "hamzat-wasl", name: { arabic: "الابتداء بالاسم", transliteration: "al-ibtidāʾ bi-l-ismu", english: "start on al-ismu" }, selected, options: ["hamzat-wasl", "lam"], poemLines: [226],
      description: selected === "lam" ? "a start on the lām itself, which has a passing kasrah: li-smu" : "a start with the hamzah of the article, pronounced with fatḥah, before the lām with its passing kasrah: ali-smu" });
    return selected === "lam" ? { ...item, state: "omitted", vowel: null } : item;
  });
  return { ...reading, items, ...(choices.length ? { lexicalChoices: [...reading.lexicalChoices ?? [], ...choices] } : {}) };
};

/** 495–498. The vowel that joins a tanwīn or another final sākin to hamzat
 * al-waṣl is not in the writing of a tanwīn, so the entry of that hamzah
 * says it: ḍammah where the next word would start with ḍammah. */
export const joiningVowels = (general: RulePass): RulePass => (reading, params) => {
  const said = new Map<number, string>();
  const note = (item: ReadingItem | undefined, wasl: ReadingItem | undefined) => {
    if (wasl?.kind === "wasl" && wasl.state === "omitted" && item?.kind === "tanwin" && item.linkingVowel) said.set(wasl.origin.range[0], item.linkingVowel);
  };
  const sounding = (items: readonly ReadingItem[]) => items.filter((item) => item.kind !== "omitted" && item.kind !== "word-boundary" && item.kind !== "verse-boundary");
  const own = sounding(reading.items), earlier = sounding(reading.preceding?.items ?? []);
  own.forEach((item, i) => note(i ? own[i - 1] : earlier.at(-1), item));
  return general(reading, params).map((entry) => {
    const vowel = said.get(entry.range[0]);
    return !vowel ? entry : { ...entry, waqfDependent: true, citation: { text: "shatibiyyah" as const, lines: [495, 496, 497, 498] },
      derivation: `this connecting hamzah is silent in connection, and the tanwīn before it is joined with ${vowel === "damma" ? "ḍammah, because a start here has ḍammah" : "kasrah"}` };
  });
};

/** The rāʾ of the named verbs at a stop (al-Nashr 2:110–111). */
export const raStops = (reader: Transmitter, general: RulePass): RulePass => (reading, params) => general(reading, params).map((entry) => {
  const ra = reading.items.find((item) => item.kind === "consonant" && item.base === REH && item.stopTail && !item.stopMethod && item.origin.range[0] === entry.range[0]);
  const ways = ra && "origin" in ra ? RA_STOP_SITES.get(siteOf(reader, reading, ra.origin.word) ?? "") : undefined;
  if (!ra || !("origin" in ra) || !ways || entry.rule !== "ra-tarqiq" && entry.rule !== "ra-tafkhim") return entry;
  const selected = ways.length > 1 ? params.raZaidahStop ?? ways[0]! : ways[0]!;
  return { ...emitRule(reading, selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", ra.origin, ra.origin.range[1]), waqfDependent: true,
    citation: { text: "shatibiyyah" as const, lines: [355, 356, 357] },
    derivation: ways.length === 1 ? "this rāʾ is light at the stop: it stands between two kasrahs, that of the nūn and its own" : `both weights of this stopped rāʾ are transmitted; here it is read ${selected === "tarqiq" ? "light, for the kasrah of the verb" : "heavy, for its passing sukūn"}`,
    ...(ways.length > 1 ? { wajh: { selected, options: [...ways] } } : {}) };
});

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
const ABAT = [YEH, HAMZA_KEY, BEH, TEH];
export const openTaStop = (reader: Transmitter): ReadingPass => (reading) => ({ ...reading, items: reading.items.map((item): ReadingItem => {
  if (item.kind !== "consonant" || item.base !== TEH || !item.stopTail) return item;
  const site = siteOf(reader, reading, item.origin.word) ?? "";
  const abat = () => { const word = reading.items.flatMap((x): number[] => !("origin" in x) || x.origin.word !== item.origin.word ? [] : x.kind === "hamzah" ? [HAMZA_KEY] : x.kind === "consonant" ? [x.base] : []);
    return word.length === ABAT.length && ABAT.every((base, i) => base === word[i]) && item.sourceVowel === "kasra"; };
  return OPEN_TA_SITES.has(site) || reader === "bazzi" && HAYHAT_SITES.has(site) || abat() ? { ...item, base: HEH, feminineOpenTaStop: "ha" } : item;
}) });

/** The kasrah of yushāqqi llāha (59:4) also comes from two sākins that meet,
 * but the first is the merged qāf, which stays with it stopped and joined, so
 * it keeps rawm (Abū Shāmah on 373, 1:271). A doubled letter that the shared
 * reader calls sākin by itself can only be of this kind. */
export const mergedSakinStop: ReadingPass = (reading) => ({ ...reading, items: reading.items.map((item): ReadingItem =>
  item.kind === "consonant" && item.stopTail && item.geminated && item.originalSakin && !item.sourceVowel && !item.sourceTanwin ? { ...item, originalSakin: false, sourceVowel: "kasra" } : item) });

/** Hādhihi is no pronoun, though its hāʾ goes with that of the pronoun, so its
 * entry at a stop says so (Abū Shāmah on 158, 1:105). */
export const hadhihiStop = (general: RulePass): RulePass => (reading, params) => {
  const starts = new Set(reading.items.flatMap((item, i) => item.kind === "consonant" && item.stopTail && isHadihiHa(reading, i) ? [item.origin.range[0]] : []));
  return general(reading, params).map((entry) => {
    if (entry.rule !== "waqf-vowel" || !starts.has(entry.range[0])) return entry;
    const name = { arabic: "الروم في هاء هذه", transliteration: "rawm fī hāʾ hādhihi", english: "stop approaches for the hāʾ of hādhihi" };
    return { ...entry, name, trigger: { ...entry.trigger, description: name.english }, citation: { text: "shatibiyyah" as const, lines: [158, 374, 375] },
      derivation: "the hāʾ of hādhihi is treated like the pronoun: after a kasrah the restricted approach excludes rawm, and the other approach permits it" };
  });
};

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

