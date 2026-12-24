import type { Annotation } from "../../annotation.js";
import type { Merger, Reading, Sound } from "./phonology.js";
import { emitRule, localEnd, nextConsonant } from "./reading-rules.js";
import type { Vowel } from "../../tokenizer.js";

type Consonant = Extract<Sound, {kind: "consonant"}>;
export interface GreatMergerSite {
  readonly first: Consonant;
  readonly second: Consonant;
  readonly index: number;
  readonly vowel: Vowel;
  readonly acrossWords: boolean;
  readonly reading: Reading;
}
export type GreatMergerPolicy = (site: GreatMergerSite) => Extract<Merger["rule"], "idgham-mithlayn" | "idgham-mutajanisayn" | "idgham-mutaqaribayn"> | undefined;

/** Shāṭibiyyah 116–157. A moving first consonant can lose its short
 * vowel and assimilate. The reader supplies the pair, lexical restrictions
 * and permitted performance. Keep sourceVowel and both origins for later
 * weight and duration rules. Run before withMergerPartners. */
export function withGreatMergers(reading: Reading, policy: GreatMergerPolicy): Reading {
  const items = [...reading.items], mergers: Merger[] = [...(reading.mergers ?? [])];
  for (const [index, first] of reading.items.entries()) {
    if (first.kind !== "consonant" || first.opening || first.sakin || first.stopTail || first.geminated ||
        first.sourceTanwin || !first.sourceVowel || first.mergedInto) continue;
    const vowel = items[index + 1];
    if (vowel?.kind !== "vowel" || vowel.length !== "short" || vowel.origin.letter !== first.origin.letter ||
        vowel.origin.word !== first.origin.word) continue;
    const next = nextConsonant(reading, index + 1);
    if (!next || next.crossedSakt || next.crossedWasl || next.sound.kind !== "consonant") continue;
    const end = next.external ? items.length : next.index;
    if (items.slice(index + 2, end).some(i => i.kind !== "word-boundary" && i.kind !== "verse-boundary" && i.kind !== "omitted")) continue;
    const second = next.sound;
    const rule = policy({ first, second, index, vowel: vowel.vowel, reading, acrossWords: next.external || second.origin.word !== first.origin.word });
    if (!rule) continue;
    items[index] = { ...first, mergedInto: second.origin };
    items[index + 1] = { kind: "omitted", origin: vowel.origin, reason: "idgham-kabir-vowel" };
    mergers.push({ first: first.origin, second: second.origin, rule });
  }
  return { ...reading, items, mergers };
}

/** A great merger suppresses a vowel. The small-merger pass deals only
 * with an already still first consonant, so the two cannot duplicate. */
export function greatMergerRules(reading: Reading): Annotation[] {
  const annotations: Annotation[] = [];
  for (const [index, first] of reading.items.entries()) {
    if (first.kind !== "consonant" || !first.mergedInto) continue;
    const omitted = reading.items[index + 1];
    if (omitted?.kind !== "omitted" || omitted.reason !== "idgham-kabir-vowel") continue;
    const merger = reading.mergers?.find(m => m.first.word === first.origin.word && m.first.letter === first.origin.letter);
    const next = nextConsonant(reading, index + 1);
    if (!merger || !next || next.sound.kind !== "consonant") continue;
    const annotation = emitRule(reading, merger.rule, first.origin, localEnd(first.origin, next), next.sound.base);
    annotation.derivation = "The first moving consonant loses its vowel and merges into the second.";
    annotation.citation = { text: "shatibiyyah", lines: first.origin.word === next.sound.origin.word && !next.external ? [116,117] : [116,118,119,120,121] };
    annotations.push(annotation);
  }
  return annotations;
}
