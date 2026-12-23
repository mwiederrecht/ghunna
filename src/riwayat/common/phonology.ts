import type { Annotation } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Tanwin, Vowel } from "../../tokenizer.js";

/** Source offsets are codepoints in the verse, never UTF-16 indices. */
export interface SoundOrigin {
  readonly word: number;
  readonly letter: number;
  readonly range: readonly [number, number];
}

/** A sound after the recitation-specific reading has resolved its spelling. */
export type Sound =
  | { readonly kind: "consonant"; readonly origin: SoundOrigin; readonly base: number; readonly geminated: boolean; readonly article: boolean }
  | { readonly kind: "vowel"; readonly origin: SoundOrigin; readonly vowel: Vowel; readonly length: "short" | "long" }
  | { readonly kind: "hamzah"; readonly origin: SoundOrigin; readonly state: "realized" | "softened" | "replaced" | "omitted"; readonly vowel: Vowel | null }
  | { readonly kind: "tanwin"; readonly origin: SoundOrigin; readonly vowel: Tanwin }
  | { readonly kind: "wasl"; readonly origin: SoundOrigin; readonly state: "realized" | "omitted"; readonly vowel: Vowel | null }
  | { readonly kind: "unresolved"; readonly origin: SoundOrigin; readonly reason: string };

/** Boundaries remain in the stream even when neighboring sounds are omitted. */
export type ReadingItem = Sound
  | { readonly kind: "word-boundary"; readonly afterWord: number; readonly stop: boolean }
  | { readonly kind: "verse-boundary"; readonly edge: "start" | "end" };

export interface Reading {
  readonly text: string;
  readonly items: readonly ReadingItem[];
}

/** Transformations run before annotation passes that depend on their output. */
export type ReadingPass = (reading: Reading, params: RiwayahParams) => Reading;
export type RulePass = (reading: Reading, params: RiwayahParams) => readonly Annotation[];

export function applyReadingPasses(reading: Reading, params: RiwayahParams, passes: readonly ReadingPass[]): Reading {
  return passes.reduce((current, pass) => pass(current, params), reading);
}

export function applyRulePasses(reading: Reading, params: RiwayahParams, passes: readonly RulePass[]): Annotation[] {
  return passes.flatMap((pass) => [...pass(reading, params)]);
}
