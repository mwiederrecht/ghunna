import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, GHAIN, HAH, HAMZA_FAMILY, HEH, KAF, KHAH, LAM, MEEM, NOON, REH, SAD, SEEN, TAH, TEH, TEH_MARBUTA, THAL, THEH, WAW, WAW_HAMZA, YEH, ZAIN } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Vowel, Word } from "../../tokenizer.js";
import type { LetterEdit } from "../common/align-word.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem, VowelChoice } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";
import { separatorAlifs } from "../common/spelling-carriers.js";
import type { WordFamily } from "../common/word-reader.js";

/* The words Qālūn reads after his own pattern wherever they come (449–988). */

/** Al-Wāfī on 449–450: the hāʾ of huwa and hiya is sākin after wāw, fāʾ
 * and lām, and Qālūn alone with al-Kisāʾī also reads thumma hwa so (one
 * place, al-Qaṣaṣ). A fresh start on that word restores its ḍammah. */
export const QALUN_HUWA_HIYA: WordFamily = {
  entry: { everywhere: "huwa-hiya", parameter: "fixed", readings: [{ name: "sukūn on hāʾ", option: "sukun" }], poemLines: [449, 450] },
  edits: (target, source, { start, previousWord }) => {
    const prefixed = target.length === 3 && [WAW, FEH, LAM].includes(target[0]!.base) && target[1]?.base === HEH &&
      [WAW, YEH].includes(target[2]?.base ?? -1);
    const thumma = target.length === 2 && target[0]?.base === HEH && target[1]?.base === WAW &&
      previousWord?.length === 2 && previousWord[0]?.base === THEH && previousWord[1]?.base === MEEM;
    if (!prefixed && !thumma || target.length !== source.letters.length) return undefined;
    const seat = (base: number | undefined) => base === ALEF_MAKSURA ? YEH : base;
    if (target.some((p, i) => seat(p.base) !== seat(source.letters[i]?.base))) return undefined;
    const index = prefixed ? 1 : 0;
    return source.letters[index]?.vowel === (target[index + 1]?.base === WAW ? "damma" : "kasra") ? [{ index, vowel: thumma && start ? "damma" : null }] : undefined;
  },
};

/** The keys describe lexical families, not the output signs on a printed
 * word. The predicates below identify those keys from aligned lexical forms. */
export const QALUN_VOWEL_FARSH: readonly FarshEntry<"kasra" | "sukun" | "damma" | "fatha">[] = [
  { everywhere: "present-hasiba", parameter: "fixed", readings: [{ name: "kasrah on sīn", option: "kasra" }], poemLines: [538] },
  { everywhere: "buyut", parameter: "fixed", readings: [{ name: "kasrah on bāʾ", option: "kasra" }], poemLines: [503] },
  { everywhere: "khutuwat", parameter: "fixed", readings: [{ name: "sukūn on ṭāʾ", option: "sukun" }], poemLines: [494] },
  { everywhere: "ukul", parameter: "fixed", readings: [{ name: "sukūn on kāf", option: "sukun" }], poemLines: [524] },
  { everywhere: "rubwa", parameter: "fixed", readings: [{ name: "ḍammah on rāʾ", option: "damma" }], poemLines: [525] },
  { everywhere: "gharfah", parameter: "fixed", readings: [{ name: "fatḥah on ghayn", option: "fatha" }], poemLines: [518] },
  { everywhere: "mitta-family", parameter: "fixed", readings: [{ name: "kasrah on mīm", option: "kasra" }], poemLines: [574] },
  { everywhere: "udhun-family", parameter: "fixed", readings: [{ name: "sukūn on dhāl", option: "sukun" }], poemLines: [616, 617] },
];

function vowelFarsh(word: readonly ReadingPosition[], source: Word):
  { index: number; selected: "kasra" | "sukun" | "damma" | "fatha"; entry: FarshEntry<"kasra" | "sukun" | "damma" | "fatha"> } | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = word[0] && [WAW, FEH].includes(word[0]!.base) ? 1 : 0;
  if (word[offset]?.base === ALEF_HAMZA_ABOVE) offset++;
  if (word[offset]?.base === LAM && source.letters[offset]?.vowel === "kasra" && [YEH, TEH].includes(word[offset + 1]?.base ?? -1)) offset++;
  const present = [YEH, TEH].includes(word[offset]?.base ?? -1) && word[offset + 1]?.base === HAH &&
    word[offset + 2]?.base === SEEN && word[offset + 3]?.base === BEH;
  const root = offset + 2;
  if (present && source.letters[root]?.base === SEEN && source.letters[root]?.vowel === "fatha") return { index: root, selected: "kasra", entry: QALUN_VOWEL_FARSH[0]! };
  // The independently aligned ʾudhun stem identifies the noun; the
  // selected sukūn does not depend on its printed sukūn mark.
  for (let i = 0; i + 2 < word.length; i++) {
    if (HAMZA_FAMILY.has(word[i]?.base ?? -1) && HAMZA_FAMILY.has(source.letters[i]?.base ?? -1) &&
        source.letters[i]?.vowel === "damma" && word[i + 1]?.base === THAL && source.letters[i + 1]?.base === THAL &&
        source.letters[i + 1]?.vowel === "damma" && word[i + 2]?.base === NOON && source.letters[i + 2]?.base === NOON)
      return { index: i + 1, selected: "sukun", entry: QALUN_VOWEL_FARSH[7]! };
  }
  // Mittum, mittu and mitnā: identify the moving mīm and the rest of the
  // independently aligned verb, including forms where Ḥafṣ also has kasrah.
  const mim = word[offset], ta = word[offset + 1], suffix = word[offset + 2];
  // The simple verb alone: amattanā (40:11), "You made us die", has fatḥah.
  if (mim?.base === MEEM && source.letters[offset]?.base === MEEM && source.letters[offset]?.vowel !== "fatha" &&
      ta?.base === TEH && source.letters[offset + 1]?.base === TEH &&
      (source.letters[offset + 1]?.shadda && (word.length === offset + 2 || suffix?.base === MEEM && word.length === offset + 3) ||
       suffix?.base === NOON && word[offset + 3]?.base === ALEF && word.length === offset + 4))
    return { index: offset, selected: "kasra", entry: QALUN_VOWEL_FARSH[6]! };
  for (let i = 0; i + 3 < word.length; i++) {
    if (word[i]?.base === BEH && word[i + 1]?.base === YEH && word[i + 2]?.base === WAW && word[i + 3]?.base === TEH &&
        source.letters[i]?.base === BEH && source.letters[i]?.vowel === "damma")
      return { index: i, selected: "kasra", entry: QALUN_VOWEL_FARSH[1]! };
    if (word[i]?.base === KHAH && source.letters[i]?.vowel === "damma" && word[i + 1]?.base === TAH &&
        word[i + 2]?.base === WAW && source.letters[i + 2]?.vowel === "fatha" && word[i + 3]?.base === DAGGER_ALIF &&
        word[i + 4]?.base === TEH && source.letters[i + 1]?.base === TAH && source.letters[i + 1]?.vowel === "damma")
      return { index: i + 1, selected: "sukun", entry: QALUN_VOWEL_FARSH[2]! };
  }
  for (let i = 0; i + 1 < word.length; i++) {
    if (i > 0 && word[i]?.base === KAF && HAMZA_FAMILY.has(word[i - 1]?.base ?? -1) && source.letters[i - 1]?.vowel === "damma" &&
        word[i + 1]?.base === LAM && source.letters[i]?.base === KAF && source.letters[i]?.vowel === "damma")
      return { index: i, selected: "sukun", entry: QALUN_VOWEL_FARSH[3]! };
    if (word[i]?.base === REH && word[i + 1]?.base === BEH && word[i + 2]?.base === WAW &&
        word[i + 3]?.base === TEH_MARBUTA && source.letters[i]?.base === REH && source.letters[i]?.vowel === "fatha")
      return { index: i, selected: "damma", entry: QALUN_VOWEL_FARSH[4]! };
    // Ghurfatan of the river in al-Baqarah alone; al-ghurfah, the high
    // chamber of al-Furqān, has ḍammah for everyone.
    if (i === 0 && word[i]?.base === GHAIN && word[i + 1]?.base === REH && word[i + 2]?.base === FEH &&
        word[i + 3]?.base === TEH_MARBUTA && source.letters[i]?.base === GHAIN && source.letters[i]?.vowel === "damma")
      return { index: i, selected: "fatha", entry: QALUN_VOWEL_FARSH[5]! };
  }
  return undefined;
}

/** One family for each table entry, so that a word is reported once. */
export const QALUN_VOWEL_FAMILIES: readonly WordFamily[] = QALUN_VOWEL_FARSH.map((entry) => ({ entry, edits: (target, source) => {
  const found = vowelFarsh(target, source);
  return found?.entry === entry ? [{ index: found.index, vowel: found.selected === "sukun" ? null : found.selected }] : undefined;
} }));

/** Al-Wāfī 578: Nāfiʿ reads the present yuḥzinu family with ḍammah on yāʾ
 * and kasrah on zāy except lā yaḥzunuhumu l-fazaʿ in al-Anbiyāʾ.
 * Identify the transitive stem from the independent yaḥzunu reading.
 * Intransitive yaḥzanu and the exception retain their own vowels. */
export const QALUN_HUZN: FarshEntry<"yuhzinu"> = {
  everywhere: "yuhzinu", parameter: "fixed", readings: [{ name: "yuḥzinu", option: "yuhzinu" }], poemLines: [578],
};

export function qalunHuzn(word: readonly ReadingPosition[], source: Word): LetterEdit[] | undefined {
  if (word.length !== source.letters.length) return undefined;
  let offset = 0;
  const letters = source.letters;
  while (offset < 2 && [WAW, FEH, LAM].includes(letters[offset]?.base ?? -1)) offset++;
  if (![YEH, HAH, ZAIN, NOON].every((base, i) =>
    letters[offset + i]?.base === base && word[offset + i]?.base === base)) return undefined;
  if (letters[offset]?.vowel !== "fatha" || letters[offset + 2]?.vowel !== "damma") return undefined;
  if (word.length === offset + 6 && letters[offset + 4]?.base === HEH && letters[offset + 5]?.base === MEEM)
    return undefined;
  return [{ index: offset, vowel: "damma" }, { index: offset + 2, vowel: "kasra" }];
}

export const QALUN_HUZUWAN: readonly FarshEntry<"hamzah">[] = [
  { everywhere: "huzuwan", parameter: "fixed", readings: [{ name: "huzuʾan with hamzah", option: "hamzah" }], poemLines: [460, 461] },
  { everywhere: "kufuwan", parameter: "fixed", readings: [{ name: "kufuʾan with hamzah", option: "hamzah" }], poemLines: [460, 461] },
];

/** The aligned Ḥafṣ lexical form replaces the hamzah with wāw; Nāfiʿ
 * realizes it in both nouns, in connection and at a stop. */
function huzuwan(target: readonly ReadingPosition[], source: Word):
  { index: number; entry: FarshEntry<"hamzah"> } | undefined {
  const prefix = target[0] && [WAW, FEH].includes(target[0]!.base) ? 1 : 0;
  if (target.length !== prefix + 4 || source.letters.length !== target.length) return undefined;
  const first = target[prefix], second = target[prefix + 1], hamza = target[prefix + 2], alif = target[prefix + 3];
  const which = first?.base === HEH && second?.base === ZAIN ? 0 : first?.base === KAF && second?.base === FEH ? 1 : -1;
  if (which < 0 || first?.vowel !== "damma" || second?.vowel !== "damma" || hamza?.base !== WAW_HAMZA || alif?.base !== ALEF ||
      source.letters[prefix]?.base !== first.base || source.letters[prefix + 1]?.base !== second.base ||
      source.letters[prefix + 2]?.base !== WAW || source.letters[prefix + 3]?.base !== ALEF) return undefined;
  return { index: prefix + 2, entry: QALUN_HUZUWAN[which]! };
}

export const QALUN_HUZUWAN_FAMILIES: readonly WordFamily[] = QALUN_HUZUWAN.map((entry) => ({ entry, edits: (target, source) => {
  const found = huzuwan(target, source);
  return found?.entry === entry ? [{ index: found.index, base: WAW_HAMZA }] : undefined;
} }));

/** Nāfiʿ doubles the dhāl of tadhakkarūn everywhere the poem specifies. */
export const QALUN_TADHAKKAR: FarshEntry<"tashdid"> = {
  everywhere: "tadhakkarun", parameter: "fixed", readings: [{ name: "tadhdhakkarūn", option: "tashdid" }], poemLines: [677, 681],
};

export function qalunTadhakkar(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const offset = positions[0] && [WAW, FEH].includes(positions[0]!.base) && positions[0]!.vowel === "fatha" ? 1 : 0;
  if (positions.length !== offset + 6 || ![TEH, THAL, KAF, REH, WAW, NOON].every((base, i) => positions[offset + i]?.base === base) ||
      positions[offset]?.vowel !== "fatha" || positions[offset + 1]?.vowel !== "fatha" || positions[offset + 2]?.vowel !== "fatha" ||
      positions[offset + 3]?.vowel !== "damma" || positions[offset + 5]?.vowel !== "fatha") return undefined;
  const normalized = positions.map((p, i) => ({ ...p, silent: null,
    ...(i === offset + 1 || i === offset + 2 ? { shadda: true } : {}) }));
  return resolveWord(normalized, { start, stop });
}

/** Al-Wāfī on 553: Nāfiʿ reads the final hamzah in every occurrence. */
export const QALUN_ZAKARIYYA: FarshEntry<"hamza"> = {
  everywhere: "zakariyya", parameter: "fixed", readings: [{ name: "zakariyyāʾ", option: "hamza" }], poemLines: [553],
};

export function qalunZakariyya(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const offset = positions[0] && [WAW, FEH].includes(positions[0]!.base) && positions[0]!.vowel === "fatha" ? 1 :
    positions[0]?.base === YEH && positions[0].vowel === "fatha" && positions[1]?.base === DAGGER_ALIF ? 2 : 0;
  if (positions.length !== offset + 6 || ![ZAIN, KAF, REH, YEH, ALEF].every((base, i) => positions[offset + i]?.base === base) ||
      !HAMZA_FAMILY.has(positions[offset + 5]?.base ?? -1) || positions[offset]?.vowel !== "fatha" ||
      positions[offset + 1]?.vowel !== "fatha" || positions[offset + 2]?.vowel !== "kasra" ||
      positions[offset + 3]?.vowel !== "fatha" || !positions[offset + 3]?.shadda) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, silent: null,
    ...(i === offset && !offset ? { shadda: false } : {}) }));
  return resolveWord(normalized, { start, stop });
}

type ReducedParameter = "nimma" | "taaddu" | "yahiddi" | "yakhissimun";
type Site = Extract<FarshEntry<"ikhtilas" | "sukun">, { readonly surah: number }> & {
  readonly parameter: ReducedParameter;
  readonly bases: readonly number[];
  readonly vowelIndex: number;
  readonly vowel: Vowel;
};
const ways = [{ name: "ikhtilās", option: "ikhtilas" }, { name: "sukūn", option: "sukun" }] as const;
/** References and word indices follow the Qālūn corpus, not the Kūfī count. */
export const QALUN_REDUCED_VOWELS: readonly Site[] = [
  { surah: 2, ayah: 270, word: 3, bases: [FEH, NOON, AIN, MEEM, ALEF], vowelIndex: 2, vowel: "kasra", parameter: "nimma", readings: ways, poemLines: [536] },
  { surah: 4, ayah: 57, word: 17, bases: [NOON, AIN, MEEM, ALEF], vowelIndex: 1, vowel: "kasra", parameter: "nimma", readings: ways, poemLines: [536] },
  { surah: 4, ayah: 153, word: 12, bases: [TEH, AIN, DAL, WAW, ALEF], vowelIndex: 1, vowel: "fatha", parameter: "taaddu", readings: ways, poemLines: [612] },
  { surah: 10, ayah: 35, word: 21, bases: [YEH, HEH, DAL, YEH], vowelIndex: 1, vowel: "fatha", parameter: "yahiddi", readings: ways, poemLines: [748] },
  { surah: 36, ayah: 48, word: 7, bases: [YEH, KHAH, SAD, MEEM, WAW, NOON], vowelIndex: 1, vowel: "fatha", parameter: "yakhissimun", readings: ways, poemLines: [988] },
];

/** Resolve the lexical vowel before other passes see its sākin/moving state. */
export function qalunReducedVowel(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean,
  params: RiwayahParams): { items: ReadingItem[]; choice: VowelChoice } | undefined {
  if (positions.length !== site.bases.length || positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const selected = params[site.parameter] ?? "ikhtilas";
  if (selected !== "ikhtilas" && selected !== "sukun") throw new RangeError(`Unsupported ${site.parameter} reading`);
  const target = positions[site.vowelIndex]!;
  const normalized = positions.map((p, i) => i === site.vowelIndex ? { ...p, vowel: selected === "ikhtilas" ? site.vowel : null,
    tanwin: null, sukun: selected === "sukun", shadda: false, silent: null } :
    i === site.vowelIndex + 1 ? { ...p, shadda: true } : p);
  const items = resolveWord(separatorAlifs(normalized), { start, stop })
    .map((item): ReadingItem => item.kind === "vowel" && item.origin.letter === site.vowelIndex && selected === "ikhtilas" ? { ...item, intensity: "ikhtilas" } : item);
  return { items, choice: { origin: { word: target.word, letter: target.letter, range: target.range },
    selected, options: site.readings.map((reading) => reading.option), poemLines: site.poemLines } };
}
