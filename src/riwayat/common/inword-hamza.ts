import type { Annotation } from "../../annotation.js";
import { WAW, YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { InWordHamzaPair, Reading, ReadingItem, SoundOrigin } from "./phonology.js";
import { HAMZA_TEXT, type HamzaAction } from "./cross-hamza.js";

type Hamzah = Extract<ReadingItem, { kind: "hamzah" }>;
export interface InWordHamzaDecision {
  readonly action: HamzaAction;
  readonly insertAlif: boolean;
  readonly selected: string;
  readonly options: readonly string[];
  readonly poemLines: readonly number[];
}
export type InWordHamzaPolicy = (first: Hamzah, second: Hamzah, reading: Reading, params: RiwayahParams) => InWordHamzaDecision | undefined;

/** The supplied reader must first establish both underlying hamzahs. */
export function withInWordHamzas(reading: Reading, params: RiwayahParams, policy: InWordHamzaPolicy): Reading {
  const replacements = new Map<number, ReadingItem>(), insertions = new Map<number, ReadingItem[]>(), suppressed = new Set<number>();
  const pairs: InWordHamzaPair[] = [];
  const occupied = new Set<number>();
  reading.items.forEach((first, index) => {
    if (first.kind !== "hamzah" || first.state !== "realized" || first.vowel === null || occupied.has(index)) return;
    let j = index + 1, existingSeparator = false, unread = 0, seat = -1;
    let separatorOrigin: SoundOrigin | undefined;
    while (j < reading.items.length) {
      const item = reading.items[j]!;
      if (item.kind === "vowel" && item.origin.word === first.origin.word && item.origin.letter === first.origin.letter && item.length === "short") { j++; continue; }
      if (item.kind === "vowel" && item.origin.word === first.origin.word && item.cause === "hamza-fasl" && !existingSeparator) { existingSeparator = true; separatorOrigin = item.origin; j++; continue; }
      // A written seat between the two that the reader found to be silent.
      if (item.kind === "omitted" && item.origin.word === first.origin.word) { unread++; seat = j; j++; continue; }
      break;
    }
    const second = reading.items[j];
    if (!second || second.kind !== "hamzah" || second.state !== "realized" || second.origin.word !== first.origin.word || occupied.has(j)) return;
    const coalesced = existingSeparator && second.origin.letter === first.origin.letter + 1 &&
      separatorOrigin?.word === second.origin.word && separatorOrigin.letter === second.origin.letter;
    // One written letter can stand for both, as in this edition's aʾunzila.
    if (second.origin.letter !== first.origin.letter && second.origin.letter !== first.origin.letter + (existingSeparator ? 2 : 1) + unread && !coalesced) return;
    const decision = policy(first, second, reading, params);
    if (!decision) return;
    if (existingSeparator && !decision.insertAlif) return;
    if (!decision.options.includes(decision.selected) || !decision.poemLines.length) throw new RangeError("Invalid one-word hamzah decision");
    if (decision.insertAlif && !existingSeparator) {
      // The separating alif sounds on the seat written for it, if there is one.
      const written = reading.items[seat];
      if (written?.kind === "omitted") replacements.set(seat, { kind: "vowel", origin: written.origin, vowel: "fatha", length: "long", carrier: "alif", cause: "hamza-fasl" });
      else insertions.set(j, [{ kind: "vowel", origin: first.origin, vowel: "fatha", length: "long", cause: "hamza-fasl" }]);
    }
    if (decision.action !== "keep") {
      const state = decision.action === "omit" ? "omitted" : decision.action.startsWith("soften-") ? "softened" : "replaced";
      replacements.set(j, { ...second, state, ...(state === "omitted" ? { vowel: null } : {}) });
      if (state === "omitted") {
        for (let k = j + 1; k < reading.items.length; k++) {
          const item = reading.items[k]!;
          if (item.kind !== "vowel" || item.origin.word !== second.origin.word || item.origin.letter !== second.origin.letter) break;
          suppressed.add(k);
        }
      } else if (state === "replaced") {
        if (decision.action === "replace-alif") insertions.set(j + 1, [{ kind: "vowel", origin: second.origin, vowel: "fatha", length: "long", cause: "hamza-replacement" }]);
        else insertions.set(j + 1, [{ kind: "consonant", origin: second.origin, base: decision.action === "replace-ya" ? YEH : WAW, geminated: false, article: false, sakin: false }]);
      }
    }
    occupied.add(index); occupied.add(j);
    pairs.push({ first: first.origin, second: second.origin, selected: decision.selected, options: decision.options,
      poemLines: decision.poemLines, action: decision.action, insertedAlif: decision.insertAlif });
  });
  const items: ReadingItem[] = [];
  reading.items.forEach((item, index) => {
    items.push(...(insertions.get(index) ?? []));
    if (!suppressed.has(index)) items.push(replacements.get(index) ?? item);
  });
  return { ...reading, items, inWordHamzas: pairs };
}

export function inWordHamzaRules(reading: Reading): Annotation[] {
  const chars = [...reading.text];
  return (reading.inWordHamzas ?? []).map((pair): Annotation => {
    const name = { arabic: "الهمزتان من كلمة", transliteration: "al-hamzatān min kalimah", english: "two hamzahs in one word" };
    return { rule: "hamzatayn-kalima", name, range: [pair.first.range[0], pair.second.range[1]],
      trigger: { letters: chars.slice(pair.first.range[0], pair.second.range[1]).join(""), description: name.english },
      derivation: `the second hamzah ${HAMZA_TEXT[pair.action as HamzaAction]}, ${pair.insertedAlif ? "with" : "without"} a separating alif before it`,
      citation: { text: "shatibiyyah", lines: [...pair.poemLines] }, waqfDependent: false, confidence: "certain",
      ...(pair.insertedAlif ? { counts: 2 } : {}), wajh: { selected: pair.selected, options: [...pair.options] } };
  });
}
