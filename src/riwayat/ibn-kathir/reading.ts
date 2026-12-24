import { ALEF, HAMZA, HAMZA_FAMILY, HEH, LAM, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Letter } from "../../tokenizer.js";
import { hafsSilentCarrier } from "../common/hafs-silence.js";
import type { LexicalChoice, MaddOverride, SoundOrigin } from "../common/phonology.js";
import { isTaamanna, type ReadingExceptions } from "../common/reading-exceptions.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { waslVerbVowel } from "../common/wasl-verb-vowel.js";
import { wordReader, type WordContext, type WordReading, type WordRule } from "../common/word-reader.js";
import { ALLAI } from "./allai.js";
import { DOUBLED_TA, doubledTa } from "./doubled-ta.js";
import { farshAt } from "./farsh.js";
import { ibnKathirHaPolicy } from "./junctions.js";
import { formLetters, place, spelled } from "./letters.js";
import { lexicalForm, type Transmitter } from "./lexical.js";
import { chosen, waysOf, type OptionName } from "./options.js";
import { lexicalStop, STOPS } from "./stops.js";
import { kufanSite } from "./verses.js";
import { IDAFA_GENERAL, IDAFA_SITES } from "./ya-idafa.js";
import { IDAFA_BEFORE_HAMZA, IDAFA_NAMED, ZAWAID_NAMED } from "./ya-sites.js";
import { YA_ZAWAID, type YaPresence } from "./ya-zawaid.js";

/** Words that the alignment leaves without a partner. The reading is that of
 * the lexical text, or of the farsh table where it names them. */
const UNPAIRED: Readonly<Record<string, string>> = {
  "2:140:2": "إِنَّ", "6:91:26": "قَرَاطِيسَ", "15:7:0": "لَومَا", "16:43:7": "إِلَيهِم", "21:7:6": "إِلَيهِم", "22:48:0": "وَكَأَيِّن",
  "27:20:3": "مَالِيَ", "27:25:12": "وَمَا", "29:20:12": "ٱلءَاخِرَةَ", "34:40:5": "لِلمَلَٰئِكَةِ", "36:1:0": "يس", "37:16:6": "لَمَبعُوثُونَ",
  "38:1:0": "ص", "50:1:0": "ق", "75:20:3": "ٱلعَاجِلَةَ", "75:21:1": "ٱلءَاخِرَةَ", "112:4:4": "أَحَدٌ",
};
/** The option that chooses between the forms of a farsh row, in the order of
 * the row. */
const FORM_OPTIONS: Readonly<Record<string, OptionName>> = {
  "la-adraakum-and-la-uqsim": "laQasam", "yais-forms": "yayas", suq: "suqHamza", "raahu-istaghna": "raahuAlaq" };
/** What each way of these words sounds like. */
const HAMZA_WAYS: Readonly<Partial<Record<OptionName, Readonly<Record<string, string>>>>> = {
  yayas: { ibdal: "the hamzah becomes an alif, which stands before the yāʾ with fatḥah", tahqiq: "the sākin yāʾ comes first and the hamzah after it is kept" },
  suqHamza: { hamz: "Qunbul reads a sākin hamzah in place of the wāw", "hamz-waw": "Qunbul's second way reads a hamzah with ḍammah and a long wāw after it" },
  raahuAlaq: { qasr: "Qunbul reads the hamzah with a short fatḥah, without the alif after it", madd: "Qunbul's second way reads the alif after the hamzah" },
};

const originOf = (p: ReadingPosition): SoundOrigin => ({ word: p.word, letter: p.letter, range: p.range });
const YA_IDAFAH = { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" };
const YA_ZAIDAH = { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "extra yāʾ" };

/** A possessive yāʾ: its vowel in connection and the ways of each reader. */
interface Idafa { readonly poemLines: readonly number[]; readonly bazzi: readonly string[]; readonly qunbul: readonly string[] }
const IDAFA = new Map<string, Idafa>();
for (const [kind, sites] of Object.entries(IDAFA_BEFORE_HAMZA)) {
  const rule = IDAFA_GENERAL.find((entry) => entry.context === `qat-hamza-${kind}`)!;
  for (const site of sites.split(" ")) IDAFA.set(site, { poemLines: rule.poemLines, bazzi: [rule.bazzi], qunbul: [rule.qunbul] });
}
IDAFA_NAMED.split(" ").forEach((site, i) => { if (IDAFA_SITES[i]!.bazzi[0] !== "omitted") IDAFA.set(site, IDAFA_SITES[i]!); });
const ZAWAID = new Map(ZAWAID_NAMED.split(" ").map((site, i) => [site, YA_ZAWAID[i]!]));

/** The word as this transmitter reads it, before its junctions: a lexical
 * form where it differs from the aligned word, else the aligned letters. */
function lettersAt(reader: Transmitter, word: WordContext, site: string, part: number, parts: number): { letters: readonly Letter[]; id?: string; option?: OptionName; poemLines?: readonly number[] } | undefined {
  const known = UNPAIRED[site] ?? (word.source ? lexicalForm(spelled(word.source)) : undefined);
  const { forms, ruling, changed: read } = farshAt(reader, site, known);
  if (!forms.length) return;
  const option = ruling && forms.length > 1 ? FORM_OPTIONS[ruling.id] : undefined;
  let form = forms[0]!;
  if (option) {
    const ways = waysOf(reader, option);
    form = forms[Math.max(0, ways.indexOf(chosen(reader, word.params, option)))]!;
  }
  // One Kūfan word can be written as two (SPANS), and Qunbul's la-uqsimu is
  // written as two words with an alif that he does not read.
  if (parts === 2) {
    const at = form.includes(" ") ? form.indexOf(" ") : 2;
    form = part ? form.slice(at).trim() : form.slice(0, at);
  }
  const changed = read || parts === 2 || !word.source || site in UNPAIRED;
  const letters = changed ? form.split(" ").flatMap((piece) => formLetters(piece)) : word.source!.letters;
  return { letters, ...(ruling ? { id: ruling.id, poemLines: ruling.poemLines } : {}), ...(option ? { option } : {}) };
}

/** The word without a yāʾ that the print adds in small, and that letter. */
function bareEnd(positions: readonly ReadingPosition[]): { stem: ReadingPosition[]; written?: ReadingPosition } {
  const end = positions.at(-1)!;
  return end.base === SMALL_YEH ? { stem: positions.slice(0, -1), written: end } : { stem: [...positions] };
}
const long = (after: ReadingPosition, base: number): ReadingPosition =>
  ({ ...after, letter: after.letter + 1, base, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null });

/** The word rule of one transmitter. It decides every word of a verse whose
 * place is known, so no printed sign takes part in a reading. */
export function wordRule(reader: Transmitter): WordRule {
  return (word): WordReading | undefined => {
    const { ref, params, stop, start } = word;
    if (!ref || !word.positions.length) return;
    if (ref.ayah < 1) return word.source ? { positions: place(word.source.letters, word.positions) } : undefined;
    const { site, part, parts } = kufanSite(reader, ref.surah, ref.ayah, word.index);
    const found = lettersAt(reader, word, site, part, parts);
    if (!found) return;
    let positions = place(found.letters, word.positions);
    const choices: LexicalChoice[] = [], maddOverrides: MaddOverride[] = [], last = () => positions.at(-1)!;
    const choice = (at: ReadingPosition, entry: Omit<LexicalChoice, "origin">) => choices.push({ origin: originOf(at), ...entry });

    // The possessive yāʾ (387–419).
    const idafa = part === parts - 1 ? IDAFA.get(site) : undefined;
    if (idafa) {
      const connected = idafa[reader], options = stop ? ["sukun"] : [...connected];
      const selected = stop ? "sukun" : connected.length > 1 ? chosen(reader, params, "waliyaDin") : connected[0]!;
      const ya = last();
      if (ya.base === YEH || ya.base === 0x0649) positions = [...positions.slice(0, -1), { ...ya, base: YEH, vowel: stop || selected === "fath" ? "fatha" : null, sukun: false }];
      choice(ya, { rule: "ya-idafah", name: YA_IDAFAH, selected, options, poemLines: idafa.poemLines,
        description: stop ? "the possessive yāʾ is sākin at the stop" : options.length > 1 ? "the possessive yāʾ is transmitted here both with fatḥah and with sukūn" :
          selected === "fath" ? "the possessive yāʾ is opened with fatḥah in connection" : "the possessive yāʾ is sākin here" });
    }
    // The added yāʾ (420–441).
    const zaida = ZAWAID.get(site);
    if (zaida) {
      const ways = stop ? zaida[reader].stop : zaida[reader].connected, name = (way: YaPresence) => way === "retained" ? "ithbat" : "hadhf";
      const selected = ways.length > 1 ? chosen(reader, params, "wadiStop") : name(ways[0]!);
      const { stem, written } = bareEnd(positions), end = stem.at(-1)!;
      positions = stem;
      // Ātāni (27:36) has neither the vowel of the yāʾ nor the yāʾ.
      if (zaida.poemLines[0] === 429 && end.base !== 0x0646) positions = positions.slice(0, -1);
      if (selected === "ithbat") positions = [...positions, { ...long(end, YEH), range: (written ?? end).range }];
      if (zaida.bazzi.connected[0] === "retained" || zaida.qunbul.connected[0] === "retained")
        choice(written ?? end, { rule: "ya-zaidah", name: YA_ZAIDAH, selected, options: ways.map(name), poemLines: zaida.poemLines,
          description: selected === "ithbat" ? "the yāʾ that is not written is read here" : "the yāʾ is left out here, as it is written" });
    }
    stopForm(reader, word, site, positions, choice, (changed) => { positions = changed; });

    // Al-Bazzī's doubled tāʾ (526–535).
    const doubled = doubledTa(reader, site, start);
    if (doubled) {
      const before = DOUBLED_TA.find((entry) => entry.site === site)!.before, at = before === "fa" || before === "lam" ? 1 : 0;
      positions = positions.map((p, i) => i === at ? { ...p, shadda: true } : p);
      choice(positions[at]!, { rule: "idgham-mithlayn", name: { arabic: "تاءات البزي", transliteration: "tāʾāt al-Bazzī", english: "al-Bazzī's doubled tāʾ" },
        selected: "idgham", options: ["idgham"], poemLines: doubled.poemLines,
        description: "al-Bazzī merges the first of the verb's two tāʾs into the second; a start on this word has a single tāʾ" });
    }
    if (found.id === "la-anatakum" && waysOf(reader, "laanatakum").length > 1) {
      const selected = chosen(reader, params, "laanatakum"), soft = selected === "tashil";
      choice(positions[1]!, { rule: soft ? "tashil-hamzah" : "tahqiq-hamzah", name: { arabic: "لأعنتكم", transliteration: "la-aʿnatakum", english: "hamzah of la-aʿnatakum" },
        selected, options: ["tashil", "tahqiq"], poemLines: found.poemLines!, description: soft ? "al-Bazzī softens this hamzah" : "al-Bazzī's second way keeps this hamzah" });
    }
    if (found.option && found.option in HAMZA_WAYS && waysOf(reader, found.option).length > 1) {
      const selected = chosen(reader, params, found.option), replaced = selected === "ibdal";
      const at = positions.find((p) => p.letter > 0 && (replaced ? p.base === ALEF : HAMZA_FAMILY.has(p.base)))!;
      choice(at, { rule: replaced ? "ibdal-hamzah" : "tahqiq-hamzah", name: { arabic: "الهمز في الكلمة", transliteration: "al-hamz fī l-kalimah", english: "hamzah of this word" },
        selected, options: waysOf(reader, found.option).map(String), poemLines: found.poemLines!, description: HAMZA_WAYS[found.option]![selected]! });
    }
    if (found.option === "laQasam" && waysOf(reader, "laQasam").length > 1) {
      const selected = chosen(reader, params, "laQasam"), lam = positions.findIndex((p) => p.base === LAM);
      // The alif that is not read is named here once, not also as a carrier.
      const unread = positions.find((p) => p.silent === "always");
      if (selected === "hadhf") positions = positions.filter((p) => p !== unread);
      choice(unread ?? positions[lam + 1] ?? positions[lam]!, { rule: selected === "hadhf" ? "silent" : "madd-munfasil", name: { arabic: "لام القسم أو لا النافية", transliteration: "lām al-qasam aw lā", english: "the lām with or without alif" },
        selected, options: ["hadhf", "ithbat"], poemLines: found.poemLines!, description: selected === "hadhf" ? "the lām has no alif here" : "the lām has its alif here" });
      // Al-Bazzī's print writes both parts of 75:1 as one word.
      if (selected === "ithbat" && site === "75:1:0") maddOverrides.push({ origin: originOf(positions[lam + 1]!), end: positions[lam + 2]!.range[1], rule: "madd-munfasil",
        selected: 2, options: [2], poemLines: [168, 744], description: "the alif of lā stands before the hamzah of the next word, written together here" });
    }
    const allai = found.id === "allai" ? allaiReading(reader, params, stop, positions) : undefined;
    if (allai) { positions = allai.positions; choices.push(allai.choice); if (allai.madd) maddOverrides.push(allai.madd); }

    const sui = suiReading(reader, word, site, positions);
    if (sui) return sui;
    return { positions, ...(choices.length ? { choices } : {}), ...(maddOverrides.length ? { maddOverrides } : {}) };
  };
}

/** What changes on the last letter of a word only because of the stop. */
function stopForm(reader: Transmitter, word: WordContext, site: string, positions: readonly ReadingPosition[],
  choice: (at: ReadingPosition, entry: Omit<LexicalChoice, "origin">) => void, set: (changed: ReadingPosition[]) => void): void {
  const { params, stop } = word, end = positions.at(-1)!;
  // 1093–1094. The alif is silent in connection for both transmitters.
  if (site === "76:4:3" && stop) {
    const selected = chosen(reader, params, "salsilaStop");
    set(positions.map((p) => p === end ? { ...p, silent: selected === "madd" ? "wasl" : "always" } : p));
    if (waysOf(reader, "salsilaStop").length > 1) choice(end, { rule: "waqf-vowel", name: { arabic: "الوقف على سلاسل", transliteration: "al-waqf ʿalā salāsila", english: "stop on salāsila" },
      selected, options: ["qasr", "madd"], poemLines: STOPS_SALASIL, description: selected === "madd" ? "the stop sounds the final alif" : "the stop is on the sākin lām, without the alif" });
    return;
  }
  if (!stop) return;
  const ruling = lexicalStop(reader, positions.filter((p) => p.silent !== "always").map((p) => spelled({ letters: [p] } as never)).join(""));
  if (site === "50:41:2") {
    const selected = chosen(reader, params, "yunadiStop");
    if (selected === "ithbat") set([...positions, long(end, YEH)]);
    choice(end, { rule: "ya-zaidah", name: YA_ZAIDAH, selected, options: ["ithbat", "hadhf"], poemLines: [1045],
      description: selected === "ithbat" ? "the stop on yunādi restores the yāʾ" : "the stop on yunādi follows the writing, without the yāʾ" });
  } else if (ruling?.id === STOPS.fourWithYa.id) {
    const { stem, written } = bareEnd(positions), last = stem.at(-1)!;
    set([...stem.slice(0, -1), { ...last, tanwin: null, vowel: "kasra" }, { ...long(last, YEH), range: (written ?? last).range }]);
    choice(written ?? last, { rule: "ya-zaidah", name: YA_ZAIDAH, selected: "ithbat", options: ["ithbat"], poemLines: ruling.poemLines, description: "Ibn Kathīr stops on this word with its yāʾ and joins it with tanwīn" });
  } else if (ruling?.id === STOPS.interrogativeMa.id && ruling.ways.length > 1) {
    const selected = chosen(reader, params, "interrogativeMaStop");
    if (selected === "ha") set([...positions, { ...long(end, HEH), sukun: true }]);
    choice(end, { rule: "waqf-vowel", name: { arabic: "الوقف على ما الاستفهامية", transliteration: "al-waqf ʿalā mā al-istifhāmiyyah", english: "stop on the shortened interrogative mā" },
      selected, options: ["ha", "no-ha"], poemLines: ruling.poemLines, description: selected === "ha" ? "al-Bazzī adds a sākin hāʾ at the stop" : "the stop is on the sākin mīm" });
  }
}
const STOPS_SALASIL = [1093, 1094] as const;

/** Al-lāʾī for al-Bazzī (965–966): a sākin yāʾ in place of the hamzah, or the
 * softened hamzah, at a stop with rawm. */
function allaiReading(reader: Transmitter, params: RiwayahParams, stop: boolean, positions: ReadingPosition[]) {
  if (reader !== "bazzi") return;
  const name = stop ? "allaiStop" as const : "allaiWasl" as const, selected = chosen(reader, params, name), alif = positions.at(-2)!, end = positions.at(-1)!;
  const replaced = selected === "ibdal-6";
  const changed = [...positions.slice(0, -1), { ...end, base: replaced ? YEH : HAMZA, vowel: replaced ? null : "kasra" as const, sukun: replaced }];
  const choice: LexicalChoice = { origin: originOf(end), rule: replaced ? "ibdal-hamzah" : "tashil-hamzah", name: { arabic: "همز اللائي", transliteration: "hamz al-lāʾī", english: "hamzah of al-lāʾī" },
    selected, options: waysOf(reader, name).map(String), poemLines: ALLAI.poemLines,
    description: replaced ? "the hamzah is replaced by a sākin yāʾ, and the alif before it has six counts" : `the hamzah is softened between hamzah and yāʾ${stop ? ", with rawm at the stop" : ""}` };
  const madd: MaddOverride | undefined = replaced ? undefined : { origin: originOf(alif), end: end.range[1], rule: "madd-muttasil", selected: Number(selected.at(-1)), options: [4, 2],
    poemLines: [208, 965, 966], description: "before a softened hamzah the alif keeps four counts or is shortened to two" };
  return { positions: changed, choice, madd };
}

/** Bi-s-sūʾi illā for al-Bazzī (204–205): the hamzah becomes a wāw that takes
 * in the wāw before it. The other way is the general softening. */
function suiReading(reader: Transmitter, word: WordContext, site: string, positions: readonly ReadingPosition[]): WordReading | undefined {
  if (reader !== "bazzi" || site !== "12:53:6" || word.stop || !word.next || chosen(reader, word.params, "suiIlla") !== "ibdal-idgham") return;
  const waw = positions.findIndex((p) => p.base === WAW), next = word.next[0]!;
  const merged = positions.slice(0, waw + 1).map((p, i) => i === waw ? { ...p, vowel: "kasra" as const, shadda: true, sukun: false, range: [p.range[0], positions.at(-1)!.range[1]] as const } : p);
  return { positions: merged, crossHamzas: [{ first: originOf(merged.at(-1)!), second: originOf(next), changed: "first", selected: "ibdal-idgham", options: ["ibdal-idgham", "tashil"],
    poemLines: [203, 204, 205], description: "the first hamzah becomes wāw and merges with the wāw before it" }] };
}

const EXCEPTIONS: ReadingExceptions = {
  // No inclination and no softened hamzah of Ḥafṣ's. The silent letters of
  // the lexical text are the same for every reader.
  softenedHamza: () => false, inclinedVowel: () => false, waslVerbVowel, silentCarrier: hafsSilentCarrier, taamanna: isTaamanna,
};

export const ibnKathirReader = (reader: Transmitter, params: RiwayahParams) =>
  wordReader({ params, words: [wordRule(reader)], families: [], exceptions: EXCEPTIONS, haPolicy: ibnKathirHaPolicy });
