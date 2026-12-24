import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAGGER_ALIF, DAL, FEH, HAMZA, HAMZAT_WASL, LAM, NOON, WAW, WAW_HAMZA } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Word } from "../../tokenizer.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingPosition } from "../common/reading-input.js";
import { resolveWord } from "../common/resolve-word.js";
import type { WordReading, WordRule } from "../common/word-reader.js";

/* Words in which the hamzah gives its vowel to the letter before it (228–234). */

const FIRST = [AIN, ALEF, DAL, ALEF], SECOND = [ALEF, LAM, ALEF, WAW_HAMZA, LAM, ALEF_MAKSURA, DAGGER_ALIF];
const spelled = (word: readonly ReadingPosition[] | undefined, bases: readonly number[]) =>
  word?.length === bases.length && word.every((p, i) => p.base === bases[i]);

/** The three starts and connected reading, al-Wāfī at Shāṭibiyyah 230–233.
 * ʿĀdan al-ūlā stands once in the Qurʾān; the pair of words identifies it. */
export const qalunUlaReading: WordRule = ({ positions, previousWord, next, start, stop, params }) => {
  if (spelled(positions, FIRST) && spelled(next, SECOND)) return { items: resolveWord(positions.map((p, i) => i === 2 ? { ...p, vowel: null, tanwin: "fath" as const } :
    i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p), { start, stop }) };
  if (!spelled(positions, SECOND) || !spelled(previousWord, FIRST)) return undefined;
  const choice = start ? (params.ulaStart ?? "original") : "connected-naql";
  if (!["original", "wasl-naql", "lam-naql", "connected-naql"].includes(choice)) throw new RangeError("Unsupported al-ūlā start");
  const original = choice === "original";
  const secondPositions = positions.map((p, i) => {
    if (i === 0) return { ...p, base: HAMZAT_WASL, vowel: null, shadda: false, silent: null };
    if (i === 1) return { ...p, vowel: original ? null : "damma" as const, shadda: !start, sukun: original, silent: null };
    if (i === 2) return original ? { ...p, base: ALEF_HAMZA_ABOVE, vowel: "damma" as const, silent: null } : { ...p, vowel: null, silent: "always" as const };
    if (i === 3) return original ? { ...p, base: WAW, vowel: null, shadda: false, sukun: false, silent: null } : { ...p, vowel: null, shadda: false, silent: null };
    return p;
  });
  const items = resolveWord(secondPositions, { start: original || choice === "wasl-naql", stop }).map((item): ReadingItem =>
    item.kind === "wasl" && !original ? { ...item, naql: true } : item);
  const target = original ? positions[0]! : positions[1]!;
  return { items, choices: [{ origin: { word: target.word, letter: target.letter, range: target.range }, rule: original ? "hamzat-wasl" : "naql",
      name: { arabic: "عاداً الأولى", transliteration: "ʿādan al-ūlā", english: "the reading of ʿādan al-ūlā" },
      selected: choice, options: start ? ["original", "wasl-naql", "lam-naql"] : ["connected-naql"],
      description: original ? "start with the original connecting hamzah, a sākin lām and the original ḍammah hamzah" :
        choice === "lam-naql" ? "start on the moving lām; replace the following wāw with a sākin hamzah" :
        choice === "wasl-naql" ? "start with hamzat al-waṣl and the moving lām; replace the following wāw with a sākin hamzah" :
        "transfer the hamzah's ḍammah to the lām, merge the tanwīn into it and replace the wāw with a sākin hamzah",
      poemLines: [230, 231, 232, 233] }] };
};

/** Al-Wāfī on Shāṭibiyyah 192–193 and 229: Nāfiʿ transfers the second
 * lexical hamzah to lām. The interrogative waṣl has ibdāl or tashīl;
 * ibdāl permits 6 or 2 before the temporarily moving lām. */
export const QALUN_ALAN: readonly FarshEntry<"ibdal" | "tashil">[] = [
  { surah: 10, ayah: 51, word: 6, parameter: "interrogativeWasl", readings: [{ name: "alif replacement", option: "ibdal" }, { name: "softening", option: "tashil" }], poemLines: [192, 193, 229] },
  { surah: 10, ayah: 91, word: 0, parameter: "interrogativeWasl", readings: [{ name: "alif replacement", option: "ibdal" }, { name: "softening", option: "tashil" }], poemLines: [192, 193, 229] },
];

export function qalunAlan(positions: readonly ReadingPosition[], start: boolean, stop: boolean, params: RiwayahParams):
  WordReading | undefined {
  const bases = [HAMZA, ALEF, LAM, DAGGER_ALIF, NOON];
  if (positions.length !== bases.length || positions.some((p, i) => p.base !== bases[i])) return undefined;
  const selected = params.interrogativeWasl ?? "ibdal", length = params.alanIbdalLength ?? 6;
  if (selected !== "ibdal" && selected !== "tashil") throw new RangeError("Unsupported interrogative waṣl reading");
  if (length !== 2 && length !== 6) throw new RangeError("Unsupported āl-āna length");
  const normalized = positions.map((p, i) => i === 0 || i === 2 ? { ...p, vowel: "fatha" as const, silent: null } :
    i === 1 || i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const items: ReadingItem[] = [];
  for (const item of resolveWord(normalized, { start, stop })) {
    if ("origin" in item && item.origin.letter === 1 && item.kind === "vowel" && selected === "tashil") {
      items.push({ kind: "hamzah", origin: item.origin, state: "softened", vowel: "fatha", base: ALEF });
      continue;
    }
    if ("origin" in item && item.origin.letter === 3 && item.kind === "vowel") {
      const lam = positions[2]!;
      items.push({ kind: "hamzah", origin: { word: lam.word, letter: lam.letter, range: lam.range }, state: "omitted", vowel: null });
    }
    items.push(item);
  }
  const a = positions[1]!, lam = positions[2]!;
  const choice: LexicalChoice = { origin: { word: a.word, letter: a.letter, range: a.range },
    rule: "hamzatayn-kalima",
    name: { arabic: "آلآن", transliteration: "āl-āna", english: "interrogative āl-āna" }, selected, options: ["ibdal", "tashil"],
    description: "the following hamzah transfers its fatḥah to lām; the interrogative waṣl is replaced or softened", poemLines: [192, 193, 229] };
  const naql: LexicalChoice = { origin: { word: lam.word, letter: lam.letter, range: lam.range }, rule: "naql",
    name: { arabic: "نقل", transliteration: "naql", english: "vowel transfer" }, selected: "naql", options: ["naql"],
    description: "Nāfiʿ transfers the second lexical hamzah’s fatḥah to lām in āl-āna.", poemLines: [229] };
  return { items, choices: [choice, naql], ...(selected === "ibdal" ? { maddOverrides: [{ origin: { word: a.word, letter: a.letter, range: a.range },
    end: lam.range[1], rule: "madd-lazim-kalimi-mukhaffaf" as const, selected: length, options: [6, 2], poemLines: [192, 193, 229],
    description: "the lām's original sukūn permits six counts and its transferred fatḥah permits two" }] } : {}) };
}

/** The Qālūn edition orders the written hamzah and article lām differently
 * in non-interrogative al-āna. The independently aligned lexical word gives
 * their spoken order; each sound still points to its own printed position. */
export function qalunPlainAlan(word: readonly ReadingPosition[], source: Word | undefined, start: boolean, stop: boolean): ReadingItem[] | undefined {
  const offset = word[0] && [FEH, WAW].includes(word[0]!.base) && word[0]!.vowel === "fatha" ? 1 : 0;
  if (word.length !== offset + 5 || !source || source.letters.length !== offset + 5 ||
      (offset > 0 && source.letters[0]?.base !== word[0]?.base) ||
      ![ALEF, HAMZA, LAM, DAGGER_ALIF, NOON].every((base, i) => word[offset + i]?.base === base) ||
      ![HAMZAT_WASL, LAM, HAMZA, DAGGER_ALIF, NOON].every((base, i) => source.letters[offset + i]?.base === base) ||
      word[offset + 1]?.vowel !== "fatha" || word[offset + 4]?.vowel !== "fatha" || source.letters[offset + 2]?.vowel !== "fatha") return undefined;
  const positions = [...word.slice(0, offset), { ...word[offset]!, base: HAMZAT_WASL, vowel: null },
    word[offset + 2]!, word[offset + 1]!, word[offset + 3]!, word[offset + 4]!];
  return resolveWord(positions, { start, stop });
}
