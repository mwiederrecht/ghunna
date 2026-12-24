import { LAM } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { resolveReading } from "../common/resolve-reading.js";
import type { LexicalChoice, Reading, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { QALUN } from "../../riwayah.js";
import { qalunSuiReading } from "./sui.js";
import { qalunUlaReading } from "./ula.js";
import { QALUN_REDUCED_VOWELS, qalunReducedVowel } from "./reduced-vowels.js";
import { qalunMahyaya } from "./yaat.js";
import { qalunOpening } from "./opening.js";
import { QALUN_HA_WORDS, QALUN_YARAHU, qalunHaPolicy, qalunHaWord, qalunYarahuWord } from "./ha-kinayah.js";
import { prepareHaLinks } from "../common/ha-link-evidence.js";
import { qalunMaliki } from "./fatiha.js";
import { QALUN_ALLAI, qalunAllai } from "./allai.js";
import { qalunHaAntum } from "./ha-antum.js";
import { qalunAraayta } from "./araayta.js";
import { qalunRiyan } from "./riyan.js";
import { QALUN_ALAN, qalunAlan } from "./alan.js";
import { qalunVowelFarsh } from "./vowel-farsh.js";
import { QALUN_NABI, QALUN_NABI_JUNCTIONS, qalunNabi, qalunNabiJunction } from "./nabi.js";
import { fixedWords, qalunFarshWords } from "./word-tables.js";
import { qalunHuzuwan } from "./huzuwan.js";
import { qalunIndependentWord } from "./independent-words.js";
import { qalunPlainAlan } from "./plain-alan.js";
import { qalunAhdiYah, qalunInniYah, qalunMamatiYah, qalunPossessiveYah, qalunWaslYah } from "./possessive-ya.js";
import { QALUN_ZIYADA, qalunZiyada } from "./ziyada.js";
import { QALUN_ZAKARIYYA, qalunZakariyya } from "./zakariyya.js";
import { QALUN_ATANI, qalunAtani } from "./atani.js";
import { QALUN_TADHAKKAR, qalunTadhakkar } from "./tadhakkar.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";
import { QALUN_AHABA, qalunAhaba } from "./ahaba.js";
import { alignWord } from "./align-word.js";
import { QALUN_HUZN, qalunHuzn } from "./huzn-farsh.js";
import { QALUN_ASHHADU, qalunAshhadu } from "./ashhadu.js";

/** Produce only independently aligned ordinary readings. Unsupported words
 * are explicit unresolved positions and block cross-word rule predicates. */
export function qalunReading(text: string, input: readonly ReadingInputItem[], opts: AnnotateOptions): Reading {
  // Rounded/rectangular zero signs are evidence, not lexical data. Specific
  // silent carriers are restored by sourced word or spelling policies below.
  input = input.map((item): ReadingInputItem => item.kind === "position" ?
    { ...item, position: { ...item.position, silent: null } } : item);
  const grouped = new Map<number, ReadingPosition[]>();
  for (const item of input) if (item.kind === "position") {
    const list = grouped.get(item.position.word) ?? [];
    list.push(item.position); grouped.set(item.position.word, list);
  }
  const replacements = new Map<string, ReadingPosition[]>(), unresolved = new Map<number, string>(), inniChoices: LexicalChoice[] = [];
  const farshVowels: NonNullable<Reading["vowelChoices"]>[number][] = [];
  const lexicalFarsh: NonNullable<Reading["farshReadings"]>[number][] = [];
  const fresh = new Set(input.filter((item): item is Extract<ReadingInputItem, { kind: "word-start" }> => item.kind === "word-start" && item.utteranceStart).map((item) => item.word));
  const stoppedWords = new Set(input.filter((item): item is Extract<ReadingInputItem, { kind: "word-end" }> => item.kind === "word-end" && item.stop).map((item) => item.word));
  const fixed = fixedWords(opts.verseRef, grouped, stoppedWords);
  for (const [word, positions] of grouped) {
    if (fixed.has(word)) continue;
    const source = opts.alignedSourceWords?.[word];
    const ahdiYah = source ? qalunAhdiYah(positions, source, opts.alignedSourceWords?.[word + 1]) : undefined;
    const mamatiYah = source ? qalunMamatiYah(positions, source, opts.alignedSourceWords?.[word + 1]) : undefined;
    const possessiveYah = source ? qalunPossessiveYah(positions, source, opts.alignedSourceWords?.[word + 1]) : undefined;
    const waslYah = source ? qalunWaslYah(positions, source, opts.alignedSourceWords?.[word + 1], opts.verseRef) : undefined;
    const inniYah = ahdiYah ?? mamatiYah ?? possessiveYah?.index ?? waslYah?.index ?? (source ? qalunInniYah(positions, source, grouped.get(word + 1)?.[0], opts.alignedSourceWords?.[word + 1]) : undefined);
    const independent = !source && opts.verseRef && opts.alignedSourceWords ? qalunIndependentWord(positions) : undefined;
    // The previous Qālūn word, e.g. Zakariyyāʾ (553), can end in
    // qaṭʿ even where the aligned Ḥafṣ word ends in an alif.
    const previous = grouped.get(word - 1)?.at(-1);
    const previousSource = opts.alignedSourceWords?.[word - 1];
    const match = independent ? { positions: independent } :
      alignWord(positions, source, opts.verseRef, fresh.has(word), inniYah, grouped.get(word + 1)?.[0], opts.alignedSourceWords?.[word + 1], previousSource, previous);
    if (!match.positions) { unresolved.set(word, match.reason ?? "word-unresolved"); continue; }
    const huzuwan = source ? qalunHuzuwan(positions, source) : undefined;
    if (huzuwan) lexicalFarsh.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: huzuwan.entry.parameter, selected: huzuwan.entry.readings[0], readings: huzuwan.entry.readings, poemLines: huzuwan.entry.poemLines });
    const huzn = source ? qalunHuzn(positions, source) : undefined;
    if (huzn) {
      for (const [index, selected] of [[huzn.head, "damma"], [huzn.zay, "kasra"]] as const) {
        const p = positions[index]!;
        farshVowels.push({ origin: { word: p.word, letter: p.letter, range: p.range }, selected, options: [selected], poemLines: QALUN_HUZN.poemLines });
      }
      lexicalFarsh.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
        parameter: QALUN_HUZN.parameter, selected: QALUN_HUZN.readings[0], readings: QALUN_HUZN.readings, poemLines: QALUN_HUZN.poemLines });
    }
    const vowelFarsh = source ? qalunVowelFarsh(positions, source) : undefined;
    if (vowelFarsh) {
      const p = positions[vowelFarsh.index]!;
      farshVowels.push({ origin: { word: p.word, letter: p.letter, range: p.range }, selected: vowelFarsh.selected,
        options: [vowelFarsh.selected], poemLines: vowelFarsh.entry.poemLines });
      lexicalFarsh.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
        parameter: vowelFarsh.entry.parameter, selected: vowelFarsh.entry.readings[0], readings: vowelFarsh.entry.readings, poemLines: vowelFarsh.entry.poemLines });
    }
    const fussilat = inniYah !== undefined && opts.verseRef?.surah === 41 && opts.verseRef.ayah === 49 && word === 18;
    const selectedYa = fussilat ? opts.riwayah?.rabbiFussilat ?? "fath" : "fath";
    if (inniYah !== undefined) {
      const y = positions[inniYah]!, vowel = grouped.get(word + 1)?.[0]?.vowel ?? opts.alignedSourceWords?.[word + 1]?.letters[0]?.vowel;
      inniChoices.push({ origin: { word: y.word, letter: y.letter, range: y.range }, rule: "ya-idafah",
        name: { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" },
        selected: stoppedWords.has(word) ? "sukun" : selectedYa, options: stoppedWords.has(word) ? ["sukun"] : fussilat ? ["fath", "sukun"] : ["fath"],
        description: stoppedWords.has(word) ? "The possessive yāʾ is sākin at this stop" : fussilat ? "Qālūn permits fatḥ and sukūn on rabbī before inna in Fuṣṣilat" : ahdiYah !== undefined ? "Nāfiʿ opens this possessive yāʾ before the article" :
          mamatiYah !== undefined ? "Nāfiʿ opens this possessive yāʾ before li-llāh" : waslYah ? "Nāfiʿ opens this possessive yāʾ at the cited junction" :
          "Nāfiʿ opens this possessive yāʾ before the following moving qaṭʿ hamzah",
        poemLines: fussilat ? [1017] : ahdiYah !== undefined ? [407, 408, 409, 410] : mamatiYah !== undefined ? [413, 419] : possessiveYah?.lines ?? waslYah?.lines ?? (vowel === "kasra" ? [400] : vowel === "damma" ? [405, 406] :
          positions.some((p, i) => p.base === LAM && positions[i + 1]?.base === 0x0639 && positions[i + 2]?.base === LAM) ? [398] : [390, 391]) });
    }
    for (const p of match.positions) {
      const key = `${p.word}:${p.letter}`, list = replacements.get(key) ?? [];
      list.push(!stoppedWords.has(word) && selectedYa === "sukun" && p.letter === inniYah ? { ...p, vowel: null } : p); replacements.set(key, list);
    }
  }
  const normalized = input.flatMap((item): ReadingInputItem[] => {
    if (item.kind !== "position") return [item];
    const { word, letter } = item.position;
    const form = fixed.get(word);
    const slots = form ? (letter === 0 ? form.positions : []) : replacements.get(`${word}:${letter}`) ?? [item.position];
    return slots.map(position => ({kind: "position", position}));
  });
  const base = resolveReading(text, normalized, QALUN_READING_EXCEPTIONS, opts.riwayah ?? QALUN);
  const isSui = opts.verseRef?.surah === 12 && opts.verseRef.ayah === 53;
  const stopAtSui = input.some((item) => item.kind === "word-end" && item.word === 6 && item.stop);
  const sui = isSui ? qalunSuiReading(grouped.get(6) ?? [], grouped.get(7)?.[0], stopAtSui, opts.riwayah ?? QALUN) : undefined;
  const isUla = opts.verseRef?.surah === 53 && opts.verseRef.ayah === 49;
  const firstStop = input.some((item) => item.kind === "word-end" && item.word === 2 && item.stop);
  const secondStart = input.some((item) => item.kind === "word-start" && item.word === 3 && item.utteranceStart);
  const secondStop = input.some((item) => item.kind === "word-end" && item.word === 3 && item.stop);
  const ula = isUla ? qalunUlaReading(grouped.get(2) ?? [], grouped.get(3) ?? [], firstStop, secondStart, secondStop, opts.riwayah ?? QALUN) : undefined;
  const reducedSite = QALUN_REDUCED_VOWELS.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef.ayah);
  const reducedStart = reducedSite ? input.some((item) => item.kind === "word-start" && item.word === reducedSite.word && item.utteranceStart) : false;
  const reducedStop = reducedSite ? input.some((item) => item.kind === "word-end" && item.word === reducedSite.word && item.stop) : false;
  const reduced = reducedSite ? qalunReducedVowel(reducedSite, grouped.get(reducedSite.word) ?? [], reducedStart, reducedStop, opts.riwayah ?? QALUN) : undefined;
  const isMahyaya = opts.verseRef?.surah === 6 && opts.verseRef.ayah === 164;
  const mahyayaStart = input.some((item) => item.kind === "word-start" && item.word === 4 && item.utteranceStart);
  const mahyayaStop = input.some((item) => item.kind === "word-end" && item.word === 4 && item.stop);
  const mahyaya = isMahyaya ? qalunMahyaya(grouped.get(4) ?? [], mahyayaStart, mahyayaStop, opts.riwayah ?? QALUN) : undefined;
  const openings = new Map<number, ReadingItem[]>();
  if (opts.verseRef?.ayah === 1) for (const word of [0, 1]) {
    const sounds = qalunOpening(opts.verseRef.surah, word, grouped.get(word) ?? []);
    if (sounds) openings.set(word, sounds);
  }
  const maliki = opts.verseRef?.surah === 1 && opts.verseRef.ayah === 3 ? qalunMaliki(grouped.get(0) ?? [], fresh.has(0),
    input.some((item) => item.kind === "word-end" && item.word === 0 && item.stop)) : undefined;
  const riyan = opts.verseRef?.surah === 19 && opts.verseRef.ayah === 74 ? qalunRiyan(grouped.get(8) ?? [], fresh.has(8), stoppedWords.has(8)) : undefined;
  const alanSite = QALUN_ALAN.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef?.ayah);
  const alan = alanSite ? qalunAlan(grouped.get(alanSite.word!) ?? [], fresh.has(alanSite.word!), stoppedWords.has(alanSite.word!), opts.riwayah ?? QALUN) : undefined;
  const nabiSite = QALUN_NABI_JUNCTIONS.find((site) => site.surah === opts.verseRef?.surah && site.ayah === opts.verseRef?.ayah);
  const nabi = nabiSite ? qalunNabiJunction(grouped.get(nabiSite.word) ?? [], fresh.has(nabiSite.word), stoppedWords.has(nabiSite.word)) : undefined;
  const farshWords = qalunFarshWords(opts.verseRef, grouped, fresh, stoppedWords);
  const ataniStop = opts.riwayah?.ataniStop ?? "ithbat";
  const atani = opts.verseRef?.surah === 27 && opts.verseRef.ayah === 37 ?
    qalunAtani(grouped.get(7) ?? [], fresh.has(7), stoppedWords.has(7), ataniStop) : undefined;
  const ahabaChoice = opts.riwayah?.liAhaba ?? "ya";
  const ahaba = opts.verseRef?.surah === 19 && opts.verseRef.ayah === 18 ?
    qalunAhaba(grouped.get(5) ?? [], fresh.has(5), stoppedWords.has(5), ahabaChoice) : undefined;
  const ashhaduChoice = opts.riwayah?.ashhaduFasl ?? "fasl";
  const ashhadu = opts.verseRef?.surah === QALUN_ASHHADU.surah && opts.verseRef.ayah === QALUN_ASHHADU.ayah ?
    qalunAshhadu(grouped.get(QALUN_ASHHADU.word) ?? [], fresh.has(QALUN_ASHHADU.word), stoppedWords.has(QALUN_ASHHADU.word), ashhaduChoice) : undefined;
  const plainAlanWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunPlainAlan(positions, opts.alignedSourceWords?.[word], fresh.has(word), stoppedWords.has(word));
    if (sounds) plainAlanWords.set(word, sounds);
  }
  const ziyadaWords = new Map<number, NonNullable<ReturnType<typeof qalunZiyada>>>();
  for (const site of QALUN_ZIYADA) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef.ayah) continue;
    const result = qalunZiyada(site, grouped.get(site.word) ?? [], fresh.has(site.word), stoppedWords.has(site.word), opts.riwayah?.daaiDaani);
    if (result) ziyadaWords.set(site.word, result);
  }
  const zakariyyaWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunZakariyya(positions, fresh.has(word), stoppedWords.has(word));
    if (sounds) zakariyyaWords.set(word, sounds);
  }
  const tadhakkarWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunTadhakkar(positions, fresh.has(word), stoppedWords.has(word));
    if (sounds) tadhakkarWords.set(word, sounds);
  }
  const nabiWords = new Map<number, ReadingItem[]>();
  for (const [word, positions] of grouped) {
    const sounds = qalunNabi(positions, fresh.has(word), stoppedWords.has(word));
    if (sounds) nabiWords.set(word, sounds);
  }
  const haWords = new Map<number, ReadingItem[]>();
  for (const site of QALUN_HA_WORDS) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef.ayah) continue;
    const start = fresh.has(site.word), stop = input.some((item) => item.kind === "word-end" && item.word === site.word && item.stop);
    const sounds = qalunHaWord(site, grouped.get(site.word) ?? [], start, stop);
    if (sounds) haWords.set(site.word, sounds);
  }
  for (const site of QALUN_YARAHU) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef?.ayah) continue;
    const sounds = qalunYarahuWord(grouped.get(site.word) ?? [], fresh.has(site.word), stoppedWords.has(site.word));
    if (sounds) haWords.set(site.word, sounds);
  }
  const allaiWords = new Map<number, ReturnType<typeof qalunAllai>>();
  for (const site of QALUN_ALLAI) {
    if (site.surah !== opts.verseRef?.surah || site.ayah !== opts.verseRef.ayah) continue;
    const start = fresh.has(site.word), stop = input.some((item) => item.kind === "word-end" && item.word === site.word && item.stop);
    const sounds = qalunAllai(grouped.get(site.word) ?? [], start, stop);
    if (sounds) allaiWords.set(site.word, sounds);
  }
  const haAntumWords = new Map<number, NonNullable<ReturnType<typeof qalunHaAntum>>>();
  const araaytaWords = new Map<number, NonNullable<ReturnType<typeof qalunAraayta>>>();
  for (const [word, positions] of grouped) {
    const stop = stoppedWords.has(word);
    const result = qalunHaAntum(positions, fresh.has(word), stop, opts.riwayah ?? QALUN);
    if (result) haAntumWords.set(word, result);
    const araayta = qalunAraayta(positions, fresh.has(word), stop);
    if (araayta) araaytaWords.set(word, araayta);
  }
  // Replace a whole pronounced word exactly once, even when several
  // sounds share a single written origin. More specific readings win.
  const overrides = new Map<number, readonly ReadingItem[]>(openings);
  const put = (word: number, sounds?: readonly ReadingItem[]) => { if (sounds) overrides.set(word, sounds); };
  for (const [word, sounds] of haWords) put(word, sounds);
  put(0, maliki);
  for (const group of [allaiWords, haAntumWords, araaytaWords]) for (const [word, value] of group) put(word, value?.items);
  put(8, riyan?.items);
  if (alanSite) put(alanSite.word!, alan?.items);
  for (const [word, sounds] of nabiWords) put(word, sounds);
  if (nabiSite) put(nabiSite.word, nabi?.items);
  for (const [word, value] of farshWords) put(word, value.items);
  for (const [word, sounds] of plainAlanWords) put(word, sounds);
  for (const [word, value] of ziyadaWords) put(word, value.items);
  for (const group of [zakariyyaWords, tadhakkarWords]) for (const [word, sounds] of group) put(word, sounds);
  if (reducedSite) put(reducedSite.word, reduced?.items);
  put(4, mahyaya?.items);
  put(6, sui?.items);
  put(2, ula?.first);
  put(3, ula?.second);
  put(7, atani?.items);
  put(5, ahaba);
  put(QALUN_ASHHADU.word, ashhadu);
  const items: ReadingItem[] = [];
  let replaced = -1;
  for (const item of base.items) {
    if (!("origin" in item)) { items.push(item); continue; }
    const word = item.origin.word;
    if (replaced === word) continue;
    const sounds = overrides.get(word), reason = unresolved.get(word);
    if (sounds) items.push(...sounds);
    else if (reason) for (const { letter, range } of grouped.get(word)!)
      items.push({kind: "unresolved", origin: { word, letter, range }, reason});
    else { items.push(item); continue; }
    replaced = word;
  }
  const lexicalChoices = [...inniChoices, ...[...ziyadaWords.values()].map((result) => result.choice), ...(atani ? [atani.choice] : []), ...(ula ? [ula.choice] : []), ...(mahyaya ? [mahyaya.choice] : []),
    ...[...allaiWords.values()].flatMap((result) => result ? [result.choice] : []), ...[...haAntumWords.values()].map((result) => result.choice),
    ...[...araaytaWords.values()].map((result) => result.choice), ...(riyan ? [riyan.choice] : []), ...(alan ? [alan.choice] : []), ...(nabi?.choice ? [nabi.choice] : [])];
  if (alan && alanSite) {
    const lam = grouped.get(alanSite.word!)![2]!;
    lexicalChoices.push({ origin: {word: lam.word, letter: lam.letter, range: lam.range}, rule: "naql",
      name: {arabic: "نقل", transliteration: "naql", english: "vowel transfer"}, selected: "naql", options: ["naql"],
      description: "Nāfiʿ transfers the second lexical hamzah’s fatḥah to lām in āl-āna.", poemLines: [229] });
  }
  for (const { site } of farshWords.values()) if (site.parameter === "tripleHamza") {
    const second = grouped.get(site.word)?.[1];
    if (second) lexicalChoices.push({ origin: { word: site.word, letter: second.letter, range: second.range }, rule: "hamzatayn-kalima",
      name: { arabic: "الهمزات الثلاث", transliteration: "al-hamazāt al-thalāth", english: "three hamzahs in one word" },
      selected: "tashil-no-fasl", options: ["tashil-no-fasl"], description: "the second hamzah is softened without a separating alif; the third is replaced by alif",
      poemLines: site.poemLines });
  }
  for (const { site } of fixed.values()) if (site.yaIdafah) {
    const next = grouped.get(site.word + 1), y = grouped.get(site.word)?.[site.yaIdafah.letter];
    if (y && site.yaIdafah.nextBases.every((base, i) => next?.[i]?.base === base)) lexicalChoices.push({
      origin: { word: site.word, letter: y.letter, range: y.range }, rule: "ya-idafah",
      name: { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" },
      selected: stoppedWords.has(site.word) ? "sukun" : "fath", options: [stoppedWords.has(site.word) ? "sukun" : "fath"],
      description: stoppedWords.has(site.word) ? "The possessive yāʾ is sākin at this stop" : "Nāfiʿ opens this possessive yāʾ before the following moving qaṭʿ hamzah",
      poemLines: site.yaIdafah.lines });
  }
  const params = opts.riwayah ?? QALUN;
  for (const [word, result] of haAntumWords) {
    const following = grouped.get(word + 1);
    if (!stoppedWords.has(word) && params.maddMunfasil === 2 && following &&
        (following[0]?.base === 0x647 || params.mimJam === "sila" && following[0]?.base === 0x623)) {
      if (result.madd.selected === 4) throw new RangeError("Medium hā antum cannot precede short hāʾulāʾi or short linked mīm");
      haAntumWords.set(word, { ...result, madd: { ...result.madd, options: [2] } });
    }
  }
  const maddOverrides = [...[...haAntumWords.values()].map((result) => result.madd), ...(alan?.madd ? [alan.madd] : [])];
  const farshReadings: NonNullable<Reading["farshReadings"]>[number][] = [...lexicalFarsh];
  if (ashhadu) {
    const positions = grouped.get(QALUN_ASHHADU.word)!;
    farshReadings.push({ origin: { word: QALUN_ASHHADU.word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_ASHHADU.parameter, selected: QALUN_ASHHADU.readings.find((entry) => entry.option === ashhaduChoice)!,
      readings: QALUN_ASHHADU.readings, poemLines: QALUN_ASHHADU.poemLines });
  }
  if (ahaba) {
    const positions = grouped.get(5)!;
    farshReadings.push({ origin: { word: 5, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_AHABA.parameter, selected: QALUN_AHABA.readings.find((entry) => entry.option === ahabaChoice)!,
      readings: QALUN_AHABA.readings, poemLines: QALUN_AHABA.poemLines });
  }
  if (atani) {
    const positions = grouped.get(7)!;
    farshReadings.push({ origin: { word: 7, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_ATANI.parameter, selected: QALUN_ATANI.readings.find((entry) => entry.option === ataniStop)!,
      readings: QALUN_ATANI.readings, poemLines: QALUN_ATANI.poemLines });
  }
  for (const { site } of [...fixed.values(), ...farshWords.values()]) {
    const positions = grouped.get(site.word)!;
    farshReadings.push({ origin: { word: site.word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: site.parameter, selected: site.readings[0], readings: site.readings, poemLines: site.poemLines });
  }
  for (const word of nabiWords.keys()) {
    const positions = grouped.get(word)!;
    farshReadings.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_NABI.parameter, selected: QALUN_NABI.readings[0], readings: QALUN_NABI.readings, poemLines: QALUN_NABI.poemLines });
  }
  for (const word of zakariyyaWords.keys()) {
    const positions = grouped.get(word)!;
    farshReadings.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_ZAKARIYYA.parameter, selected: QALUN_ZAKARIYYA.readings[0], readings: QALUN_ZAKARIYYA.readings,
      poemLines: QALUN_ZAKARIYYA.poemLines });
  }
  for (const word of tadhakkarWords.keys()) {
    const positions = grouped.get(word)!;
    farshReadings.push({ origin: { word, letter: 0, range: positions[0]!.range }, end: positions.at(-1)!.range[1],
      parameter: QALUN_TADHAKKAR.parameter, selected: QALUN_TADHAKKAR.readings[0], readings: QALUN_TADHAKKAR.readings,
      poemLines: QALUN_TADHAKKAR.poemLines });
  }
  const result: Reading = { ...base, items, ...(opts.verseRef ? { verseRef: opts.verseRef } : {}), ...(sui?.pair ? { crossHamzas: [sui.pair] } : {}), ...(lexicalChoices.length ? { lexicalChoices } : {}),
    ...(maddOverrides.length ? { maddOverrides } : {}),
    ...(farshReadings.length ? { farshReadings } : {}),
    ...(farshVowels.length || reduced ? { vowelChoices: [...farshVowels, ...(reduced ? [reduced.choice] : [])] } : {}) };
  return prepareHaLinks(result, qalunHaPolicy(opts.riwayah ?? QALUN));
}
