import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAD, DAGGER_ALIF, DAL, FEH, HAMZA, HAMZAT_WASL, HEH, KAF, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, SEEN, SHEEN, SMALL_WAW, SMALL_YEH, TAH, TEH, TEH_MARBUTA, THAL, WAW, YEH, YEH_HAMZA } from "../../chars.js";
import type { Tanwin, Vowel } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";
import { qalunSeparators } from "./separators.js";
import { QALUN_READING_EXCEPTIONS } from "./reading-exceptions.js";

type Site = Extract<FarshEntry<"fixed">, { readonly surah: number }> & {
  readonly bases: readonly number[];
  readonly vowels: readonly (Vowel | null)[];
  readonly tanwins?: readonly (Tanwin | null)[];
  readonly doubled: readonly number[];
  /** A lexical letter may use a special edition-specific written form. */
  readonly soundBases?: readonly number[];
  readonly wasl?: readonly number[];
  readonly linkingFinal?: boolean;
  /** A cited spelling can combine a moving hamzah and long alif at one origin. */
  readonly expandHamzaAlif?: readonly number[];
};
/** Al-Wāfī on 445–446. Locations use Qālūn's own verse and word count. */
export const QALUN_BAQARAH_FARSH: readonly Site[] = [
  { surah: 2, ayah: 8, word: 5, parameter: "fixed", readings: [{ name: "yukhādiʿūn", option: "fixed" }], poemLines: [445],
    bases: [YEH, KHAH, DAGGER_ALIF, DAL, AIN, WAW, NOON], vowels: ["damma", "fatha", null, "kasra", "damma", null, "fatha"], doubled: [] },
  { surah: 2, ayah: 9, word: 11, parameter: "fixed", readings: [{ name: "yukadhdhibūn", option: "fixed" }], poemLines: [446],
    bases: [YEH, KAF, THAL, BEH, WAW, NOON], vowels: ["damma", "fatha", "kasra", "damma", null, "fatha"], doubled: [2] },
  { surah: 2, ayah: 80, word: 6, parameter: "fixed", readings: [{ name: "khaṭīʾātuhu", option: "fixed" }], poemLines: [463],
    bases: [KHAH, TAH, YEH, HAMZA, DAGGER_ALIF, TEH, HEH, SMALL_WAW], vowels: ["fatha", "kasra", null, "fatha", null, "damma", "damma", null], doubled: [] },
  { surah: 2, ayah: 84, word: 48, parameter: "fixed", readings: [{ name: "yaʿmalūn", option: "fixed" }], poemLines: [462],
    bases: [YEH, AIN, MEEM, LAM, WAW, NOON], vowels: ["fatha", null, "fatha", "damma", null, "fatha"], doubled: [] },
  { surah: 2, ayah: 97, word: 7, parameter: "fixed", readings: [{ name: "wa-mīkāʾila", option: "fixed" }], poemLines: [473],
    bases: [WAW, MEEM, YEH, KAF, DAGGER_ALIF, YEH_HAMZA, LAM], vowels: ["fatha", "kasra", null, "fatha", null, "kasra", "fatha"], doubled: [] },
  { surah: 2, ayah: 118, word: 6, parameter: "fixed", readings: [{ name: "lā tasʾal", option: "fixed" }], poemLines: [479],
    bases: [TEH, SEEN, HAMZA, LAM], vowels: ["fatha", null, "fatha", null], doubled: [] },
  { surah: 2, ayah: 124, word: 6, parameter: "fixed", readings: [{ name: "wa-ttakhadhū", option: "fixed" }], poemLines: [484],
    bases: [WAW, ALEF, TEH, KHAH, THAL, WAW, ALEF], vowels: ["fatha", null, "fatha", "fatha", "damma", null, null], doubled: [2], wasl: [1] },
  { surah: 2, ayah: 131, word: 0, parameter: "fixed", readings: [{ name: "wa-awṣā", option: "fixed" }], poemLines: [485, 486],
    bases: [WAW, ALEF_HAMZA_ABOVE, WAW, SAD, ALEF_MAKSURA, DAGGER_ALIF], vowels: ["fatha", "fatha", null, "fatha", null, null], doubled: [] },
  { surah: 2, ayah: 139, word: 1, parameter: "fixed", readings: [{ name: "yaqūlūna", option: "fixed" }], poemLines: [487],
    bases: [YEH, QAF, WAW, LAM, WAW, NOON], vowels: ["fatha", "damma", null, "damma", null, "fatha"], doubled: [] },
  { surah: 2, ayah: 176, word: 1, parameter: "fixed", readings: [{ name: "al-birru", option: "fixed" }], poemLines: [498],
    bases: [ALEF, LAM, BEH, REH], vowels: [null, null, "kasra", "damma"], doubled: [3], wasl: [0] },
  { surah: 2, ayah: 176, word: 8, parameter: "fixed", readings: [{ name: "wa-lākin", option: "fixed" }], poemLines: [498],
    bases: [WAW, LAM, DAGGER_ALIF, KAF, NOON], vowels: ["fatha", "fatha", null, "kasra", "kasra"], doubled: [], linkingFinal: true },
  { surah: 2, ayah: 176, word: 9, parameter: "fixed", readings: [{ name: "al-birru", option: "fixed" }], poemLines: [498],
    bases: [ALEF, LAM, BEH, REH], vowels: [null, null, "kasra", "damma"], doubled: [3], wasl: [0] },
  { surah: 2, ayah: 183, word: 16, parameter: "fixed", readings: [{ name: "fidyatu", option: "fixed" }], poemLines: [500, 501],
    bases: [FEH, DAL, YEH, TEH_MARBUTA], vowels: ["kasra", null, "fatha", "damma"], doubled: [] },
  { surah: 2, ayah: 183, word: 17, parameter: "fixed", readings: [{ name: "ṭaʿāmi", option: "fixed" }], poemLines: [500, 501],
    bases: [TAH, AIN, ALEF, MEEM], vowels: ["fatha", "fatha", null, "kasra"], doubled: [] },
  { surah: 2, ayah: 183, word: 18, parameter: "fixed", readings: [{ name: "masākīna", option: "fixed" }], poemLines: [500, 501],
    bases: [MEEM, SEEN, DAGGER_ALIF, KAF, YEH, NOON], vowels: ["fatha", "fatha", null, "kasra", null, "fatha"], doubled: [] },
  { surah: 2, ayah: 188, word: 15, parameter: "fixed", readings: [{ name: "wa-lākin", option: "fixed" }], poemLines: [498],
    bases: [WAW, LAM, DAGGER_ALIF, KAF, NOON], vowels: ["fatha", "fatha", null, "kasra", "kasra"], doubled: [], linkingFinal: true },
  { surah: 2, ayah: 188, word: 16, parameter: "fixed", readings: [{ name: "al-birru", option: "fixed" }], poemLines: [498],
    bases: [ALEF, LAM, BEH, REH], vowels: [null, null, "kasra", "damma"], doubled: [3], wasl: [0] },
  { surah: 2, ayah: 206, word: 5, parameter: "fixed", readings: [{ name: "al-salmi", option: "fixed" }], poemLines: [506],
    bases: [ALEF, LAM, SEEN, LAM, MEEM], vowels: [null, null, "fatha", null, "kasra"], doubled: [2], wasl: [0] },
  { surah: 2, ayah: 212, word: 17, parameter: "fixed", readings: [{ name: "yaqūlu", option: "fixed" }], poemLines: [506],
    bases: [YEH, QAF, WAW, LAM], vowels: ["fatha", "damma", null, "damma"], doubled: [] },
  { surah: 2, ayah: 234, word: 16, parameter: "fixed", readings: [{ name: "qadruhu", option: "fixed" }], poemLines: [513],
    bases: [QAF, DAL, REH, HEH, SMALL_WAW], vowels: ["fatha", null, "damma", "damma", null], doubled: [] },
  { surah: 2, ayah: 234, word: 19, parameter: "fixed", readings: [{ name: "qadruhu", option: "fixed" }], poemLines: [513],
    bases: [QAF, DAL, REH, HEH, SMALL_WAW], vowels: ["fatha", null, "damma", "damma", null], doubled: [] },
  { surah: 2, ayah: 238, word: 5, parameter: "fixed", readings: [{ name: "waṣiyyatun", option: "fixed" }], poemLines: [514, 515],
    bases: [WAW, SAD, YEH, TEH_MARBUTA], vowels: ["fatha", "kasra", "fatha", null], tanwins: [null, null, null, "damm"], doubled: [2] },
  { surah: 2, ayah: 243, word: 7, parameter: "fixed", readings: [{ name: "fa-yuḍāʿifuhu", option: "fixed" }], poemLines: [516, 517],
    bases: [FEH, YEH, DAD, DAGGER_ALIF, AIN, FEH, HEH, SMALL_WAW], vowels: ["fatha", "damma", "fatha", null, "kasra", "damma", "damma", null], doubled: [] },
  { surah: 2, ayah: 244, word: 23, parameter: "fixed", readings: [{ name: "ʿasītum", option: "fixed" }], poemLines: [516, 517],
    bases: [AIN, SEEN, YEH, TEH, MEEM], vowels: ["fatha", "kasra", null, "damma", null], doubled: [] },
  { surah: 2, ayah: 258, word: 52, parameter: "fixed", readings: [{ name: "nunshiruhā", option: "fixed" }], poemLines: [522],
    bases: [NOON, NOON, SHEEN, REH, HEH, ALEF], vowels: ["damma", null, "kasra", "damma", "fatha", null], doubled: [] },
];

export function qalunBaqarahFarsh(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  // A final small wāw/yāʾ after hāʾ is an outcome mark, not a condition
  // for selecting the cited lexical word. Its sound is decided separately
  // by the hāʾ policy and the neighboring sounds.
  const last = site.bases.at(-1);
  const optionalHaLink = (last === SMALL_WAW || last === SMALL_YEH) && site.bases.at(-2) === HEH;
  if (positions.length !== site.bases.length && !(optionalHaLink && positions.length + 1 === site.bases.length) ||
      positions.some((p, i) => p.base !== site.bases[i])) return undefined;
  const normalized = positions.map((p, i) => ({ ...p, base: site.wasl?.includes(i) ? HAMZAT_WASL : site.soundBases?.[i] ?? p.base,
    vowel: site.linkingFinal && stop && i === positions.length - 1 ? null : site.vowels[i]!, tanwin: site.tanwins?.[i] ?? null,
    shadda: site.doubled.includes(i), sukun: false, silent: null }));
  const expanded: ReadingPosition[] = normalized.flatMap((position, index) => site.expandHamzaAlif?.includes(index) ?
    [position, { ...position, base: ALEF, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null }] : [position]);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...qalunSeparators(expanded).map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input, QALUN_READING_EXCEPTIONS).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}
