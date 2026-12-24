import { ALEF, ALEF_HAMZA_BELOW, ALEF_MAKSURA, BEH, DAGGER_ALIF, DAL, FEH, HAMZA, HEH, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SEEN, TAH, TEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { QALUN_UNALIGNED_FORMS } from "./independent-more.js";

interface WordForm { readonly bases: readonly number[]; readonly vowels: readonly (Vowel | null)[]; readonly doubled?: readonly number[] }

/** Fully vocalized lexical forms whose pronunciation is unchanged but for
 * which the independent verse alignment can lack a one-to-one word match. */
const WORDS: readonly WordForm[] = [
  ...QALUN_UNALIGNED_FORMS,
  { bases: [HEH, ALEF, REH, WAW, TEH], vowels: ["fatha", null, "damma", null, "fatha"] }, // Hārūta
  { bases: [WAW, MEEM, ALEF, REH, WAW, TEH], vowels: ["fatha", "fatha", null, "damma", null, "fatha"] }, // wa-Mārūta
  { bases: [WAW, MEEM, ALEF], vowels: ["fatha", "fatha", null] }, // wa-mā
  { bases: [BEH, HEH, ALEF], vowels: ["kasra", "fatha", null] }, // bi-hā
  { bases: [ALEF_HAMZA_BELOW, NOON], vowels: ["kasra", "fatha"], doubled: [1] }, // inna
  { bases: [TEH, REH, ALEF_MAKSURA], vowels: ["fatha", "fatha", null] }, // tarā
  { bases: [KAF, YEH, FEH], vowels: ["fatha", null, "fatha"] }, // kayfa
  { bases: [YEH, DAL, DAGGER_ALIF, HEH], vowels: ["fatha", "fatha", null, "damma"] }, // yadāhu
  { bases: [MEEM, BEH, SEEN, WAW, TAH, TEH, DAGGER_ALIF, NOON], vowels: ["fatha", null, "damma", null, "fatha", "fatha", null, "kasra"] }, // mabsūṭatān
  { bases: [YEH, QAF, WAW, MEEM, DAGGER_ALIF, NOON], vowels: ["fatha", "damma", null, "fatha", null, "kasra"] }, // yaqūmān
  { bases: [FEH, HAMZA, ALEF, KHAH, REH, DAGGER_ALIF, NOON], vowels: ["fatha", "fatha", null, "fatha", "fatha", null, "kasra"] }, // fa-ākharān
  { bases: [KAF, LAM, MEEM, TEH_MARBUTA], vowels: ["fatha", "kasra", "fatha", "damma"] }, // kalimatu
];

export function qalunIndependentWord(word: readonly ReadingPosition[]): ReadingPosition[] | undefined {
  const entry = WORDS.find((form) => form.bases.length === word.length && form.bases.every((base, i) =>
    word[i]?.base === base && word[i]?.vowel === form.vowels[i] && !word[i]?.tanwin && !!word[i]?.shadda === !!form.doubled?.includes(i)));
  return entry ? word.map((position) => ({ ...position, silent: null })) : undefined;
}
