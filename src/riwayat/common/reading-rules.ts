import type { Annotation, HafsRuleId } from "../../annotation.js";
import { HAMZA } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import type { Reading, ReadingItem, SoundOrigin } from "./phonology.js";

type SoundConsonant = Extract<ReadingItem, { kind: "consonant" | "hamzah" }>;
export function nextConsonant(reading: Reading, index: number): { sound: SoundConsonant; index: number; crossedWasl: boolean; crossedSakt: boolean; external: boolean } | undefined {
  let crossedWasl = false, crossedSakt = false;
  for (let part = 0; part < 2; part++) {
   const external = part === 1;
   const current = external ? reading.following : reading;
   if (!current) break;
   for (let i = external ? 0 : index + 1; i < current.items.length; i++) {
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

const codepoints = new WeakMap<Reading, string[]>();
export function emitRule(reading: Reading, rule: HafsRuleId, origin: SoundOrigin, end: number, nextBase?: number): Annotation {
  let chars = codepoints.get(reading);
  if (!chars) { chars = [...reading.text]; codepoints.set(reading, chars); }
  const meta = RULE_META[rule], letters = chars.slice(origin.range[0], origin.range[1]).join("");
  return { rule, name: meta.name, range: [origin.range[0], end],
    trigger: { letters, description: meta.name.english },
    derivation: meta.derivation.replace("{t}", letters).replace("{n}", nextBase === undefined ? "?" : String.fromCodePoint(nextBase)),
    citation: meta.citation, waqfDependent: meta.waqfDependent, confidence: "certain" };
}
