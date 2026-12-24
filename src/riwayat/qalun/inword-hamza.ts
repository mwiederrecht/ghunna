import { ALEF, ALEF_HAMZA_ABOVE, DAGGER_ALIF, DAL, HAMZA, HAMZA_FAMILY, HEH, LAM, MEEM, NOON, SHEEN, TEH, TEH_MARBUTA, WAW, WAW_HAMZA, YEH, YEH_HAMZA } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import type { LetterEdit } from "../common/align-word.js";
import type { FarshEntry } from "../common/farsh.js";
import type { InWordHamzaPolicy } from "../common/inword-hamza.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { nextConsonant } from "../common/reading-rules.js";
import { resolveWord } from "../common/resolve-word.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";

/* Two and three hamzahs in one word (183–201, 1022). */

/** General Qālūn tashīl and alif separation. Triple-hamzah words require a
 * dedicated lexical treatment and are conservatively left to that table. */
export const qalunInWordHamzaPolicy: InWordHamzaPolicy = (first, second, reading, params) => {
  if (!reading.verseRef || first.vowel !== "fatha") return undefined;
  if (reading.verseRef.surah === 43 && reading.verseRef.ayah === 18 && first.origin.word === 7 &&
      first.origin.letter === 0 && second.origin.letter === 1 && second.sourceVowel === "damma") {
    const selected = params.ashhaduFasl ?? "fasl";
    return { action: "soften-waw", insertAlif: selected === "fasl", selected: `tashil-${selected}`,
      options: ["tashil-fasl", "tashil-no-fasl"], poemLines: [1022] };
  }
  const firstIndex = reading.items.findIndex((item) => item.kind === "hamzah" && item.origin.word === first.origin.word && item.origin.letter === first.origin.letter);
  for (let i = firstIndex - 1; i >= 0; i--) {
    const item = reading.items[i]!;
    if (item.kind === "word-boundary" || item.kind === "verse-boundary") break;
    if (item.kind === "hamzah" && item.origin.word === first.origin.word) return undefined;
    if (item.kind === "vowel" && item.length === "long" && item.cause !== "hamza-fasl") break;
    if (item.kind === "consonant" || item.kind === "tanwin" || item.kind === "unresolved" || item.kind === "wasl") break;
  }
  const vowel = second.vowel ?? second.sourceVowel;
  if (vowel !== "fatha" && vowel !== "kasra" && vowel !== "damma") return undefined;
  const index = reading.items.findIndex((item) => item.kind === "hamzah" && item.origin.word === second.origin.word && item.origin.letter === second.origin.letter);
  const mim = nextConsonant(reading, index);
  if (mim && !mim.external && mim.sound.kind === "hamzah" && mim.sound.origin.word === second.origin.word) return undefined;
  const end = mim && !mim.external ? nextConsonant(reading, mim.index) : undefined;
  const aimmah = vowel === "kasra" && !!mim && !mim.external && mim.sound.kind === "consonant" && mim.sound.base === MEEM && mim.sound.geminated &&
    !!end && !end.external && end.sound.kind === "consonant" && end.sound.origin.word === second.origin.word &&
    (end.sound.sourceBase === TEH_MARBUTA || end.sound.base === TEH_MARBUTA || end.sound.base === HEH);
  const insertAlif = !aimmah;
  const selected = insertAlif ? "tashil-fasl" : "tashil-no-fasl";
  return { action: vowel === "fatha" ? "soften-alif" : vowel === "kasra" ? "soften-ya" : "soften-waw",
    insertAlif, selected, options: [selected], poemLines: aimmah ? [183, 199] : [183, 196, 200] };
};

/** In aʾimmah, Qālūn softens the second hamzah without a separating alif
 * (al-Wāfī on Shāṭibiyyah 183 and 199). */
export function qalunAimmahHamzah(target: readonly ReadingPosition[], source: Word): LetterEdit[] | undefined {
  const index = source.letters.length - 3, prior = source.letters[index - 1], [original, mim, end] = source.letters.slice(index);
  if (index < 1 || target.length !== source.letters.length || target[index]?.base !== YEH || !prior || !HAMZA_FAMILY.has(prior.base) || prior.vowel !== "fatha" ||
      original?.base !== YEH_HAMZA || original.vowel !== "kasra" || mim?.base !== MEEM || !mim.shadda || end?.base !== TEH_MARBUTA) return undefined;
  return [{ index, base: YEH_HAMZA, vowel: "kasra" }];
}

type Site = Extract<FarshEntry<"tashil-no-fasl">, { readonly surah: number }> & { readonly bases: readonly number[] };
const names = [{ name: "tashīl without a separating alif", option: "tashil-no-fasl" }] as const;
/** Al-Wāfī on 189–194: the third hamzah becomes an alif, and no extra
 * separating alif is inserted between the first and softened second. */
export const QALUN_TRIPLE_HAMZA: readonly Site[] = [
  { surah: 7, ayah: 122, word: 2, parameter: "tripleHamza", readings: names, poemLines: [189, 190, 191, 192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, MEEM, NOON, TEH, MEEM] },
  { surah: 20, ayah: 70, word: 1, parameter: "tripleHamza", readings: names, poemLines: [189, 190, 191, 192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, MEEM, NOON, TEH, MEEM] },
  { surah: 26, ayah: 48, word: 1, parameter: "tripleHamza", readings: names, poemLines: [189, 190, 191, 192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, MEEM, NOON, TEH, MEEM] },
  { surah: 43, ayah: 58, word: 1, parameter: "tripleHamza", readings: names, poemLines: [192, 194], bases: [HAMZA, ALEF, DAGGER_ALIF, LAM, HEH, TEH, NOON, ALEF] },
];

export function qalunTripleHamza(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => i === 0 || i === 1 ? { ...p, base: HAMZA, vowel: "fatha" as const, shadda: false, silent: null } :
    i === 2 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const items: ReadingItem[] = [];
  for (const item of resolveWord(normalized, { start, stop })) {
    if (item.kind === "hamzah" && item.origin.letter === 1) { items.push({ ...item, state: "softened" }); continue; }
    if (item.kind === "vowel" && item.origin.letter === 2 && item.length === "long") {
      items.push({ kind: "hamzah", origin: item.origin, base: HAMZA, state: "replaced", vowel: null });
      items.push({ ...item, cause: "hamza-replacement" });
      continue;
    }
    items.push(item);
  }
  const second = positions[1]!;
  return { items, choice: { origin: { word: second.word, letter: second.letter, range: second.range }, rule: "hamzatayn-kalima",
    name: { arabic: "الهمزات الثلاث", transliteration: "al-hamazāt al-thalāth", english: "three hamzahs in one word" },
    selected: "tashil-no-fasl", options: ["tashil-no-fasl"], poemLines: site.poemLines,
    description: "the second hamzah is softened without a separating alif; the third is replaced by alif" } };
}

/** Al-Wāfī on 1022: Qālūn softens the second, ḍammah hamzah with or
 * without the separating alif. The Madanī word count is used here. */
export const QALUN_ASHHADU = {
  surah: 43, ayah: 18, word: 7, parameter: "ashhaduFasl",
  readings: [{ name: "tashīl with separating alif", option: "fasl" },
    { name: "tashīl without separating alif", option: "no-fasl" }], poemLines: [1022],
} as const;

export function qalunAshhadu(positions: readonly ReadingPosition[], start: boolean, stop: boolean,
  selected: "fasl" | "no-fasl"): ReadingItem[] | undefined {
  const bases = [ALEF_HAMZA_ABOVE, DAGGER_ALIF, SHEEN, HEH, DAL, WAW, ALEF];
  if (positions.length !== bases.length || positions.some((position, i) => position.base !== bases[i])) return undefined;
  const first = { ...positions[0]!, vowel: "fatha" as const, tanwin: null, shadda: false, silent: null };
  const separator = { ...positions[1]!, role: "hamza-fasl" as const, vowel: null, tanwin: null, shadda: false, silent: null };
  // The underlying second hamzah shares the printed separator's origin; its
  // identity and ḍammah come from the cited reading, not a printed sign.
  const second = { ...positions[1]!, base: WAW_HAMZA, vowel: "damma" as const, tanwin: null, shadda: false, silent: null };
  const rest = positions.slice(2).map((position, i) => ({ ...position, vowel: [null, "kasra", "damma", null, null][i] as "kasra" | "damma" | null,
    tanwin: null, shadda: false, silent: i === 4 ? "always" as const : null }));
  return resolveWord([first, ...(selected === "fasl" ? [separator] : []), second, ...rest], { start, stop }, QALUN_READING_EXCEPTIONS);
}
