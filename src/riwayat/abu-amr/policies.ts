import { ALEF, BEH, DAL, FEH, HEH, JEEM, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, DAD, TAH, TEH, THAL, THEH, WAW, YEH, ZAH, ZAIN, HAH, KAF } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { CrossHamzaPolicy, HamzaAction } from "../common/cross-hamza.js";
import { withGreatMergers } from "../common/great-merger.js";
import { withInclinations, type InclinationPolicy } from "../common/inclination.js";
import type { InWordHamzaPolicy } from "../common/inword-hamza.js";
import { HAFS_MERGER_PAIRS, type MergerPair } from "../common/mergers.js";
import type { MimJamPolicy } from "../common/mim-jam.js";
import type { LexicalChoice, MergerChoice, Reading, ReadingItem, SoundOrigin } from "../common/phonology.js";
import { PRONOMINAL_MIM } from "../common/plural-mim.js";
import { isJalalahHeh } from "../common/article.js";
import type { ClearConsonantPolicy } from "../common/clear-consonants.js";
import { isHadihiHa } from "../common/demonstrative-ha.js";
import { isPronominalHa } from "../common/pronominal-ha.js";
import { nextConsonant } from "../common/reading-rules.js";
import { greatIdghamSites, type MergerSite, type MergerWord } from "./great-idgham-sites.js";
import { inclinedReading } from "./inclined-words.js";
import { openingInclination } from "./opening-inclination.js";
import { smallIdgham } from "./small-idgham.js";
import { straight } from "./sounds.js";
import { soundedWords, type SoundedWord } from "./stream.js";
import { twoHamzasBetweenWords, twoHamzasInWord } from "./two-hamzas.js";
import type { Transmitter } from "./word-readings.js";

/** The rules of this folder as policies of the shared core. Each looks at the
 * sounds of the reading; the core carries them out and names them. */
const letterOf = { fatha: "a", kasra: "i", damma: "u" } as const;
const wordOf = (reading: Reading, index: number): SoundedWord | undefined => soundedWords(reading).find((w) => w.index === index);

/** 111 to 115: still before a moving letter; before a connecting hamza damma,
 * and kasra after a ha that follows a kasra or a still ya. */
export const mimPolicy: MimJamPolicy = {
  ...PRONOMINAL_MIM,
  // The mim of taktumu l-haqq belongs to the verb: its waw drops in connection.
  isMimJam: (origin, reading) => PRONOMINAL_MIM.isMimJam(origin, reading) &&
    !reading.items.some((i) => i.kind === "omitted" && i.reason === "madd-before-wasl" && i.origin.word === origin.word),
  options: ["sukun"], poemLines: [111, 112],
  junctionVowel: (origin, reading) => /(?:i|ī|ay)him[iu]?$/u.test(straight(wordOf(reading, origin.word)?.text ?? "")) ? "kasra" : "damma",
};

/** 113 to 115: with the kasra of the mim before a still letter the ha keeps its
 * kasra. The rule on the mim is named by its vowel. */
const HAMZA_ACTION = { "between-hamza-and-ya": "soften-ya", "between-hamza-and-waw": "soften-waw", ya: "replace-ya", waw: "replace-waw" } as const satisfies Record<string, HamzaAction>;

/** Two hamzas in two words (202 to 213). */
export const crossHamzas = (who: Transmitter): CrossHamzaPolicy => (first, second, reading, params) => {
  if (first.vowel === null || second.vowel === null) return undefined;
  const firstWord = wordOf(reading, first.origin.word)?.text ?? "", long = /[āēǣīū]ʾ[aiu]$/u.test(firstWord);
  const r = twoHamzasBetweenWords({ transmitter: who, connected: true, firstVowel: letterOf[first.vowel], secondVowel: letterOf[second.vowel],
    firstHasPrecedingMadd: long, otherMunfasil: params.maddMunfasil === 4 ? 4 : 2 });
  if (r.kind === "same-vowel") {
    const options = r.precedingMadd, selected = params.maddBeforeChangedHamza ?? options?.[0] ?? 2;
    if (options && !(options as readonly number[]).includes(selected)) throw new RangeError("With munfaṣil of four counts the alif before a dropped hamzah has four counts too (208)");
    return { first: "omit", second: "keep", selected: "isqat", options: ["isqat"], poemLines: r.lines,
      ...(options ? { precedingMadd: { rule: "madd-munfasil" as const, selected, options, through: "second" as const } } : {}) };
  }
  if (r.kind !== "different-vowels") return undefined;
  const ways = r.second.map((s) => s.startsWith("between") ? "tashil" : "ibdal"), at = params.differentHamzaDammKasr && ways.length > 1 ? ways.indexOf(params.differentHamzaDammKasr) : 0;
  return { first: "keep", second: HAMZA_ACTION[r.second[at]!], selected: ways[at]!, options: ways, poemLines: r.lines };
};

/** Two hamzas in one word (183 to 201). */
export const inWordHamzas: InWordHamzaPolicy = (first, second, reading, params) => {
  const word = wordOf(reading, first.origin.word), at = word?.at.get(first.origin.letter);
  if (!word || at === undefined || first.vowel !== "fatha") return undefined;
  const tail = straight(word.text.slice(at)), vowel = /^ʾaʾ([aiuāīū])/u.exec(tail)?.[1];
  if (!vowel || !/^(?:wa|fa)?$/u.test(straight(word.text.slice(0, at)))) return undefined;
  const lexicalCase = /^ʾaʾimma/u.test(tail) ? "aimma" : /^ʾaʾālihatunā/u.test(tail) ? "aalihatuna" : vowel === "ā" ? "a-amantum" : "ordinary";
  const short = ({ ā: "a", ī: "i", ū: "u" } as Record<string, "a" | "i" | "u">)[vowel] ?? vowel as "a" | "i" | "u";
  const r = twoHamzasInWord({ secondVowel: short, lexicalCase });
  const ways = r.separatorLengths.map((n) => n ? "tashil-fasl" : "tashil-no-fasl"), selected = ways.length > 1 && params.dammaHamzaFasl === "fasl" ? "tashil-fasl" : ways[0]!;
  return { action: short === "a" ? "soften-alif" : short === "i" ? "soften-ya" : "soften-waw", insertAlif: selected === "tashil-fasl", selected, options: ways, poemLines: r.lines };
};

/** Al-Susi in connection: a still hamza after a dropped connecting hamza takes
 * the vowel of the word before (214 to 217). At a fresh start the vowel of the
 * connecting hamza rules for every reader, and the core has that already. */
export function waslHamza(reading: Reading): Reading {
  const items: ReadingItem[] = [], choices: LexicalChoice[] = [];
  const vowelBefore = (list: readonly ReadingItem[]) => {
    for (let i = list.length - 1; i >= 0; i--) {
      const item = list[i]!;
      if (item.kind === "vowel") return item.vowel;
      if (item.kind === "tanwin") return item.linkingVowel ?? "kasra";
      if (item.kind === "consonant" || item.kind === "hamzah" || item.kind === "unresolved") return undefined;
    }
    return undefined;
  };
  reading.items.forEach((item, i) => {
    const before = reading.items[i - 1];
    if (item.kind !== "hamzah" || item.state !== "realized" || item.vowel !== null || item.sourceVowel || item.sourceTanwin || before?.kind !== "wasl" || before.state !== "omitted") { items.push(item); return; }
    const vowel = vowelBefore(items) ?? (reading.preceding ? vowelBefore(reading.preceding.items) : undefined);
    if (!vowel) { items.push(item); return; }
    items.push({ ...item, state: "replaced" }, { kind: "vowel", origin: item.origin, vowel, length: "long", carrier: vowel === "fatha" ? "alif" : vowel === "kasra" ? "ya" : "waw", cause: "hamza-replacement" });
    choices.push({ origin: item.origin, rule: "ibdal-hamzah", name: { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" },
      selected: "ibdal", options: ["ibdal"], poemLines: [214, 215, 216], description: "in connection the connecting hamzah drops, and the sākin hamzah becomes the madd letter of the vowel before it" });
  });
  return choices.length ? { ...reading, items, lexicalChoices: [...reading.lexicalChoices ?? [], ...choices] } : reading;
}

/** The article or the Name after an interrogative hamza (192 to 194), and
 * al-sihr in Yunus 81, which he reads as a question (751): the connecting
 * hamza becomes an alif of six counts, or is softened without one. */
export function interrogativeWasl(reading: Reading, params: RiwayahParams): Reading {
  const targets = new Map(soundedWords(reading).filter((w) => /^ʾā(?:lʾāna|lllahu|lḏḏakarayni|lssiḥru)$/u.test(straight(w.text))).map((w) => [w.index, w.letters[1]!]));
  if (!targets.size) return reading;
  const selected = params.interrogativeWasl ?? "ibdal", choices: LexicalChoice[] = [];
  if (selected !== "ibdal" && selected !== "tashil") throw new RangeError("interrogativeWasl must be ibdal or tashil");
  const items = reading.items.map((item): ReadingItem => {
    if (item.kind !== "vowel" || item.length !== "long" || targets.get(item.origin.word) !== item.origin.letter) return item;
    choices.push({ origin: item.origin, rule: "hamzatayn-kalima", name: { arabic: "همزة الوصل بعد الاستفهام", transliteration: "hamzat al-waṣl", english: "interrogative before the article" },
      selected, options: ["ibdal", "tashil"], poemLines: [192, 193, 194], description: selected === "ibdal" ? "the connecting hamzah of the article after the question hamzah becomes an alif of six counts" : "the connecting hamzah of the article after the question hamzah is softened between hamzah and alif, and there is no long vowel" });
    return selected === "ibdal" ? item : { kind: "hamzah", state: "softened", origin: item.origin, base: ALEF, vowel: "fatha" };
  });
  return { ...reading, items, lexicalChoices: [...reading.lexicalChoices ?? [], ...choices] };
}

/** A ha of the word itself, as in wujuh and fawakih, is no pronoun: a stop on
 * it has the ways of any other letter (370, 373 to 375). */
export function rootHaStops(reading: Reading): Reading {
  const items = reading.items.map((item, index): ReadingItem => item.kind === "consonant" && item.stopTail && item.base === HEH && item.sourceBase === HEH && !item.haKinayahStop &&
    item.sourceVowel && !isJalalahHeh(reading, index) && !isHadihiHa(reading, index) && !isPronominalHa(item.origin, reading) ? { ...item, haKinayahStop: "allow" } : item);
  return { ...reading, items };
}

/** At a stop the alif of hudan, musamman and riban is the word's own, which
 * the tanwin had dropped (337, 338). It does not stand for the tanwin. Run
 * after the inclination, which needs to know of the tanwin. */
export function ownAlifAtStop(reading: Reading): Reading {
  const words = new Map(soundedWords(reading).map((w) => [w.index, straight(w.text)])), chars = [...reading.text];
  return { ...reading, items: reading.items.map((item): ReadingItem => {
    if (item.kind !== "vowel" || item.cause !== "iwad") return item;
    const own = /[ىي]/u.test(chars.slice(...item.origin.range).join("")) || /^riban$/u.test(words.get(item.origin.word) ?? "") || item.quality === "imala";
    if (!own) return item;
    const { cause: _cause, governingOrigin: _seat, ...alif } = item;
    return alif;
  }) };
}

/** What Abu Amr keeps clear where another reader merges (259 to 290). */
export const clearConsonants: ClearConsonantPolicy = (reading, first, second) => {
  const word = still(reading, first.origin), next = nextWord(reading, first.origin);
  if (/^(?:wa|fa|ʾa|ʾafa|la)?(?:hal|bal)$/u.test(word) && [TEH, THEH, ZAH, ZAIN, SEEN, NOON, TAH, DAD].includes(second.base) && !(/hal$/u.test(word) && /^tarā/u.test(next)))
    return { poemLines: [270, 271, 272, 273], description: "Abū ʿAmr reads the lām of hal and bal clearly before this letter; he merges it only in hal tarā" };
  if (word === "naḫsif" && second.base === BEH) return { poemLines: [277, 278], description: "Abū ʿAmr reads the fāʾ of nakhsif clearly before the bāʾ" };
  if (/yafʿal$/u.test(word) && /^ḏālika/u.test(next)) return { poemLines: [277, 278], description: "Abū ʿAmr reads the lām of yafʿal clearly before dhālika" };
  return undefined;
};

/** Inclination (291 to 338, 546, 646 to 649, 738 to 741). */
export function withAbuAmrInclinations(who: Transmitter, reading: Reading, params: RiwayahParams): Reading {
  const ref = reading.verseRef;
  if (!ref) return reading;
  const words = soundedWords(reading).map((w) => ({ ...w, text: straight(w.text) })), last = words.at(-1)?.index;
  const chars = [...reading.text];
  const spans = new Map<number, [number, number]>();
  for (const item of reading.items) if ("origin" in item) {
    const [a, b] = item.origin.range, span = spans.get(item.origin.word) ?? [a, b];
    spans.set(item.origin.word, [Math.min(span[0], a), Math.max(span[1], b)]);
  }
  const found = new Map<string, ReturnType<InclinationPolicy>>();
  const tagha = ref.surah === 79 && words.find((w, i) => w.text === "ṭaġā" && words[i - 1]?.text === "man");
  if (tagha) {
    // A verse head by the count of al-Basrah, which al-Nashr II 79 to 80 takes
    // for him, and none by the first count of al-Madinah, which al-Dani takes
    // (al-Ghayth on Ta Ha and on this verse) and the edition follows.
    const selected = params.manTagha ?? "fath";
    found.set(`${tagha.index}:${tagha.letters.at(-1)}`, { rule: "taqlil", selected, options: ["fath", "taqlil"], poemLines: [306, 307, 308] });
  }
  for (const [i, word] of words.entries()) {
    const span = spans.get(word.index), next = words[i + 1];
    if (!span || !word.text) continue;
    const spelling = chars.slice(...span).join("").replace(/[\u06d6-\u06dc ]+$/u, "");
    const following = word.stop && reading.items.some((x) => x.kind === "word-boundary" && x.afterWord === word.index && x.stop) ? "stop" as const
      : startsStill(next?.text ?? firstOf(reading)) ? "sakin" as const : "moving" as const;
    const r = inclinedReading({ word: word.text, surah: ref.surah, ayah: ref.ayah, ...(words[i - 1] ? { previous: words[i - 1]!.text } : {}), verseHead: word.index === last,
      alifWrittenYa: /ى\u0670|ى(?![\u064e-\u0650])|ي\u0670|ي$/u.test(spelling) }, who, following, /^l?llāh/u.test(next?.text ?? firstOf(reading) ?? ""));
    if (!r || r.reading.kind !== "reading") continue;
    const letter = word.letters[r.word.alif];
    if (letter === undefined) continue;
    const sound = (o: (typeof r.reading.options)[number]) => o.quality === "imala" || o.alif === "elided" && o.ra === "imala" ? "imala" as const : o.quality === "taqlil" ? "taqlil" as const : "fath" as const;
    const options = [...new Set(r.reading.options.map(sound))];
    if (options.length === 1 && options[0] === "fath") continue;
    const wanted = r.word.case === "bushraya" ? params.bushraya : r.word.case === "tatra" ? params.tatraStop : r.word.case === "kilta" ? params.kiltaStop
      : following === "sakin" && options.length > 1 ? params.raBeforeSakin : undefined;
    const selected = wanted ?? options[0]!;
    if (!options.includes(selected)) throw new RangeError(`${selected} is not transmitted here`);
    const rule = selected === "imala" || options.includes("imala") && selected === "fath" ? "imala-kubra" as const : "taqlil" as const;
    found.set(`${word.index}:${letter}`, { rule, selected, options, poemLines: r.reading.lines });
    // Before a still letter the alif is gone, and the ra carries what is left.
    if (following === "sakin") found.set(`${word.index}:${word.letters[r.word.alif - 1]}:short`, { rule, selected, options, poemLines: r.reading.lines });
  }
  const opening = (item: Extract<ReadingItem, { kind: "vowel" }>) => {
    if (!item.opening || item.vowel !== "fatha") return undefined;
    const base = reading.items.find((x) => x.kind === "consonant" && x.origin.word === item.origin.word && x.origin.letter === item.origin.letter);
    const letter = base?.kind === "consonant" ? ({ [REH]: "ra", [HEH]: "ha", [YEH]: "ya", [HAH]: "ha-emphatic" } as const)[base.base as never] as "ra" | undefined : undefined;
    const r = letter && openingInclination({ surah: ref.surah, letter, transmitter: who });
    if (!r || r.quality === "fath") return undefined;
    return { rule: r.quality === "imala" ? "imala-kubra" as const : "taqlil" as const, selected: r.quality, options: [r.quality], poemLines: r.lines };
  };
  return withInclinations(reading, (item) => {
    if (item.vowel !== "fatha") return undefined;
    if (item.opening) return opening(item);
    if (item.cause === "hamza-fasl") return undefined;
    return found.get(`${item.origin.word}:${item.origin.letter}${item.length === "short" ? ":short" : ""}`);
  });
}
const startsStill = (s: string | undefined) => !!s && /^[^aiuāīūēǣəeæ]{2}/u.test(s);
const firstOf = (reading: Reading): string | undefined => reading.following ? straight(soundedWords(reading.following)[0]?.text ?? "") : undefined;

/** The great merger (116 to 157): the whole of it for al-Susi, and bayyata
 * ta'ifatun for both (602). */
export function withAbuAmrGreatMergers(who: Transmitter, reading: Reading, params: RiwayahParams): Reading {
  const words: MergerWord[] = soundedWords(reading).map((w) => ({ ref: [0, 0, w.index], sounds: straight(w.text), silentEnd: w.silentEnd, joinNext: !w.stop }));
  const next = reading.following && soundedWords(reading.following)[0];
  if (next) words.push({ ref: [0, 1, 0], sounds: straight(next.text), joinNext: false });
  const sites = new Map<string, MergerSite>();
  for (const site of greatIdghamSites(words, who)) sites.set(`${site.left[2]}:${site.input.boundary}`, site);
  if (!sites.size) return reading;
  // The link of the pronoun is no letter between the two (118): innahu huwa.
  const linked = new Set([...sites.values()].filter((x) => x.input.boundary === "between-words" && x.input.first === "ه" && !(x.decision.options.some((o) => o.outcome === "izhar") && params.greatMergerNamed === "izhar")).map((x) => x.left[2]));
  const bare = !linked.size ? reading : { ...reading, items: reading.items.map((item): ReadingItem => item.kind === "vowel" && item.length === "long" && item.cause === "sila-ha" && linked.has(item.origin.word)
    ? { kind: "omitted", origin: item.origin, reason: "idgham-kabir-link" } : item.kind === "consonant" && item.haKinayah === "sila" && linked.has(item.origin.word) ? withoutLink(item) : item) };
  return withGreatMergers(bare, ({ first, second, acrossWords }) => {
    const site = sites.get(`${first.origin.word}:${acrossWords ? "between-words" : "within-word"}`);
    if (!site || !acrossWords && !([QAF, KAF].includes(first.base) && second.base === KAF)) return undefined;
    const same = first.base === second.base, options = site.decision.options.map((o) => o.outcome);
    return { rule: options.includes("ikhfa") ? "hidden" : same ? "idgham-mithlayn" : isHomorganic(first.base, second.base) ? "idgham-mutajanisayn" : "idgham-mutaqaribayn",
      poemLines: site.decision.lines.filter((l) => ![155, 156, 157].includes(l)), twoWays: options.includes("izhar") };
  }, params);
}
const withoutLink = ({ haKinayah: _link, ...item }: Extract<ReadingItem, { kind: "consonant" }>): ReadingItem => item;
/** Two letters from one place of articulation. */
const PLACES = [[TEH, DAL, 0x0637], [THAL, THEH, ZAH], [SAD, SEEN, ZAIN], [BEH, MEEM, WAW], [JEEM, SHEEN, YEH]];
const isHomorganic = (a: number, b: number) => PLACES.some((p) => p.includes(a) && p.includes(b));

/** The small mergers (255 to 285): which still letter merges into which. */
const still = (reading: Reading, origin: SoundOrigin) => straight(wordOf(reading, origin.word)?.text ?? "");
const nextWord = (reading: Reading, first: SoundOrigin) => straight(wordOf(reading, first.word + 1)?.text ?? firstOf(reading) ?? "");
const pair = (first: number, second: number, poemLines: readonly number[], word: RegExp, following?: RegExp): MergerPair => ({
  first, second, poemLines, rule: isHomorganic(first, second) || first === THAL && second === TEH ? "idgham-mutajanisayn" : "idgham-mutaqaribayn",
  applies: (reading, from) => word.test(still(reading, from)) && (!following || following.test(nextWord(reading, from))),
});
const pairs = (first: number, seconds: readonly number[], poemLines: readonly number[], word: RegExp) => seconds.map((second) => pair(first, second, poemLines, word));
export const ABU_AMR_MERGERS: readonly MergerPair[] = [
  ...pairs(THAL, [TEH, ZAIN, SAD, DAL, SEEN, JEEM], [259, 260, 261], /^(?:wa|fa)?ʾiḏ$/u),
  ...pairs(DAL, [SEEN, THAL, DAD, ZAH, ZAIN, JEEM, SAD, SHEEN], [262, 263, 264, 265], /^(?:wa|fa|la)*qad$/u),
  ...pairs(TEH, [SEEN, THEH, SAD, ZAIN, ZAH, JEEM], [266, 267, 268, 269], /at$/u),
  pair(LAM, TEH, [270, 271, 272, 273], /^(?:wa|fa)?hal$/u, /^tarā/u),
  pair(BEH, FEH, [277, 278], /b$/u),
  pair(REH, LAM, [279, 280], /r$/u),
  pair(THAL, TEH, [279, 280], /(?:ʿuḏt|nabaḏt)/u),
  pair(THAL, TEH, [281, 283], /(?:ḫaḏt|ḫiḏt)/u),
  pair(THEH, TEH, [279, 280], /ʾūriṯt/u), pair(THEH, TEH, [281, 282], /labiṯt/u),
  pair(DAL, THEH, [281, 282], /^(?:wa)?yurid$/u),
  ...HAFS_MERGER_PAIRS,
];

/** Where a small merger is transmitted both ways: al-Duri's ra before lam. */
export function raLamChoice(who: Transmitter, reading: Reading, params: RiwayahParams): Reading {
  const choices: MergerChoice[] = [];
  const allowed = smallIdgham({ transmitter: who, case: "jussive-or-imperative-ra", first: "ر", second: "ل", firstIsSakin: true, boundary: "between-words", connected: true, isHalTara: false });
  const options = allowed.kind === "reading" ? allowed.readings as readonly ("idgham" | "izhar")[] : [];
  reading.items.forEach((item, index) => {
    if (item.kind !== "consonant" || !item.sakin || item.opening) return;
    const next = nextConsonant(reading, index);
    if (!next || next.crossedSakt || next.crossedWasl || next.sound.kind !== "consonant" || !next.external && next.sound.origin.word === item.origin.word) return;
    const second = next.external ? { ...next.sound.origin, source: "following" as const } : next.sound.origin;
    if (item.base === REH && next.sound.base === LAM && options.length > 1)
      choices.push({ first: item.origin, second, selected: params.raLam ?? options[0]!, options, poemLines: allowed.lines });
    // 131: the still ya of al-la'i before ya'isna.
    if (item.base === YEH && next.sound.base === YEH && /^(?:wa)?llāy$/u.test(still(reading, item.origin)))
      choices.push({ first: item.origin, second, selected: params.laiYaisna ?? "izhar", options: ["izhar", "idgham"], poemLines: [131] });
  });
  return choices.length ? { ...reading, mergerChoices: [...reading.mergerChoices ?? [], ...choices] } : reading;
}
