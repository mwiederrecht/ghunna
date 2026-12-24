import { AIN, ALEF, ALEF_HAMZA_ABOVE, BEH, DAGGER_ALIF, DAL, GHAIN, HAMZAT_WASL, HEH, JEEM, KAF, KHAH, LAM, MEEM, NOON, REH, SEEN, SMALL_YEH, TEH, WAW, WAW_HAMZA, YEH } from "../../chars.js";
import type { Vowel } from "../../tokenizer.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

interface Site {
  readonly surah: number; readonly ayah: number; readonly word: number;
  readonly bases: readonly number[]; readonly vowels: readonly (Vowel | null)[];
  readonly paired?: boolean;
  readonly doubled?: readonly number[]; readonly initialWasl?: boolean; readonly lines: readonly number[];
}
/** Named Shāṭibiyyah sites, indexed in the Qālūn corpus's own count. */
export const QALUN_ZIYADA: readonly Site[] = [
  { surah: 3, ayah: 20, word: 7, bases: [ALEF, TEH, BEH, AIN, NOON], vowels: [null, "fatha", "fatha", "fatha", "kasra"], doubled: [1], initialWasl: true, lines: [430, 431] },
  { surah: 17, ayah: 97, word: 4, bases: [ALEF, LAM, MEEM, HEH, TEH, DAL], vowels: [null, null, "damma", null, "fatha", "kasra"], initialWasl: true, lines: [430, 431] },
  { surah: 18, ayah: 17, word: 26, bases: [ALEF, LAM, MEEM, HEH, TEH, DAL], vowels: [null, null, "damma", null, "fatha", "kasra"], initialWasl: true, lines: [430, 431] },
  { surah: 18, ayah: 63, word: 4, bases: [NOON, BEH, GHAIN], vowels: ["fatha", null, "kasra"], lines: [423, 424, 425, 426] },
  { surah: 18, ayah: 65, word: 7, bases: [TEH, AIN, LAM, MEEM, NOON], vowels: ["damma", "fatha", "kasra", "fatha", "kasra"], doubled: [2], lines: [423, 424, 425, 426] },
  { surah: 18, ayah: 38, word: 13, bases: [TEH, REH, NOON], vowels: ["fatha", "fatha", "kasra"], lines: [423, 424, 425, 426] },
  { surah: 27, ayah: 37, word: 4, bases: [ALEF_HAMZA_ABOVE, TEH, MEEM, DAL, WAW, NOON, NOON],
    vowels: ["fatha", "damma", "kasra", "damma", null, "fatha", "kasra"], doubled: [3], lines: [423, 424, 425, 426] },
  { surah: 18, ayah: 24, word: 18, bases: [YEH, HEH, DAL, YEH, NOON], vowels: ["fatha", null, "kasra", "fatha", "kasra"], lines: [423, 424, 425, 426] },
  { surah: 18, ayah: 39, word: 3, bases: [YEH, WAW_HAMZA, TEH, YEH, NOON], vowels: ["damma", null, "kasra", "fatha", "kasra"], lines: [423, 424, 425, 426] },
  { surah: 17, ayah: 62, word: 7, bases: [ALEF_HAMZA_ABOVE, KHAH, REH, TEH, NOON], vowels: ["fatha", "fatha", null, "fatha", "kasra"], doubled: [1], lines: [423, 424, 425, 426] },
  { surah: 20, ayah: 91, word: 8, bases: [TEH, TEH, BEH, AIN, NOON], vowels: ["fatha", "fatha", "kasra", "fatha", "kasra"], doubled: [1], lines: [423, 424, 425, 426] },
  { surah: 11, ayah: 105, word: 1, bases: [YEH, ALEF_HAMZA_ABOVE, TEH], vowels: ["fatha", null, "kasra"], lines: [423, 424, 425, 426] },
  { surah: 40, ayah: 38, word: 4, bases: [ALEF, TEH, BEH, AIN, WAW, NOON], vowels: [null, "fatha", "kasra", "damma", null, "kasra"], doubled: [1], initialWasl: true, lines: [423, 424, 425, 426] },
  { surah: 42, ayah: 30, word: 2, bases: [ALEF, LAM, JEEM, WAW, ALEF, REH], vowels: [null, null, "fatha", "fatha", null, "kasra"], initialWasl: true, lines: [423, 424, 425, 426] },
  { surah: 89, ayah: 4, word: 2, bases: [YEH, SEEN, REH], vowels: ["fatha", null, "kasra"], lines: [423, 424, 425, 426] },
  { surah: 89, ayah: 16, word: 2, bases: [ALEF_HAMZA_ABOVE, KAF, REH, MEEM, NOON], vowels: ["fatha", null, "fatha", "fatha", "kasra"], lines: [428] },
  { surah: 89, ayah: 18, word: 2, bases: [ALEF_HAMZA_ABOVE, HEH, DAGGER_ALIF, NOON, NOON], vowels: ["fatha", "fatha", null, "fatha", "kasra"], lines: [428] },
  { surah: 50, ayah: 41, word: 3, bases: [ALEF, LAM, MEEM, NOON, ALEF, DAL], vowels: [null, null, "damma", "fatha", null, "kasra"], initialWasl: true, lines: [423, 424, 425, 426] },
  { surah: 54, ayah: 8, word: 2, bases: [ALEF, LAM, DAL, ALEF, AIN], vowels: [null, null, "fatha", null, "kasra"], doubled: [2], initialWasl: true, lines: [423, 424, 425, 426] },
  // Al-Budūr and Ghayth at al-Baqarah 186 explicitly transmit both
  // readings together. Omission is the more widely reported reading.
  { surah: 2, ayah: 185, word: 8, bases: [ALEF, LAM, DAL, ALEF, AIN], vowels: [null, null, "fatha", null, "kasra"], doubled: [2], initialWasl: true, lines: [436], paired: true },
  { surah: 2, ayah: 185, word: 10, bases: [DAL, AIN, ALEF, NOON], vowels: ["fatha", "fatha", null, "kasra"], lines: [436], paired: true },
];

export function qalunZiyada(site: Site, positions: readonly ReadingPosition[], start: boolean, stop: boolean, pair: "hadhf" | "ithbat" = "hadhf"): { items: ReadingItem[]; choice: LexicalChoice } | undefined {
  const n = site.bases.length;
  if (positions.length !== n && positions.length !== n + 1 ||
      !site.bases.every((base, i) => positions[i]?.base === base) ||
      positions.length === n + 1 && ![YEH, SMALL_YEH].includes(positions[n]?.base ?? -1)) return undefined;
  const stem = positions.slice(0, n).map((p, i) => ({ ...p, base: i === 0 && site.initialWasl ? HAMZAT_WASL : p.base,
    vowel: site.vowels[i]!, tanwin: null, shadda: !!site.doubled?.includes(i), silent: null }));
  const ya = positions[n] ?? positions[n - 1]!;
  const omit = stop || site.paired && pair === "hadhf";
  const extra: ReadingPosition = { ...ya, base: SMALL_YEH, vowel: null, tanwin: null, shadda: false, sukun: false, silent: omit ? "always" : null };
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: site.word, utteranceStart: start },
    ...[...stem, extra].map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: site.word, stop }, { kind: "verse-end" }];
  const items = resolveReading("", input, { softenedHamza: () => false, inclinedVowel: () => false }).items
    .filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary")
    .map((item): ReadingItem => omit && item.kind === "omitted" && item.base === SMALL_YEH ? { ...item, reason: "ya-omitted" } : item);
  return { items, choice: { origin: { word: site.word, letter: ya.letter, range: ya.range }, rule: "ya-zaidah",
    name: { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "extra yāʾ" },
    selected: omit ? "hadhf" : "ithbat", options: site.paired && !stop ? ["hadhf", "ithbat"] : [stop ? "hadhf" : "ithbat"],
    description: site.paired && !stop ? "The two extra yāʾs in al-dāʿi idhā daʿāni are omitted together or retained together in connection" : stop ? "Qālūn omits this extra yāʾ at a stop" : "Qālūn retains this extra yāʾ in connection", poemLines: site.lines } };
}
