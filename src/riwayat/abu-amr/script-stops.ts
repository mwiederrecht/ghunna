import { ALEF, HEH, NOON, SHEEN, TEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { LexicalChoice, Reading, ReadingItem } from "../common/phonology.js";
import { straight } from "./sounds.js";
import { soundedWords } from "./stream.js";

/** Stopping by the script (376 to 386): the words on which Abu Amr stops
 * otherwise than they are written, or where the readers part and he keeps to
 * the writing. The ordinary open ta of the feminine (378) is in the core. */
type Consonant = Extract<ReadingItem, { kind: "consonant" }>;
const NAMES = {
  rasm: { arabic: "الوقف على مرسوم الخط", transliteration: "al-waqf ʿalā marsūm al-khaṭṭ", english: "stop by the script" },
  ta: { arabic: "الوقف على التاء المفتوحة بالتاء", transliteration: "al-waqf bi-l-tāʾ", english: "stop with tāʾ on an open tāʾ" },
} as const;

/** Singular for Abu Amr, though written with an open ta because others read a
 * plural: he stops with ha (al-Nashr II 129 to 130 on these very words). */
const SINGULAR = /^(?:ġayābati|ṯamaratin|bayyinatin)$/u;
const KEEPS_TA: readonly (readonly [RegExp, readonly number[], string])[] = [
  [/^(?:l+āta|marḍāt[ai]|walāta|hayhāta)$/u, [379], "al-Kisāʾī alone, with al-Bazzī in hayhāta, stops here with hāʾ; Abū ʿAmr keeps the tāʾ as it is written"],
  [/^yāʾabati$/u, [380], "Ibn Kathīr and Ibn ʿĀmir stop here with hāʾ; Abū ʿAmr keeps the tāʾ as it is written"],
];

export function scriptStops(reading: Reading, params: RiwayahParams): Reading {
  const stopped = new Set(reading.items.flatMap((i) => i.kind === "word-boundary" && i.stop ? [i.afterWord] : []));
  if (!stopped.size) return reading;
  let items: ReadingItem[] = [...reading.items];
  const choices: LexicalChoice[] = [], words = soundedWords(reading);
  for (const [at, word] of words.entries()) {
    if (!stopped.has(word.index)) continue;
    const text = straight(word.text), own = (i: ReadingItem) => "origin" in i && i.origin.word === word.index;
    const last = items.filter((i): i is Consonant => own(i) && i.kind === "consonant").at(-1);
    if (!last) continue;
    const swap = (from: ReadingItem, to: readonly ReadingItem[]) => { items = items.flatMap((i) => i === from ? to : [i]); };
    const name = (origin: Consonant["origin"], rule: LexicalChoice["rule"], label: LexicalChoice["name"], selected: string, options: readonly string[], poemLines: readonly number[], description: string, flagged = false) =>
      choices.push({ origin, rule, name: label, selected, options, poemLines, description, ...(flagged ? { flagged } : {}) });

    if (last.sourceBase === TEH && SINGULAR.test(text)) { swap(last, [{ ...last, base: HEH, feminineOpenTaStop: "ha" }]); continue; }
    const ta = KEEPS_TA.find(([w]) => w.test(text)) ?? (text === "ḏāta" && /^bahǧatin|^bahjatin/u.test(straight(words[at + 1]?.text ?? "")) ? KEEPS_TA[0] : undefined);
    if (ta && last.sourceBase === TEH) { name(last.origin, "waqf-ta-maftuha", NAMES.ta, "ta", ["ta"], ta[1], ta[2]); continue; }

    // Words with a written alif that the readers treat differently at a stop.
    const alif = /^(?:salāsil[aā]|qawārīr[aā]|lẓẓunūna|lrrasūla|lssabīla)$/u.test(text) && items.filter(own).at(-1)!;
    if (alif && "origin" in alif && (alif.kind === "vowel" || alif.kind === "omitted" && alif.base === ALEF) && reading.verseRef && [33, 76].includes(reading.verseRef.surah)) {
      const sounded = alif.kind === "vowel" && alif.length === "long", lines = reading.verseRef.surah === 33 ? [969] : [1093, 1094, 1095];
      name(alif.origin, "waqf-rasm", NAMES.rasm, sounded ? "alif" : "no-alif", [sounded ? "alif" : "no-alif"], lines,
        sounded ? "the written alif, silent in connection, is sounded at a stop" : "the written alif is silent in connection and at a stop as well");
      continue;
    }
    if (/^ḥāšā$/u.test(text) && last.base === SHEEN) {
      // Al-Taysir on Yusuf: an alif in connection, and none at a stop, after the writing.
      items = items.flatMap((i): ReadingItem[] => i === last ? [{ ...last, sakin: true, stopTail: true, sourceVowel: "fatha" }] :
        own(i) && i.kind === "vowel" && items.indexOf(i) > items.indexOf(last) ? i.length === "long" && "origin" in i && i.origin.letter !== last.origin.letter ? [{ kind: "omitted", origin: i.origin, reason: "script-stop" }] : [] : [i]);
      name(last.origin, "waqf-rasm", NAMES.rasm, "no-alif", ["no-alif"], [779], "Abū ʿAmr sounds an alif after the shīn in connection, and stops without it as the word is written");
      continue;
    }
    if (/^(?:wa|fa)kaʾayyin$/u.test(text) && last.base === NOON) {
      // The nun is the tanwin of ayyin, written out: it falls at a stop.
      const ya = items.slice(0, items.indexOf(last)).filter((i): i is Consonant => own(i) && i.kind === "consonant").at(-1)!;
      items = items.flatMap((i): ReadingItem[] => i === last ? [{ kind: "omitted", origin: last.origin, reason: "script-stop", base: NOON }] :
        i === ya ? [{ ...ya, sakin: true }] : i.kind === "vowel" && own(i) && i.origin.letter === ya.origin.letter ? [] : [i]);
      name(ya.origin, "waqf-rasm", NAMES.rasm, "ya", ["ya"], [380], "Abū ʿAmr stops on the doubled yāʾ and leaves out the nūn, which is the written tanwīn of ayyin");
    } else if (/^(?:yā)?ʾayyuha$/u.test(text)) {
      swap(last, [{ ...last, sakin: false, originalSakin: false, stopTail: false }, { kind: "vowel", origin: last.origin, vowel: "fatha", length: "short" },
        { kind: "vowel", origin: last.origin, vowel: "fatha", length: "long", carrier: "alif" }]);
      name(last.origin, "waqf-rasm", NAMES.rasm, "alif", ["alif"], [382, 383], "the alif of ayyuhā is missing from the writing here; Abū ʿAmr sounds it at a stop");
    } else if (/^(?:fa)?māli$/u.test(text) && last.sourceVowel === "kasra" && /^(?:hāḏā|hāʾulāʾi|llaḏīna)/u.test(straight(words[at + 1]?.text ?? ""))) {
      const way = params.maLiStop ?? "ma";
      if (way !== "ma" && way !== "lam") throw new RangeError("maLiStop must be ma or lam");
      if (way === "ma") swap(last, [{ kind: "omitted", origin: last.origin, reason: "script-stop", base: last.base }]);
      name(last.origin, "waqf-rasm", NAMES.rasm, way, ["ma", "lam"], [381], `${way === "ma" ? "Abū ʿAmr stops on mā and leaves the lām for the next word" : "the stop is on the lām, as it is written"}; the poem gives him mā, al-Nashr permits either for every reader. A stop of need or trial only: start again from mā`, true);
    } else if (/^waykaʾanna(?:h[uū])?$/u.test(text)) {
      const way = params.waykaannaStop ?? "whole";
      if (way !== "whole" && way !== "kaf") throw new RangeError("waykaannaStop must be whole or kaf");
      if (way === "kaf") {
        const hamza = items.findIndex((i) => own(i) && i.kind === "hamzah"), kaf = items.slice(0, hamza).filter((i): i is Consonant => own(i) && i.kind === "consonant").at(-1)!;
        items = items.flatMap((i, k): ReadingItem[] => i === kaf ? [{ ...kaf, sakin: true, stopTail: true }] : i.kind === "vowel" && own(i) && i.origin.letter === kaf.origin.letter ? [] :
          k >= hamza && own(i) && "origin" in i ? i.kind === "vowel" ? [] : [{ kind: "omitted", origin: i.origin, reason: "script-stop" }] : [i]);
        name(kaf.origin, "waqf-rasm", NAMES.rasm, way, ["whole", "kaf"], [384], "the poem lets Abū ʿAmr stop on the kāf and start again from anna; al-Wāfī holds the stop on the whole word to be the sound one", true);
      } else name(last.origin, "waqf-rasm", NAMES.rasm, way, ["whole", "kaf"], [384], "the stop is on the whole word, as it is written; the poem also lets Abū ʿAmr stop on the kāf", true);
    } else if (text === "ʾayyan" && /^mā/u.test(straight(words[at + 1]?.text ?? "")))
      name(last.origin, "waqf-rasm", NAMES.rasm, "ayyan", ["ayyan"], [385], "the poem places the stop of Abū ʿAmr on mā; al-Nashr permits it on ayyan as well for every reader. Start again from ayyan", true);
    else if (text === "ʾayyanmā") name(last.origin, "waqf-rasm", NAMES.rasm, "ma", ["ma"], [385], "the stop is on mā");
  }
  return choices.length || items.length !== reading.items.length || items.some((i, k) => i !== reading.items[k])
    ? { ...reading, items, lexicalChoices: [...reading.lexicalChoices ?? [], ...choices] } : reading;
}
