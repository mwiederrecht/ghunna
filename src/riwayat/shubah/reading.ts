import { ALEF, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, SMALL_YEH, YEH } from "../../chars.js";
import { SHUBAH, type RiwayahParams } from "../../riwayah.js";
import { tokenize, type Letter } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import { HAFS_HA_POLICY } from "../common/hafs-ha.js";
import { openingWord } from "../common/opening-words.js";
import type { LexicalChoice, SoundOrigin, VowelChoice } from "../common/phonology.js";
import { possessiveYa } from "../common/possessive-ya.js";
import { hafsSilentCarrier } from "../common/hafs-silence.js";
import { isTaamanna, type ReadingExceptions } from "../common/reading-exceptions.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { PLAIN_EXCEPTIONS } from "../common/resolve-word.js";
import { separatorAlifs } from "../common/spelling-carriers.js";
import { wordReader, type ReaderTables, type WordFamily, type WordRule } from "../common/word-reader.js";
import { FARSH } from "./farsh.js";
import { GENERAL_WORDS } from "./general-words.js";
import { raaVerb } from "./inclination.js";
import type { WordReading } from "./word-readings.js";

/** U+06EC in the table's forms, see `word-readings.ts`. */
const DOT = 0x06ec;
interface Form { readonly letters: readonly Letter[]; readonly dotted: number }
interface Site { readonly row: WordReading; readonly forms: readonly Form[]; readonly entry: FarshEntry }

const SITES = new Map<string, Site>();
for (const row of [...GENERAL_WORDS, ...FARSH]) {
  const forms = row.shubah.map((form): Form => {
    const { letters } = tokenize(form, { profile: "kfgqpc" }).words[0]!;
    return { letters, dotted: letters.findIndex((l) => l.hints.includes(DOT)) };
  });
  const names = row.shubah.map((form, i) => ({ name: form, option: row.choice ? row.ways![i]! : "fixed" }));
  for (const place of row.at) {
    if (SITES.has(place)) throw new Error(`Two rows for ${place}`);
    const [surah, ayah, word] = place.split(":").map(Number) as [number, number, number];
    SITES.set(place, { row, forms, entry: { surah, ayah, word, parameter: row.choice ?? "fixed", poemLines: row.lines as [number, ...number[]], readings: names as [typeof names[0], ...typeof names] } });
  }
}

const kind = (base: number) => HAMZA_FAMILY.has(base) ? "hamzah" : base === SMALL_YEH ? YEH : base === DAGGER_ALIF ? ALEF : base;
/** Lay the sounds of the form on the printed letters. The two readings of
 * baʾīs have the same letters in another order; for ātūnī the printed
 * connecting alif and hamzah stand for hamzah and alif. */
function place(letters: readonly Letter[], printed: readonly ReadingPosition[]): ReadingPosition[] | undefined {
  if (letters.length !== printed.length) return undefined;
  const free = new Set(printed.keys()), same = letters.every((l, i) => kind(l.base) === kind(printed[i]!.base));
  const out: ReadingPosition[] = [];
  for (const [i, l] of letters.entries()) {
    let at = same ? i : [...free].find((j) => kind(printed[j]!.base) === kind(l.base));
    if (i < 2 && printed[0]!.base === HAMZAT_WASL && letters[1]!.base === ALEF) at = i;
    if (at === undefined || !free.delete(at)) return undefined;
    // The doubling of a first letter comes from the word before it.
    out.push({ ...printed[at]!, base: l.base === SMALL_YEH && l.vowel ? YEH : l.base === ALEF && printed[at]!.base === DAGGER_ALIF ? DAGGER_ALIF : l.base, vowel: l.vowel, tanwin: l.tanwin,
      shadda: l.shadda && i > 0, sukun: false, silent: null });
  }
  return separatorAlifs(out);
}

const LIPS = { arabic: "إشمام الدال الساكنة", transliteration: "ishmām al-dāl", english: "still dāl with rounded lips" };
const BEFORE_MERGER = { arabic: "الاختلاس والإسكان قبل الإدغام", transliteration: "ikhtilās wa-iskān", english: "vowel before assimilation" };

function selectedForm(row: WordReading, params: RiwayahParams): number {
  const wanted = row.choice && params[row.choice];
  if (wanted === undefined) return 0;
  const index = row.ways!.indexOf(String(wanted));
  if (index < 0) throw new RangeError(`Shuʿbah reads this word in two ways: ${row.choice} must be ${row.ways!.join(" or ")}`);
  return index;
}

const table: WordRule = ({ ref, index, positions, params }) => {
  const site = ref && SITES.get(`${ref.surah}:${ref.ayah}:${index}`);
  if (!site) return undefined;
  const { row, forms, entry } = site, chosen = selectedForm(row, params), sounds = place(forms[chosen]!.letters, positions);
  if (!sounds) return undefined;
  const farsh = { entry, ...(row.choice ? { option: row.ways![chosen]! } : {}) };
  const dotted = Math.max(...forms.map((f) => f.dotted));
  if (dotted < 0) return { positions: sounds, farsh };
  // The way of a dotted letter is named on the letter, not on the word.
  const p = positions[dotted]!, origin: SoundOrigin = { word: p.word, letter: p.letter, range: p.range };
  const selected = row.ways![chosen]!, options = [...row.ways!], poemLines = row.lines;
  const choice: LexicalChoice = row.choice === "nimma" ? { origin, rule: "idgham-riwayah", name: BEFORE_MERGER, selected, options, poemLines,
    description: "Shuʿbah shortens the vowel before the doubled mīm, or drops it" } :
    { origin, rule: "ishmam-vowel", name: LIPS, selected, options, poemLines, ...(options.length > 1 ? { flagged: selected === "ikhtilas" } : {}),
      description: selected === "ishmam" ? "the dāl is still, and the lips are rounded for its ḍammah without a sound" :
        "the ḍammah of the dāl is shortened; this way is not in the poem but in al-Nashr II, 313–314, from al-Dānī and others" };
  const vowel: VowelChoice[] = selected === "ikhtilas" ? [{ origin, selected, options: ["ikhtilas"], poemLines }] : [];
  return { positions: sounds, choices: [choice], vowelChoices: vowel };
};

const opening: WordRule = ({ ref, index, positions }) => {
  const items = ref && openingWord(ref.surah, ref.ayah, index, positions);
  return items && { items };
};

/** The print leaves the rāʾ of raʾā without its fatḥa, which the sign of
 * inclination replaces. The lexical word gives it back. */
const raa: WordFamily = { edits: (_target, source) => {
  const index = raaVerb(source.letters);
  return index < 0 ? undefined : [{ index, vowel: "fatha" }, { index: index + 1, vowel: "fatha" }];
} };

const EXCEPTIONS: ReadingExceptions = { ...PLAIN_EXCEPTIONS, taamanna: isTaamanna, longWawAtStop: true,
  // The two texts are spelled alike, so the letters without a sound are the
  // same. Only al-ẓunūnā, al-rasūlā and al-sabīlā keep their alif in
  // connection (969); his salāsilan and qawārīran have tanwīn in the table.
  silentCarrier: (word, index, context) => {
    const silent = hafsSilentCarrier(word, index, context);
    return silent === "wasl" && word[0]?.base === HAMZAT_WASL ? undefined : silent;
  } };

export const SHUBAH_READER: ReaderTables = {
  params: SHUBAH, words: [table, opening], families: [raa], possessiveYa: possessiveYa("B"),
  exceptions: EXCEPTIONS,
  // He shortens yarḍahu as Ḥafṣ does (164), but does not link fīhi muhānan
  // (159): the rule for a hāʾ after a still letter holds there.
  haPolicy: () => ({ isKinayah: HAFS_HA_POLICY.isKinayah,
    treatment: (origin, reading) => { const t = HAFS_HA_POLICY.treatment!(origin, reading); return t === "sila" ? "regular" : t; },
    poemLines: (origin, reading) => HAFS_HA_POLICY.treatment!(origin, reading) === "sila" ? undefined : HAFS_HA_POLICY.poemLines!(origin, reading) }),
};
export const shubahReading = wordReader(SHUBAH_READER);
