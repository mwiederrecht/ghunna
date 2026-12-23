import { ALEF, BEH, FEH, HAMZA, HAMZAT_WASL, LAM, NOON, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { FarshEntry } from "../common/farsh.js";
import type { LexicalChoice, ReadingItem } from "../common/phonology.js";
import type { ReadingInputItem, ReadingPosition } from "../common/reading-input.js";
import { resolveReading } from "../common/resolve-reading.js";

/** Al-Wāfī on 458–459: these two instances have yāʾ replacement only in
 * connection; on stopping Qālūn restores the hamzah. */
export const QALUN_NABI_JUNCTIONS: readonly Extract<FarshEntry<"ibdal-idgham" | "hamzah">, { readonly surah: number }>[] = [
  { surah: 33, ayah: 50, word: 32, parameter: "connection", readings: [{ name: "replacement and merger", option: "ibdal-idgham" }], poemLines: [458, 459] },
  { surah: 33, ayah: 53, word: 6, parameter: "connection", readings: [{ name: "replacement and merger", option: "ibdal-idgham" }], poemLines: [458, 459] },
];

export const QALUN_NABI: FarshEntry<"hamzah"> = { everywhere: "nabi-hamzah-family", parameter: "fixed",
  readings: [{ name: "realized hamzah", option: "hamzah" }], poemLines: [458, 459] };

/** The singular and plural lexical family has a sounded hamzah in Nāfiʿ's
 * ordinary reading. Identify its consonants and vowels, not the maddah. */
export function qalunNabi(positions: readonly ReadingPosition[], start: boolean, stop: boolean): ReadingItem[] | undefined {
  const root = positions.findIndex((p, i) => p.base === NOON && (p.vowel === "fatha" || (!p.vowel && !p.shadda)) &&
    positions[i + 1]?.base === BEH && positions[i + 1]?.vowel === "kasra" &&
    ((positions[i + 2]?.base === YEH && positions[i + 3]?.base === HAMZA) ||
      (positions[i + 2]?.base === HAMZA && positions[i + 3]?.base === ALEF && positions[i + 4]?.base === HAMZA)));
  const nubuwwa = positions.some((p, i) => p.base === NOON && p.vowel === "damma" && p.shadda &&
    positions[i + 1]?.base === BEH && positions[i + 1]?.vowel === "damma" && positions[i + 2]?.base === WAW &&
    positions[i + 3]?.base === HAMZA && positions[i + 4]?.base === TEH_MARBUTA);
  if (root < 0 && !nubuwwa) return undefined;
  const prefix = positions[0] && [WAW, FEH].includes(positions[0]!.base) ? 1 : 0;
  const final = positions.at(-1), penultimate = positions.at(-2);
  const shiftedTanwin = final?.base === ALEF && final.tanwin === "fath" && penultimate?.base === HAMZA && !penultimate.tanwin;
  const normalized = positions.map((p, i) => {
    if (i === prefix && p.base === ALEF && positions[i + 1]?.base === LAM)
      return { ...p, base: HAMZAT_WASL, vowel: null, silent: null };
    if (shiftedTanwin && i === positions.length - 2) return { ...p, tanwin: "fath" as const };
    if (shiftedTanwin && i === positions.length - 1) return { ...p, tanwin: null };
    // A word-initial shaddah on nūn is supplied by a preceding merger, not
    // by the prophet lexeme; the shared merger pass reconstructs it.
    if (i === 0 && p.base === NOON) return { ...p, shadda: false };
    return p;
  });
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  return resolveReading("", input).items.filter((item) => item.kind !== "verse-boundary" && item.kind !== "word-boundary");
}

export function qalunNabiJunction(positions: readonly ReadingPosition[], start: boolean, stop: boolean):
  { items: ReadingItem[]; choice?: LexicalChoice } | undefined {
  if (positions.length !== 5 || ![ALEF, LAM].includes(positions[0]?.base ?? -1) ||
      [LAM, NOON, BEH, YEH].some((base, i) => positions[i + 1]?.base !== base)) return undefined;
  const normalized = positions.map((p, i) => i === 0 && p.base === ALEF ? { ...p, base: HAMZAT_WASL, vowel: null } :
    i === 4 && stop ? { ...p, vowel: null, tanwin: null, shadda: false, sukun: false, silent: null } : p);
  const input: ReadingInputItem[] = [{ kind: "verse-start" }, { kind: "word-start", word: positions[0]!.word, utteranceStart: start },
    ...normalized.map((position): ReadingInputItem => ({ kind: "position", position })),
    { kind: "word-end", word: positions[0]!.word, stop }, { kind: "verse-end" }];
  const items: ReadingItem[] = [];
  for (const item of resolveReading("", input).items) {
    if (item.kind === "verse-boundary" || item.kind === "word-boundary") continue;
    if ("origin" in item && item.origin.letter === 4 && !stop && item.kind === "consonant")
      items.push({ kind: "hamzah", origin: item.origin, base: HAMZA, state: "replaced", vowel: null });
    items.push(item);
    if ("origin" in item && item.origin.letter === 4 && stop && item.kind === "vowel" && item.length === "long")
      items.push({ kind: "hamzah", origin: item.origin, base: HAMZA, state: "realized", vowel: null,
        sourceVowel: "kasra", sourceTanwin: null, stopTail: true });
  }
  const y = positions[4]!;
  return { items, ...(!stop ? { choice: { origin: { word: y.word, letter: y.letter, range: y.range }, rule: "ibdal-hamzah" as const,
    name: { arabic: "النبيء", transliteration: "al-nabīʾ", english: "the hamzah of al-nabīʾ" },
    selected: "ibdal-idgham", options: ["ibdal-idgham"], description: "the hamzah is replaced by yāʾ and merged in connection",
    poemLines: [458, 459] } } : {}) };
}
