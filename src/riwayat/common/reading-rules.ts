import type { Annotation, HafsRuleId } from "../../annotation.js";
import { HAMZA } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import type { Reading, ReadingItem, SoundOrigin } from "./phonology.js";

type SoundConsonant = Extract<ReadingItem, { kind: "consonant" | "hamzah" }>;
export function nextConsonant(reading: Reading, index: number): { sound: SoundConsonant; index: number; crossedWasl: boolean; crossedSakt: boolean; external: boolean } | undefined {
  let crossedWasl = false, crossedSakt = false;
  for (const [current, start, external] of [[reading, index + 1, false], ...(reading.following ? [[reading.following, 0, true] as const] : [])] as readonly (readonly [Reading, number, boolean])[]) {
   for (let i = start; i < current.items.length; i++) {
    const item = current.items[i]!;
    if (item.kind === "word-boundary") {
      if (item.stop) return undefined;
      if (current.saktAfterWord?.has(item.afterWord)) crossedSakt = true;
    } else if (item.kind === "wasl") {
      if (!item.naql) crossedWasl = true;
      if (item.state === "realized") return undefined;
    } else if (item.kind === "unresolved") return undefined;
    else if (item.kind === "consonant" || (item.kind === "hamzah" && item.state === "realized"))
      return { sound: external ? { ...item, origin: { ...item.origin, source: "following" } } : item, index: i, crossedWasl, crossedSakt, external };
   }
  }
  return undefined;
}

/** An annotation belongs to the current verse even if its cause is next. */
export function localEnd(origin: SoundOrigin, next: { sound: SoundConsonant; external: boolean }): number {
  return next.external ? origin.range[1] : next.sound.origin.range[1];
}

export function consonantBase(sound: SoundConsonant): number {
  return sound.kind === "consonant" ? sound.base : sound.base ?? HAMZA;
}

export function emitRule(reading: Reading, rule: HafsRuleId, origin: SoundOrigin, end: number, nextBase?: number): Annotation {
  const meta = RULE_META[rule], letters = [...reading.text].slice(origin.range[0], origin.range[1]).join("");
  return { rule, name: meta.name, range: [origin.range[0], end],
    trigger: { letters, description: meta.name.english },
    derivation: meta.derivation.replace("{t}", letters).replace("{n}", nextBase === undefined ? "?" : String.fromCodePoint(nextBase)),
    citation: meta.citation, waqfDependent: meta.waqfDependent, confidence: "certain" };
}
