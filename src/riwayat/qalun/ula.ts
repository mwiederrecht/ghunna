import { AIN, ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, DAGGER_ALIF, DAL, HAMZAT_WASL, LAM, WAW, WAW_HAMZA } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

function word(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] {
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...positions.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}

/** The three starts and connected reading, al-Wāfī at Shāṭibiyyah 230–233.
 * The source positions belong to Qālūn's own 53:49, words 2 and 3. */
export function qalunUlaReading(first: readonly ReadingPosition[], second: readonly ReadingPosition[],
  firstStop: boolean, secondStart: boolean, secondStop: boolean, params: RiwayahParams):
  { first: ReadingItem[]; second: ReadingItem[]; choice: LexicalChoice } | undefined {
  if (first.length !== 4 || first.some((p, i) => p.base !== [AIN, ALEF, DAL, ALEF][i]) ||
      second.length !== 7 || second.some((p, i) => p.base !== [ALEF, LAM, ALEF, WAW_HAMZA, LAM, ALEF_MAKSURA, DAGGER_ALIF][i])) return undefined;
  const start = secondStart || firstStop;
  const choice = start ? (params.ulaStart ?? "original") : "connected-naql";
  if (!["original", "wasl-naql", "lam-naql", "connected-naql"].includes(choice)) throw new RangeError("Unsupported al-ūlā start");
  const original = choice === "original";
  const firstPositions = first.map((p, i) => i === 2 ? { ...p, vowel: null, tanwin: "fath" as const } :
    i === 3 ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const secondPositions = second.map((p, i) => {
    if (i === 0) return { ...p, base: HAMZAT_WASL, vowel: null, shadda: false, silent: null };
    if (i === 1) return { ...p, vowel: original ? null : "damma" as const, shadda: !start, sukun: original, silent: null };
    if (i === 2) return original ? { ...p, base: ALEF_HAMZA_ABOVE, vowel: "damma" as const, silent: null } : { ...p, vowel: null, silent: "always" as const };
    if (i === 3) return original ? { ...p, base: WAW, vowel: null, shadda: false, sukun: false, silent: null } : { ...p, vowel: null, shadda: false, silent: null };
    return p;
  });
  const result = word(secondPositions, original || choice === "wasl-naql", secondStop).map((item): ReadingItem =>
    item.kind === "wasl" && !original ? { ...item, naql: true } : item);
  const target = original ? second[0]! : second[1]!;
  return { first: word(firstPositions, false, firstStop), second: result,
    choice: { origin: { word: target.word, letter: target.letter, range: target.range }, rule: original ? "hamzat-wasl" : "naql",
      name: { arabic: "عاداً الأولى", transliteration: "ʿādan al-ūlā", english: "the reading of ʿādan al-ūlā" },
      selected: choice, options: start ? ["original", "wasl-naql", "lam-naql"] : ["connected-naql"],
      description: original ? "start with the original connecting hamzah, a sākin lām and the original ḍammah hamzah" :
        choice === "lam-naql" ? "start on the moving lām; replace the following wāw with a sākin hamzah" :
        choice === "wasl-naql" ? "start with hamzat al-waṣl and the moving lām; replace the following wāw with a sākin hamzah" :
        "transfer the hamzah's ḍammah to the lām, merge the tanwīn into it and replace the wāw with a sākin hamzah",
      poemLines: [230, 231, 232, 233] } };
}
