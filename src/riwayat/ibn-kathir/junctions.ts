import { AIN, ALEF, BEH, DAD, DAL, FEH, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, TAH, TEH, THAL, THEH, WAW, YEH, ZAH, ZAIN } from "../../chars.js";
import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { ClearConsonantPolicy } from "../common/clear-consonants.js";
import type { HaKinayahPolicy } from "../common/ha-kinayah.js";
import type { MergerPair } from "../common/mergers.js";
import type { LexicalChoice, Reading, ReadingItem, ReadingPass } from "../common/phonology.js";
import { PRONOMINAL_MIM } from "../common/plural-mim.js";
import type { MimJamPolicy } from "../common/mim-jam.js";
import { isPronominalHa } from "../common/pronominal-ha.js";
import { emitRule, nextConsonant } from "../common/reading-rules.js";
import { isKnownRootHa } from "../common/root-ha.js";
import type { SpecialMergerSite } from "../common/special-mergers.js";
import { surahJoinPass } from "../common/surah-join.js";
import type { Transmitter } from "./lexical.js";
import { chosen, waysOf } from "./options.js";
import { kufanSite } from "./verses.js";

const siteOf = (reader: Transmitter, reading: Reading, word: number) =>
  reading.verseRef && reading.verseRef.ayah > 0 ? kufanSite(reader, reading.verseRef.surah, reading.verseRef.ayah, word).site : undefined;

/** 158–167. The link of the hāʾ also follows a sākin letter. In ʿanhu
 * ttalahhā it meets al-Bazzī's doubled tāʾ and stays (533). No other reader
 * merges there, so the treatment needs no name of a transmitter. */
export const ibnKathirHaPolicy = (params: RiwayahParams): HaKinayahPolicy => ({
  linkAfterSakin: true, stopApproach: params.stopHaKinayah ?? "restricted",
  isKinayah: isPronominalHa, isRootHa: isKnownRootHa,
  treatment: (origin, reading) => {
    const { surah, ayah } = reading.verseRef ?? {};
    return surah === 80 && ayah === 10 && origin.word === 1 ? "sila" : "regular";
  },
});
export const IBN_KATHIR_MIM: MimJamPolicy = { ...PRONOMINAL_MIM, options: ["sila"], poemLines: [111] };

/** 276–285. What all readers merge, with irkab maʿanā as the one place where
 * a bāʾ merges into a mīm. */
export const MERGER_PAIRS: readonly MergerPair[] = [
  ...[[TEH, TAH], [TAH, TEH], [TEH, DAL], [DAL, TEH], [THAL, ZAH]].map(([first, second]): MergerPair => ({ first: first!, second: second!, rule: "idgham-mutajanisayn" })),
  { first: BEH, second: MEEM, rule: "idgham-mutajanisayn", poemLines: [284, 285],
    applies: (reading, first) => reading.verseRef?.surah === 11 && reading.verseRef.ayah === 42 && first.word === 13 },
  // Yalhath dhālika meets this pair too, and the option holds it clear (284).
  { first: THEH, second: THAL, rule: "idgham-mutajanisayn", poemLines: [284],
    applies: (reading, first) => reading.verseRef?.surah === 7 && reading.verseRef.ayah === 176 && first.word === 19 },
  ...[[LAM, REH], [QAF, KAF]].map(([first, second]): MergerPair => ({ first: first!, second: second!, rule: "idgham-mutaqaribayn" })),
];
const clear = { name: "iẓhār", option: "izhar" } as const, merged = { name: "idghām", option: "idgham" } as const;
export const specialMergers = (reader: Transmitter): readonly SpecialMergerSite[] => [
  { surah: 7, ayah: 176, word: 19, first: THEH, second: THAL, parameter: "yalhath", readings: [clear], poemLines: [284] },
  { surah: 11, ayah: 42, word: 13, first: BEH, second: MEEM, parameter: "irkab", readings: reader === "bazzi" ? [clear, merged] : [merged], poemLines: [284, 285] },
];

/** 259–285. Clear consonants where another reader merges. The words are
 * known by their sounded letters. */
const HAMZA_KEY = -1;
const CLEAR: readonly { readonly first: number; readonly words?: readonly (readonly number[])[]; readonly endings?: readonly (readonly number[])[]; readonly seconds: readonly number[]; readonly lines: readonly number[]; readonly text: string }[] = [
  { first: THAL, words: [[HAMZA_KEY, THAL]], seconds: [TEH, ZAIN, SAD, DAL, SEEN, JEEM], lines: [259, 260, 261], text: "the dhāl of idh is clear before this letter" },
  { first: DAL, words: [[QAF, DAL], [LAM, QAF, DAL]], seconds: [SEEN, THAL, DAD, ZAH, ZAIN, JEEM, SAD, SHEEN], lines: [262, 263, 264, 265], text: "the dāl of qad is clear before this letter" },
  { first: LAM, words: [[BEH, LAM], [HEH, LAM]], seconds: [TEH, THEH, ZAH, ZAIN, SEEN, NOON, TAH, DAD], lines: [270, 271, 272, 273], text: "the lām of bal or hal is clear before this letter" },
  { first: BEH, words: [[YEH, 0x063a, LAM, BEH], [TEH, AIN, JEEM, BEH], [THAL, HEH, BEH], [YEH, TEH, BEH]], seconds: [FEH], lines: [277], text: "this jussive bāʾ is clear before the fāʾ" },
  { first: LAM, words: [[YEH, FEH, AIN, LAM]], seconds: [THAL], lines: [278], text: "the jussive lām of yafʿal is clear before dhālika" },
  { first: FEH, words: [[NOON, KHAH, SEEN, FEH]], seconds: [BEH], lines: [278], text: "the fāʾ of nakhsif is clear before the bāʾ" },
  { first: BEH, words: [[YEH, AIN, THAL, BEH]], seconds: [MEEM], lines: [281, 282, 283, 284, 285], text: "the jussive bāʾ of yuʿadhdhib is clear before the mīm on this road" },
  { first: DAL, words: [[YEH, REH, DAL]], seconds: [THEH], lines: [282], text: "the dāl of yurid is clear before thawāba" },
  { first: THAL, words: [[AIN, THAL, TEH], [NOON, BEH, THAL, TEH, HEH]], seconds: [TEH], lines: [279], text: "the dhāl is clear before the tāʾ in this word" },
  { first: THEH, words: [[HAMZA_KEY, REH, THEH, TEH, MEEM, HEH]], seconds: [TEH], lines: [279], text: "the thāʾ of ūrithtumūhā is clear before the tāʾ" },
];
const JUSSIVE_RA = [[0x063a, FEH, REH], [SAD, BEH, REH], [SHEEN, KAF, REH], [YEH, NOON, SHEEN, REH], [SAD, TAH, BEH, REH], [YEH, SEEN, REH]];

export const clearConsonants: ClearConsonantPolicy = (reading, first, second) => {
  const all = reading.items.flatMap((item): number[] => !("origin" in item) || item.origin.word !== first.origin.word ? [] :
    item.kind === "hamzah" ? [HAMZA_KEY] : item.kind === "consonant" ? [item.base] : []);
  const forms = [WAW, FEH].includes(all[0]!) ? [all, all.slice(1)] : [all];
  const is = (word: readonly number[]) => forms.some((form) => form.length === word.length && word.every((base, i) => base === form[i]));
  const across = second.origin.source === "following" || second.origin.word !== first.origin.word;
  if (first.opening) return first.base === DAL && second.base === THAL && !second.opening ?
    { poemLines: [282], description: "Ibn Kathīr: the dāl of the letter ṣād is clear before the dhāl" } : undefined;
  const found = CLEAR.find((entry) => entry.first === first.base && entry.seconds.includes(second.base) && entry.words?.some(is));
  if (found) return { poemLines: found.lines, description: `Ibn Kathīr: ${found.text}` };
  const at = reading.items.indexOf(first), previous = reading.items[at - 1];
  if (across && first.base === TEH && first.originalSakin && previous?.kind === "vowel" && previous.vowel === "fatha" && previous.length === "short" &&
      [SEEN, THEH, SAD, ZAIN, ZAH, JEEM].includes(second.base))
    return { poemLines: [266, 267, 268, 269], description: "Ibn Kathīr: the feminine tāʾ of the verb is clear before this letter" };
  if (across && first.base === REH && first.originalSakin && second.base === LAM && JUSSIVE_RA.some((end) => forms.some((form) => form.length >= end.length && end.every((base, i) => base === form[form.length - end.length + i]))))
    return { poemLines: [280], description: "Ibn Kathīr: this jussive rāʾ is clear before the lām" };
  // 282–283: labithta, akhadhtu and ittakhadhtu in all their persons.
  if (!across && second.base === TEH) {
    const i = all.lastIndexOf(first.base, all.length - 1);
    if (first.base === THEH && all[i - 1] === BEH && all[i - 2] === LAM) return { poemLines: [282], description: "Ibn Kathīr: the thāʾ of labithta is clear before the tāʾ" };
    if (first.base === THAL && all[i - 1] === KHAH) return { poemLines: [283], description: "Ibn Kathīr: the dhāl is clear before the tāʾ in akhadhta and ittakhadhta" };
  }
  return undefined;
};

/** 131 with 965–966: al-Bazzī's sākin yāʾ before yaʾisna. */
export const allaiYaisna = (reader: Transmitter): ReadingPass => (reading, params) => {
  if (reader !== "bazzi" || reading.verseRef?.surah !== 65) return reading;
  const at = reading.items.findIndex((item) => item.kind === "consonant" && item.base === YEH && !!item.sakin && siteOf(reader, reading, item.origin.word) === "65:4:0");
  const first = reading.items[at], next = at < 0 ? undefined : nextConsonant(reading, at);
  if (first?.kind !== "consonant" || !next || next.sound.kind !== "consonant" || next.sound.base !== YEH) return reading;
  return { ...reading, mergerChoices: [...reading.mergerChoices ?? [], { first: first.origin, second: next.sound.origin,
    selected: chosen(reader, params, "allaiYaisna") as "izhar" | "idgham", options: ["izhar", "idgham"], poemLines: [131, 965, 966] }] };
};

/** 139–140: the qāf of nakhluqkum merges with or without its elevation. */
export const nakhluqkum: ReadingPass = (reading, params) => {
  if (reading.verseRef?.surah !== 77 || reading.verseRef.ayah !== 20) return reading;
  const at = reading.items.findIndex((item) => item.kind === "consonant" && item.base === QAF && !!item.sakin && item.origin.word === 1);
  const first = reading.items[at], next = at < 0 ? undefined : nextConsonant(reading, at);
  if (first?.kind !== "consonant" || !next || next.sound.kind !== "consonant") return reading;
  return { ...reading, mergerChoices: [...reading.mergerChoices ?? [], { first: first.origin, second: next.sound.origin,
    selected: params.nakhluqkum ?? "complete", options: ["complete", "partial"], poemLines: [139, 140] }] };
};

/** 100–107. The basmalah between two sūrahs, and never before Barāʾah. */
export const ibnKathirSurahJoin = surahJoinPass({ regular: ["basmalah"], beforeBaraa: ["waqf", "sakt", "wasl"], poemLines: [100, 105, 107] });

/** 376–380. Feminine tāʾs written open that the shared list does not hold:
 * the words Ibn Kathīr reads in the singular, ghayābat, yā abat, and for
 * al-Bazzī hayhāt. */
const OPEN_TA = new Set(["12:7:5", "12:10:8", "12:15:7", "29:50:4", "35:40:24", "41:47:7"]);
const HAYHAT = new Set(["23:36:0", "23:36:1"]);
const ABAT = [YEH, HAMZA_KEY, BEH, TEH];
export const openTaStop = (reader: Transmitter): ReadingPass => (reading) => ({ ...reading, items: reading.items.map((item): ReadingItem => {
  if (item.kind !== "consonant" || item.base !== TEH || !item.stopTail) return item;
  const site = siteOf(reader, reading, item.origin.word) ?? "";
  const abat = () => { const word = reading.items.flatMap((x): number[] => !("origin" in x) || x.origin.word !== item.origin.word ? [] : x.kind === "hamzah" ? [HAMZA_KEY] : x.kind === "consonant" ? [x.base] : []);
    return word.length === ABAT.length && ABAT.every((base, i) => base === word[i]) && item.sourceVowel === "kasra"; };
  return OPEN_TA.has(site) || reader === "bazzi" && HAYHAT.has(site) || abat() ? { ...item, base: HEH, feminineOpenTaStop: "ha" } : item;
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

/** 192–194. A question before the article: its connecting hamzah becomes an
 * alif of six counts, or is softened. */
export const interrogativeArticle: ReadingPass = (reading, params) => {
  const choices: LexicalChoice[] = [], items: ReadingItem[] = [];
  reading.items.forEach((item, i) => {
    const first = reading.items[i - 2], article = reading.items[i + 1];
    if (item.kind !== "vowel" || item.length !== "long" || item.carrier !== "alif" || item.origin.letter !== 1 || first?.kind !== "hamzah" || first.origin.letter !== 0 || first.vowel !== "fatha" ||
        first.origin.word !== item.origin.word || !(article?.kind === "omitted" && article.reason === "sun-article-lam" || article?.kind === "consonant" && article.article)) { items.push(item); return; }
    const selected = params.interrogativeWasl ?? "ibdal";
    choices.push({ origin: item.origin, rule: "hamzatayn-kalima", name: { arabic: "همزة الوصل بعد الاستفهام", transliteration: "hamzat al-waṣl", english: "interrogative before the article" },
      selected, options: ["ibdal", "tashil"], poemLines: [192, 193, 194], description: selected === "ibdal" ? "the connecting hamzah after the question becomes an alif of six counts" : "the connecting hamzah after the question is softened" });
    if (selected === "ibdal") items.push(item);
    else items.push({ kind: "hamzah", state: "softened", origin: item.origin, base: ALEF, vowel: "fatha" }, { kind: "vowel", origin: item.origin, vowel: "fatha", length: "short" });
  });
  return choices.length ? { ...reading, items, lexicalChoices: [...reading.lexicalChoices ?? [], ...choices] } : reading;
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

