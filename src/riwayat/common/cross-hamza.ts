import type { Annotation } from "../../annotation.js";
import { HAMZA, WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { CrossHamzaPair, Reading, ReadingItem } from "./phonology.js";

type Hamzah = Extract<ReadingItem, { kind: "hamzah" }>;
export type HamzaAction = "keep" | "omit" | "soften-alif" | "soften-ya" | "soften-waw" | "replace-alif" | "replace-ya" | "replace-waw";
export interface CrossHamzaDecision {
  readonly first: HamzaAction;
  readonly second: HamzaAction;
  readonly selected: string;
  readonly options: readonly string[];
  readonly poemLines: readonly number[];
  readonly precedingMadd?: { readonly rule: "madd-munfasil" | "madd-muttasil"; readonly selected: number; readonly options: readonly number[]; readonly through: "first" | "second" };
}
export type CrossHamzaPolicy = (first: Hamzah, second: Hamzah, reading: Reading, params: RiwayahParams) => CrossHamzaDecision | undefined;

/** Resolve adjacent qaṭʿ hamzahs across a connected word boundary. The
 * recitation policy owns vowel patterns, lexical exceptions and alternatives. */
export function withCrossHamzas(reading: Reading, params: RiwayahParams, policy: CrossHamzaPolicy): Reading {
  const replacements = new Map<number, ReadingItem>(), insertions = new Map<number, ReadingItem[]>(), suppressed = new Set<number>();
  const pairs: CrossHamzaPair[] = [];
  const occupied = new Set<number>();
  reading.items.forEach((first, index) => {
    if (first.kind !== "hamzah" || first.state !== "realized" || first.vowel === null || occupied.has(index)) return;
    let j = index + 1;
    while (j < reading.items.length) {
      const item = reading.items[j]!;
      if (item.kind === "vowel" && item.origin.word === first.origin.word && item.origin.letter === first.origin.letter) { j++; continue; }
      if (item.kind === "omitted" && item.origin.word === first.origin.word) { j++; continue; }
      break;
    }
    const boundary = reading.items[j];
    if (!boundary || boundary.kind !== "word-boundary" || boundary.stop || reading.saktAfterWord?.has(boundary.afterWord)) return;
    const secondIndex = j + 1, second = reading.items[secondIndex];
    if (!second || second.kind !== "hamzah" || second.state !== "realized" || second.vowel === null || second.origin.letter !== 0 || occupied.has(secondIndex)) return;
    const decision = policy(first, second, reading, params);
    if (!decision) return;
    if (!decision.options.includes(decision.selected) || !decision.poemLines.length) throw new RangeError("Invalid cross-hamzah decision");
    if (decision.first !== "keep" && decision.second !== "keep") throw new RangeError("A cross-hamzah decision cannot alter both hamzahs");
    if (decision.precedingMadd && !decision.precedingMadd.options.includes(decision.precedingMadd.selected))
      throw new RangeError("Selected preceding madd is not among its options");
    const apply = (at: number, sound: Hamzah, action: HamzaAction) => {
      if (action === "keep") return;
      const state = action === "omit" ? "omitted" : action.startsWith("soften-") ? "softened" : "replaced";
      replacements.set(at, { ...sound, state, ...(state === "omitted" ? { vowel: null } : {}) });
      if (state === "omitted") {
        for (let k = at + 1; k < reading.items.length; k++) {
          const item = reading.items[k]!;
          if (item.kind !== "vowel" || item.origin.word !== sound.origin.word || item.origin.letter !== sound.origin.letter) break;
          suppressed.add(k);
        }
      } else if (state === "replaced") {
        if (action === "replace-alif") insertions.set(at + 1, [{ kind: "vowel", origin: sound.origin, vowel: "fatha", length: "long", cause: "hamza-replacement" }]);
        else insertions.set(at + 1, [{ kind: "consonant", origin: sound.origin, base: action === "replace-ya" ? YEH : WAW, geminated: false, article: false, sakin: false }]);
      }
    };
    apply(index, first, decision.first);
    apply(secondIndex, second, decision.second);
    occupied.add(index); occupied.add(secondIndex);
    let previous = index - 1;
    while (previous >= 0 && reading.items[previous]?.kind === "omitted") previous--;
    const preceding = reading.items[previous];
    const spec = decision.precedingMadd;
    const through = spec?.through === "second" ? second : first;
    pairs.push({ first: first.origin, second: second.origin, selected: decision.selected, options: decision.options,
      poemLines: decision.poemLines, description: `${decision.first} / ${decision.second}`,
      ...(spec && preceding?.kind === "vowel" && preceding.length === "long" && preceding.origin.word === first.origin.word ?
        { precedingMadd: { origin: preceding.origin, end: through.origin.range[1], nextBase: through.base ?? HAMZA,
          rule: spec.rule, selected: spec.selected, options: spec.options } } : {}) });
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    items.push(...(insertions.get(index) ?? []));
    if (!suppressed.has(index)) items.push(replacements.get(index) ?? item);
  });
  return { ...reading, items, crossHamzas: pairs };
}

export function crossHamzaRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  return (reading.crossHamzas ?? []).map((pair): Annotation => {
    const name = { arabic: "الهمزتان من كلمتين", transliteration: "al-hamzatān min kalimatayn", english: "two hamzahs in two words" };
    return { rule: "hamzatayn-kalimatayn", name, range: [pair.first.range[0], pair.second.range[1]],
      trigger: { letters: chars.slice(pair.first.range[0], pair.second.range[1]).join(""), description: name.english },
      derivation: `the selected connected reading treats the two hamzahs as ${pair.description}`,
      citation: { text: "shatibiyyah", lines: [...pair.poemLines] }, waqfDependent: true, confidence: "certain",
      wajh: { selected: pair.selected, options: [...pair.options] } };
  });
}
