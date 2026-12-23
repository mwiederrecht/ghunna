import { YEH } from "../../chars.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { LexicalChoice, Reading, ReadingItem } from "./phonology.js";

type YaSound = Extract<ReadingItem, { kind: "consonant" | "vowel" | "omitted" }>;
export interface YaDecision {
  readonly rule: "ya-idafah" | "ya-zaidah";
  readonly action: "open" | "sukun" | "omit";
  readonly selected: string;
  readonly options: readonly string[];
  readonly description: string;
  readonly poemLines: readonly number[];
}
/** The recitation supplies lexical membership, context and named readings. */
export type YaPolicy = (sound: YaSound, reading: Reading, params: RiwayahParams) => YaDecision | undefined;

export function withYaat(reading: Reading, params: RiwayahParams, policy: YaPolicy): Reading {
  const items: ReadingItem[] = [], choices: LexicalChoice[] = [...(reading.lexicalChoices ?? [])];
  let suppress: { word: number; letter: number } | undefined;
  reading.items.forEach((item, index) => {
    if (suppress && "origin" in item && item.origin.word === suppress.word && item.origin.letter === suppress.letter && item.kind === "vowel") return;
    suppress = undefined;
    const isYa = item.kind === "consonant" && item.base === YEH || item.kind === "vowel" && item.length === "long" && item.carrier === "ya" ||
      item.kind === "omitted" && item.base === YEH;
    if (!isYa || !("origin" in item) || item.kind === "hamzah" || item.kind === "tanwin" || item.kind === "wasl" || item.kind === "unresolved") { items.push(item); return; }
    const decision = policy(item, reading, params);
    if (!decision) { items.push(item); return; }
    if (!decision.options.includes(decision.selected) || !decision.poemLines.length) throw new RangeError("Invalid yāʾ reading");
    // A stop suppresses the final vowel. The policy may provide a different
    // stop choice, but an open yāʾ is not carried through a stop.
    if (decision.action === "open" && item.kind === "consonant" && item.stopTail) { items.push(item); return; }
    let previous: ReadingItem | undefined;
    for (let i = index - 1; i >= 0; i--) {
      const candidate = reading.items[i]!;
      if (candidate.kind === "word-boundary" || candidate.kind === "verse-boundary") break;
      if (candidate.kind !== "omitted") { previous = candidate; break; }
    }
    if (decision.action === "sukun" && previous?.kind !== "vowel") { items.push(item); return; }
    const origin = item.origin;
    if (decision.action === "open") {
      items.push({ kind: "consonant", origin, base: YEH, geminated: false, article: false, sakin: false, sourceVowel: "fatha" },
        { kind: "vowel", origin, vowel: "fatha", length: "short" });
    } else if (decision.action === "omit") items.push({ kind: "omitted", origin, reason: "ya-omitted", base: YEH });
    else if (previous?.kind === "vowel" && previous.length === "short" && previous.vowel === "kasra") items.push({ kind: "vowel", origin, vowel: "kasra", length: "long", carrier: "ya" });
    else items.push({ kind: "consonant", origin, base: YEH, geminated: false, article: false, sakin: true, originalSakin: true,
      lin: previous?.kind === "vowel" && previous.length === "short" && previous.vowel === "fatha" });
    suppress = origin;
    choices.push({ origin, rule: decision.rule,
      name: decision.rule === "ya-idafah" ? { arabic: "ياء الإضافة", transliteration: "yāʾ al-iḍāfah", english: "possessive yāʾ" } :
        { arabic: "ياء زائدة", transliteration: "yāʾ zāʾidah", english: "extra yāʾ" },
      selected: decision.selected, options: decision.options, description: decision.description, poemLines: decision.poemLines });
  });
  return { ...reading, items, lexicalChoices: choices };
}
