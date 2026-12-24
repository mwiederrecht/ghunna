import { ALEF, ALEF_HAMZA_ABOVE, HAMZAT_WASL, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, SMALL_YEH, TEH, YEH, YEH_HAMZA } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel } from "../../tokenizer.js";
import type { LexicalChoice, MaddOverride, ReadingItem, SoundOrigin } from "../common/phonology.js";
import { isOpeningLetters } from "../common/opening-reading.js";
import { extraYa, possessiveYa } from "../common/possessive-ya.js";
import { extraYaAt } from "../common/ya-tables.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { PLAIN_EXCEPTIONS, resolveWord } from "../common/resolve-word.js";
import { separatorAlifs } from "../common/spelling-carriers.js";
import { wordReader, type ReaderTables, type WordContext, type WordReading, type WordRule } from "../common/word-reader.js";
import { FARSH } from "./farsh.js";
import { GENERAL_WORDS } from "./general-words.js";
import { ADDED_YAS } from "./ya-zaida.js";
import { abuAmrHaPolicy } from "./ha-policy.js";
import { lexicalSounds, writeOn, type FittedLetter } from "./letters.js";
import { hamzaException, sakinHamza } from "./sakin-hamza.js";
import { sounds, straight } from "./sounds.js";
import type { Transmitter, WordReading as Row } from "./word-readings.js";

/** Reads a printed word through the tables of this folder. The aligned
 * lexical word says which word it is, the table how Abu Amr sounds it, and
 * `writeOn` puts those sounds on the bare printed letters. */
const plain = (arabic: string) => straight(arabic.split(" ").map((w) => sounds(w)).join(""));
const spoken = (arabic: string) => arabic.split(" ").map((w) => sounds(w)).join("");
const skeleton = (s: string) => s.replace(/[aeæiuəāēǣīū°ʾy]/gu, "").replace(/(.)\1/gu, "$1").replace(/ṣ/gu, "s");

const byVerse = new Map<string, { word: number; row: Row; form: string }[]>(), byWord = new Map<string, Row>(), stems: { form: string; row: Row }[] = [];
// Of the added yas only that of ya ibadi (418) is a reading of the word
// itself; the others follow the common table of the ya.
for (const row of [...GENERAL_WORDS, ...ADDED_YAS.filter((r) => r.lines[0] === 418), ...FARSH]) {
  const form = plain(row.hafs);
  if (row.at === "stem") stems.push({ form, row });
  else if (row.at === "word") byWord.set(form, row);
  else for (const [surah, ayah, word] of row.at) {
    const key = `${surah}:${ayah}`, known = byVerse.get(key) ?? [];
    known.push({ word, row, form });
    byVerse.set(key, known);
  }
}

interface Found { readonly word: string; readonly wasl: boolean; readonly row?: Row; readonly options: readonly string[] }
/** The row of a word. The edition of al-Susi writes awa and mali apart from
 * or together with what follows, so there the same word next to the place of
 * the row is taken too. */
function find(word: WordContext, who: Transmitter, form: string): Found {
  const rows = word.ref ? byVerse.get(`${word.ref.surah}:${word.ref.ayah}`) ?? [] : [];
  const near = rows.filter((r) => r.form === form && Math.abs(r.word - word.index) <= (who === "susi" ? 1 : 0))
    .sort((a, b) => Math.abs(a.word - word.index) - Math.abs(b.word - word.index));
  const row = near[0]?.row ?? rows.find((r) => r.word === word.index && skeleton(r.form) === skeleton(form))?.row ?? byWord.get(form);
  if (row) {
    const options = row[who].map(spoken), at = choiceOf(row, word.params, options.length);
    return { row, options, word: options[at]!, wasl: /ٱ/u.test(row[who][at]!) || /^[^aiuāīūʾ]{2}|^l/u.test(options[at]!) };
  }
  let out = form;
  for (const s of stems) if (out.includes(s.form)) out = out.replace(s.form, plain(s.row[who][0]));
  return { word: out, options: [out], wasl: word.source!.letters.some((l) => l.base === HAMZAT_WASL) };
}

/** Which of a row's ways the parameters take. */
function choiceOf(row: Row, params: RiwayahParams, ways: number): number {
  if (ways === 1) return 0;
  const has = (line: number) => row.lines.includes(line);
  if (has(164)) return params.yardahuHa === "sila" ? 1 : 0;
  if (has(454)) return params.barikum === "ikhtilas" ? 1 : 0;
  if (has(536)) return params.nimma === "sukun" ? 1 : 0;
  // The interrogative before the article: a later pass chooses between the two (192–193).
  if (has(192)) return 0;
  throw new Error(`no parameter chooses between the ways of ${row.hafs}`);
}

const VOWELS: Record<string, Vowel> = { a: "fatha", i: "kasra", u: "damma" };
/** The vowel that is shortened: the fatha of the ha and the kha in yahaddi
 * and yakhassimun (748, 988), otherwise the vowel that Hafs also has. */
const shortenedVowels = (word: string, lexical: string): Vowel[] =>
  [...word].flatMap((c, i) => c !== "ə" ? [] : [/^ya(?:h|ḫ)əd?d?ṣ?ṣ?/u.test(word) ? "fatha" as const : VOWELS[lexical[i]!] ?? "kasra"]);

const letterName: Record<string, string> = { ā: "ا", ī: "ي", ū: "و" };
const ARABIC: Record<string, string> = Object.fromEntries([..."ءبتثجحخدذرزسشصضطظعغفقكلمنهوي"].map((c) => [sounds(c + "َ")[0]!, c]));
/** The word as `hamzaException` knows it: its letters, every hamza as ء. */
const lettersOf = (s: string) => [...s.replace(/([^aiuāīū])\1/gu, "$1")].map((c) => letterName[c] ?? ARABIC[c] ?? "").join("");

/** Al-Susi reads a still hamza as the madd letter of the vowel before it,
 * apart from the named words (216 to 221). Returns where in the word. */
export function replacedHamzas(word: string, surah: number): readonly { readonly at: number; readonly lines: readonly number[] }[] {
  const still = /^[^aiuāīū]{2}/u.test(word) ? 1 : 0, key = (still ? "ا" : "") + lettersOf(word.replace(/an$/u, "ā").replace(/([iu])n$/u, "$1"));
  return [...word.matchAll(/([aiuə])ʾ(?![aiuāīūə])/gu)].flatMap((m) => {
    const at = m.index + 1;
    if (hamzaException(key, still + lettersOf(word.slice(0, at)).length, surah, true)) return [];
    const r = sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: m[1] as "a", classification: "ordinary", secondOfTwoHamzasInOneWord: false });
    return r.treatment === "replace" ? [{ at, lines: r.lines }] : [];
  });
}

const originOf = (p: ReadingPosition): SoundOrigin => ({ word: p.word, letter: p.letter, range: p.range });
const IBDAL = { arabic: "إبدال الهمز الساكن", transliteration: "ibdāl al-hamz al-sākin", english: "substitution of a sākin hamzah" };
const ibdal = (origin: SoundOrigin, poemLines: readonly number[]): LexicalChoice => ({ origin, rule: "ibdal-hamzah", name: IBDAL, selected: "ibdal", options: ["ibdal"], poemLines,
  description: "al-Sūsī replaces the sākin hamzah by the madd letter of the vowel before it" });

/** The words of the tables, and for al-Susi the words with a still hamza. */
function tableRule(who: Transmitter, ya: ReaderTables["possessiveYa"]): WordRule {
  return (word) => {
    if (!word.source || !word.ref) return undefined;
    const lexical = straight(lexicalSounds(word.source)), found = find(word, who, lexical);
    let form = found.word;
    const possessive = ya?.(word);
    if (possessive) form = possessive.selected === "fath" ? form.replace(/ī$/u, "iya") : form.replace(/iya$/u, "ī");
    const replaced = who === "susi" ? replacedHamzas(form, word.ref.surah) : [];
    if (isOpeningLetters(word.positions)) return undefined;
    if (/ʾmannā$/u.test(form)) return taamannaWord(word, replaced.length > 0);
    const written = writeOn(word.positions, form, { shortened: shortenedVowels(form, lexical), wasl: found.wasl });
    if (!written) return undefined;
    // Al-ayka in al-Shu'ara and Sad has the article, though the copies write no
    // alif (928; al-Nashr II 336). A start sounds it all the same.
    const first = written[0]!, fitted = form === "lʾaykati" && first.base === LAM ? [{ ...first, base: HAMZAT_WASL, sukun: false }, ...written] : written;
    const choices: LexicalChoice[] = [];
    const positions = separatorAlifs(fitted.map((p, i): FittedLetter => {
      // The alif of ana returns at a stop, but not the three of al-Ahzab, which
      // he reads without alif in both states (969).
      if (p.silent && p.base === ALEF && i === fitted.length - 1 && returningAlif.test(form) && !found.row?.lines.includes(1095)) return { ...p, silent: "wasl" };
      const hamza = replaced.find((r) => r.at === p.sound);
      if (!hamza) return p;
      choices.push(ibdal(originOf(p), hamza.lines));
      return { ...p, role: "hamza-replaced" };
    })) as FittedLetter[];
    choices.push(...lostHamza(found, positions), ...stillHa(found, positions, who));
    choices.push(...wayOfVowel(found, positions, who));
    if (!positions.some((p) => p.shortened)) return { positions, ...(choices.length ? { choices } : {}) };
    const shortened = new Set(positions.flatMap((p) => p.shortened ? [p.letter] : []));
    const items = resolveWord(positions, word).map((item): ReadingItem => item.kind === "vowel" && item.length === "short" && shortened.has(item.origin.letter)
      ? { ...item, intensity: "ikhtilas" } : item);
    return { items, choices };
  };
}

/** Ana, lakinna (846), and the first qawarira and salasila of al-Insan (1093
 * to 1095): an alif is written that is heard at a stop only. */
const returningAlif = /^(?:(?:wa|fa)?ʾana|lākinna|salāsila|qawārīra)$/u;

/** The pronouns he reads with a still ha (160 to 165), and the two ways that
 * al-Duri has in yardahu: still or linked. */
function stillHa({ row, word, options }: Found, positions: readonly FittedLetter[], who: Transmitter): LexicalChoice[] {
  if (!row || !row.lines.some((l) => l >= 160 && l <= 165) || !options.some((o) => /[^aiuāīū]h$|ih$|ah$/u.test(o))) return [];
  const ha = positions.filter((p) => p.base === HEH).at(-1), still = !/[iuīū]$/u.test(word), two = who === "duri" && options.length > 1;
  if (!ha || !still && !two) return [];
  return [{ origin: originOf(ha), rule: still ? "qasr-ha-kinayah" : "sila-ha-kinayah",
    name: still ? { arabic: "إسكان هاء الكناية", transliteration: "iskān hāʾ al-kināyah", english: "sākin pronominal hāʾ" }
      : { arabic: "صلة هاء الكناية", transliteration: "ṣilat hāʾ al-kināyah", english: "linked pronominal hāʾ" },
    selected: still ? "sukun" : "sila", options: two ? ["sukun", "sila"] : ["sukun"], poemLines: row.lines,
    description: still ? `the pronominal hāʾ is sākin in this word${two ? "; al-Dūrī also links it" : ""}` : "the pronominal hāʾ is linked with ḍammah and wāw; al-Dūrī also reads it sākin" }];
}

/** Words in which Hafs has a hamza and Abu Amr the letter that replaced it. */
const REPLACED: Readonly<Record<number, readonly [sound: RegExp, text: string]>> = {
  852: [/ā(?=jūj)/u, "Abū ʿAmr reads an alif for the hamzah that ʿĀṣim has in yaʾjūj and maʾjūj"],
  977: [/ā(?=tahū)/u, "Abū ʿAmr reads an alif for the hamzah of minsaʾatahu"],
  862: [/y(?=ahaba)/u, "Abū ʿAmr reads a yāʾ for the hamzah of li-ahaba"],
  1097: [/w(?=uqqitat)/u, "Abū ʿAmr reads a wāw for the hamzah of uqqitat"],
};
function lostHamza({ row, word }: Found, positions: readonly FittedLetter[]): LexicalChoice[] {
  const line = row?.lines.find((l) => l in REPLACED), entry = line === undefined ? undefined : REPLACED[line]!, at = entry && word.search(entry[0]);
  if (!entry || at === undefined || at < 0) return [];
  // A long vowel is carried by the letter after its consonant.
  const own = positions.findIndex((p) => p.sound === at), before = positions.findIndex((p) => p.sound === at - 1), target = positions[own >= 0 ? own : before + 1];
  return target ? [{ origin: originOf(target), rule: "ibdal-hamzah", name: { arabic: "إبدال الهمز", transliteration: "ibdāl al-hamz", english: "substitution of a hamzah" },
    selected: "ibdal", options: ["ibdal"], poemLines: [line!], description: entry[1] }] : [];
}

/** Names the choice between a still letter and a shortened vowel. */
function wayOfVowel({ row, options, word }: Found, positions: readonly FittedLetter[], who: Transmitter): LexicalChoice[] {
  if (!row || !row[who].some((o) => spoken(o).includes("ə"))) return [];
  const at = options.find((o) => o.includes("ə"))!.indexOf("ə");
  const letter = positions.reduce((found, p) => p.sound !== undefined && p.sound < at ? p : found, positions[0]!);
  const beforeMerger = /^(.)\1/u.test(options.find((o) => o.includes("ə"))!.slice(at + 1));
  return [{ origin: originOf(letter), rule: beforeMerger ? "idgham-riwayah" : "ikhtilas",
    name: beforeMerger ? { arabic: "الاختلاس والإسكان قبل الإدغام", transliteration: "ikhtilās wa-iskān", english: "vowel before assimilation" }
      : { arabic: "الاختلاس والإسكان", transliteration: "ikhtilās wa-iskān", english: "shortened vowel or sukūn" },
    selected: word.includes("ə") ? "ikhtilas" : "sukun", options: options.map((o) => o.includes("ə") ? "ikhtilas" : "sukun"), poemLines: row.lines,
    description: word.includes("ə") ? "about two thirds of this vowel are sounded" : "this letter is read with sukūn" }];
}

/** Al-la'i in al-Ahzab, al-Mujadila and al-Talaq (965, 966). */
const allaiRule: WordRule = (word) => {
  const { positions, params, source } = word;
  if (!source || !/^(?:wa)?llāʾī$/u.test(lexicalSounds(source))) return undefined;
  const lam = positions.findIndex((p) => p.base === LAM), wasl = lam - 1, last = positions.at(-1)!, alif = positions[positions.length - 2]!;
  const way = params.allai ?? "ibdal", length = params.maddBeforeChangedHamza ?? 4;
  if (way === "tashil" && params.maddMunfasil === 4 && length === 2) throw new RangeError("With munfaṣil of four counts the alif of al-lāʾī is not shortened to two (208)");
  const own = positions.map((p, i): ReadingPosition => ({ ...p, tanwin: null, silent: null, sukun: false, shadda: i === lam, vowel: i < wasl || i === lam ? "fatha" : null,
    base: i === wasl ? HAMZAT_WASL : i === positions.length - 1 ? way === "ibdal" ? YEH : YEH_HAMZA : p.base }));
  const name = { arabic: "همز اللائي", transliteration: "hamz al-lāʾī", english: "hamzah of al-lāʾī" };
  const lines = [208, 965, 966], options = word.stop ? ["ibdal-6", "rawm-tashil-4", "rawm-tashil-2"] : ["ibdal-6", "tashil-4", "tashil-2"];
  if (way === "ibdal") {
    const items = resolveWord(own, word).map((item): ReadingItem => item.kind === "consonant" && item.origin.letter === last.letter
      ? { ...item, sakin: true, originalSakin: true, stopTail: false, lin: false } : item);
    return { items, choices: [{ origin: originOf(last), rule: "ibdal-hamzah", name, selected: "ibdal-6", options, poemLines: lines,
      description: "a sākin yāʾ stands for the hamzah, and the alif before it has six counts" }] };
  }
  own[own.length - 1] = { ...own.at(-1)!, vowel: "kasra" };
  const items = resolveWord(own, { start: word.start, stop: false }).map((item): ReadingItem =>
    item.kind === "hamzah" ? { ...item, state: "softened" } : word.stop && item.kind === "vowel" && item.origin.letter === last.letter ? { ...item, intensity: "rawm" } : item);
  const madd: MaddOverride = { origin: originOf(alif), end: last.range[1], rule: "madd-muttasil", selected: length, options: params.maddMunfasil === 4 ? [4] : [4, 2], poemLines: [208],
    description: "the alif before the softened hamzah keeps its length, or is shortened because its cause has changed" };
  return { items, maddOverrides: [madd], choices: [{ origin: originOf(last), rule: "tashil-hamzah", name, selected: `${word.stop ? "rawm-" : ""}tashil-${length}`, options, poemLines: lines,
    description: `the hamzah is softened between hamzah and yāʾ${word.stop ? " with rawm" : " in continuation"}` }] };
};

/** Fa-bashshir ibadi (439). The poem and al-Taysir give al-Susi an open ya,
 * still at a stop. Al-Wafi, after al-Nashr, holds him to read it without ya
 * in both states, so that way stands first. */
function bashshirIbad(word: WordContext): WordReading | undefined {
  const { positions, stop, params } = word, way = params.bashshirIbad ?? "hadhf";
  if (way !== "hadhf" && way !== "fath") throw new RangeError("bashshirIbad must be hadhf or fath");
  const bare = positions.filter((p) => ![YEH, SMALL_YEH].includes(p.base)), stem = writeOn(bare, "ʿibādi"), seat = positions.at(-1)!;
  if (!stem) return undefined;
  const ya: ReadingPosition = { ...seat, base: stop ? SMALL_YEH : YEH, vowel: stop ? null : "fatha", tanwin: null, shadda: false, sukun: false, silent: null };
  return { positions: way === "fath" ? [...stem, ya] : stem, choices: [{ origin: originOf(seat), rule: "ya-zaidah",
    name: { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "extra yāʾ" }, selected: way === "hadhf" ? "hadhf" : stop ? "ithbat" : "fath", options: ["hadhf", stop ? "ithbat" : "fath"], poemLines: [439],
    flagged: true, description: "al-Shāṭibiyyah and al-Taysīr give al-Sūsī an open yāʾ here, still at a stop; al-Wāfī, after al-Nashr, holds him to read without yāʾ in both states" }] };
}

/** Ha-antum (559 to 562): the alif stays and the hamza is softened. The alif
 * follows the munfasil, or stays short beside a longer one (Ghayth on Al Imran
 * 66); it is never the longer of the two. */
const haAntumRule: WordRule = (word) => {
  if (!word.source || lexicalSounds(word.source) !== "hāʾantum") return undefined;
  const positions = writeOn(word.positions, "hāʾantum"), { params } = word;
  if (!positions) return undefined;
  // Al-Duri has both lengths, tied to his munfasil; al-Susi has two counts.
  const options = params.maddMunfasilOptions?.includes(4) ? [2, 4] : [2], selected = params.haAntum ?? params.maddMunfasil;
  if (selected > params.maddMunfasil) throw new RangeError("The hāʾ of hā-antum is not longer than the munfaṣil (al-Ghayth on Āl ʿImrān 66)");
  const hamza = positions.find((p) => p.sound === 2)!, alif = positions.filter((p) => p.letter < hamza.letter && !p.silent && p.base !== HEH).at(-1)!;
  const items = resolveWord(positions, word).map((item): ReadingItem => item.kind === "hamzah" && item.origin.letter === hamza.letter ? { ...item, state: "softened" } : item);
  return { items, choices: [{ origin: originOf(hamza), rule: "hamzatayn-kalima", name: { arabic: "همز هأنتم", transliteration: "hamz ha-antum", english: "the hamzah of hā antum" },
    selected: "tashil", options: ["tashil"], description: "the hamzah of hā antum is softened after the retained alif", poemLines: [559, 560] }],
    maddOverrides: [{ origin: originOf(alif), end: hamza.range[1], rule: "madd-munfasil", selected, options, poemLines: [559, 560],
      description: "the alif of hā antum is retained before the softened hamzah" }] };
};

/** Aadan al-ula in al-Najm 50 (230 to 233): the damma of the hamza goes to the
 * lam, and the tanwin merges into it. Three ways to start on the word. */
const ulaRule: WordRule = (word) => {
  if (!word.source || !word.previousSource || lexicalSounds(word.source) !== "lʾūlā" || lexicalSounds(word.previousSource) !== "ʿādan") return undefined;
  const lam = word.positions.findIndex((p) => p.base === LAM), choice = word.start ? word.params.ulaStart ?? "original" : "connected-naql";
  if (!["original", "wasl-naql", "lam-naql", "connected-naql"].includes(choice)) throw new RangeError("Unsupported al-ūlā start");
  const original = choice === "original", fitted = writeOn(word.positions, original ? "lʾūlā" : "llūlā");
  if (!fitted || lam < 0) return undefined;
  const positions = fitted.map((p, i) => i === 0 ? { ...p, base: HAMZAT_WASL } : i === lam && !original ? { ...p, shadda: !word.start } : p);
  const items = resolveWord(positions, { start: original || choice === "wasl-naql", stop: word.stop }).map((item): ReadingItem =>
    item.kind === "wasl" && !original ? { ...item, naql: true } : item);
  const target = positions[original ? 0 : lam]!;
  return { items, choices: [{ origin: originOf(target), rule: original ? "hamzat-wasl" : "naql",
    name: { arabic: "عاداً الأولى", transliteration: "ʿādan al-ūlā", english: "the reading of ʿādan al-ūlā" },
    selected: choice, options: word.start ? ["original", "wasl-naql", "lam-naql"] : ["connected-naql"], poemLines: [230, 231, 232, 233],
    description: original ? "start with the connecting hamzah, a sākin lām and the hamzah with ḍammah" : choice === "lam-naql" ? "start on the moving lām" :
      choice === "wasl-naql" ? "start with the connecting hamzah and the moving lām" : "transfer the hamzah's ḍammah to the lām and merge the tanwīn into it" }] };
};

/** La ta'manna. The hamza stands on or after its alif, and the two are one
 * letter: al-Duri sounds it, al-Susi has the alif for it (214). */
function taamannaWord(word: WordContext, replaced: boolean): WordReading | undefined {
  const ta = word.positions[0]!, tail = word.positions.slice(-3), seat = word.positions.slice(1, -3);
  if (!seat.length || tail.map((p) => p.base).join() !== [MEEM, NOON, ALEF].join()) return undefined;
  const plainLetter = { tanwin: null, silent: null, sukun: false, shadda: false } as const;
  const hamza: ReadingPosition = { ...seat[0]!, ...plainLetter, range: [seat[0]!.range[0], seat.at(-1)!.range[1]], base: ALEF_HAMZA_ABOVE, vowel: null, sukun: true, ...(replaced ? { role: "hamza-replaced" as const } : {}) };
  return { positions: [{ ...ta, ...plainLetter, vowel: "fatha" }, hamza, ...tail.map((p, i) => ({ ...p, ...plainLetter, vowel: i < 2 ? "fatha" as const : null, shadda: i === 1 }))],
    ...(replaced ? { choices: [ibdal(originOf(hamza), [216])] } : {}) };
}

/** The nun of la ta'manna in Yusuf (773), whichever way the hamza is written. */
const isTaamanna = (word: readonly ReadingPosition[], index: number) => index === word.length - 2 && word[0]?.base === TEH && word[index]!.base === NOON &&
  !!word[index]!.shadda && word[index]!.vowel === "fatha" && word[index - 1]?.base === MEEM && word[index - 1]!.vowel === "fatha" && word.at(-1)!.base === ALEF &&
  word.slice(1, index - 1).every((p) => p.base === ALEF || HAMZA_FAMILY.has(p.base));

/** Letters whose reading is left to alignment, but which carry no sound. */
export function abuAmrReader(who: Transmitter, params: RiwayahParams): ReaderTables {
  const code = who === "duri" ? "D" as const : "S" as const, ya = possessiveYa(code);
  const added = extraYa(code, [], (word, row) => {
    if (row.lines.includes(428)) return { selected: word.params.akramani ?? "hadhf", note: "the poem names omission as the more just of the two" };
    if (row.lines.includes(429)) return { selected: word.params.ataniStop ?? "ithbat" };
    return {};
  });
  // The word is first read as Hafs has it, then the hamza of al-Susi changes.
  const addedRule: WordRule = (word) => {
    const row = word.place === undefined ? undefined : extraYaAt(word.place);
    if (!word.source || !row) return undefined;
    if (row.lines.includes(439) && who === "susi" && /^ʿibādi/u.test(lexicalSounds(word.source))) return bashshirIbad(word);
    const lexical = straight(lexicalSounds(word.source)), stem = lexical.replace(/(?:ī|iya)$/u, "i"), ya = [YEH, SMALL_YEH].includes(word.positions.at(-1)!.base);
    const written = ya ? word.positions.slice(0, -1) : word.positions, fitted = writeOn(written, stem);
    const reading = added(fitted ? { ...word, positions: ya ? [...fitted, word.positions.at(-1)!] : fitted } : word);
    if (!reading?.positions || who !== "susi" || !fitted) return reading;
    const changed = replacedHamzas(stem, word.ref?.surah ?? 0).flatMap((r) => fitted.filter((p) => p.sound === r.at).map((p) => ({ letter: p.letter, lines: r.lines, origin: originOf(p) })));
    return { ...reading, positions: reading.positions.map((p) => changed.some((c) => c.letter === p.letter) ? { ...p, role: "hamza-replaced" as const } : p),
      choices: [...reading.choices ?? [], ...changed.map((c) => ibdal(c.origin, c.lines))] };
  };
  return { params, words: [allaiRule, haAntumRule, ulaRule, addedRule, tableRule(who, ya)], families: [], possessiveYa: ya, exceptions: { ...PLAIN_EXCEPTIONS, taamanna: isTaamanna }, haPolicy: abuAmrHaPolicy };
}
export const abuAmrReading = (who: Transmitter, params: RiwayahParams) => wordReader(abuAmrReader(who, params));
