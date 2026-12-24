import type { Annotation, RuleId } from "../../annotation.js";
import type { RiwayahParams } from "../../riwayah.js";
import type { Tanwin, Vowel } from "../../tokenizer.js";
import type { FarshReading } from "./farsh.js";

/** Source offsets are codepoints in the verse, never UTF-16 indices. */
export interface SoundOrigin {
  readonly word: number;
  readonly letter: number;
  readonly range: readonly [number, number];
  /** Offsets in the following verse, rather than this reading's text. */
  readonly source?: "following" | "preceding";
}

/** A sound after the recitation-specific reading has resolved its spelling. */
export type Sound = (
  | { readonly kind: "consonant"; readonly origin: SoundOrigin; readonly base: number; readonly geminated: boolean; readonly article: boolean; readonly sakin?: boolean; readonly originalSakin?: boolean; readonly lin?: boolean; readonly opening?: boolean; readonly stopTail?: boolean; readonly stopMethod?: "rawm" | "ishmam"; readonly lexeme?: "taamanna"; readonly performance?: "ishmam" | "ikhtilas"; readonly feminineOpenTaStop?: "ha"; readonly rootHa?: boolean; readonly haKinayah?: "sila" | "qasr"; readonly haKinayahStop?: "allow" | "restricted"; readonly haKinayahStopDispute?: boolean; readonly haKinayahStopApproach?: "restricted" | "allow-all"; readonly haKinayahOptions?: readonly ("sila" | "qasr")[]; readonly haKinayahLines?: readonly number[]; readonly greatMerger?: "merged" | "hidden" | "rawm"; readonly mimJam?: "sukun" | "sila" | "junction" | "stop"; readonly mimJamOptions?: readonly ("sukun" | "sila")[]; readonly mimJamLines?: readonly number[]; readonly sourceBase?: number; readonly sourceVowel?: Vowel | null; readonly sourceTanwin?: Tanwin | null; readonly retainedQualities?: readonly ("itbaq" | "istila")[] }
  | { readonly kind: "vowel"; readonly origin: SoundOrigin; readonly vowel: Vowel; readonly length: "short" | "long"; readonly carrier?: "alif" | "ya" | "waw"; readonly stopTail?: boolean; readonly quality?: "imala" | "taqlil" | "ishmam"; readonly intensity?: "rawm" | "ikhtilas"; readonly opening?: boolean; readonly particleBoundary?: boolean; readonly lexeme?: "ana"; readonly cause?: "iwad" | "wasl-surface" | "sila-ha" | "sila-mim" | "hamza-fasl" | "hamza-replacement"; readonly governingOrigin?: SoundOrigin }
  | { readonly kind: "hamzah"; readonly origin: SoundOrigin; readonly state: "realized" | "softened" | "replaced" | "omitted"; readonly vowel: Vowel | null; readonly base?: number; readonly stopTail?: boolean; readonly stopMethod?: "rawm" | "ishmam"; readonly sourceVowel?: Vowel | null; readonly sourceTanwin?: Tanwin | null }
  | { readonly kind: "tanwin"; readonly origin: SoundOrigin; readonly vowel: Tanwin; readonly linkingVowel?: Vowel }
  | { readonly kind: "wasl"; readonly origin: SoundOrigin; readonly state: "realized" | "omitted"; readonly vowel: Vowel | null; readonly startVowel?: Vowel; readonly naql?: boolean }
  | { readonly kind: "omitted"; readonly origin: SoundOrigin; readonly reason: string; readonly base?: number; readonly lexeme?: "ana" }
  | { readonly kind: "unresolved"; readonly origin: SoundOrigin; readonly reason: string }
) & {
  /** The first sound is not independently articulated in this merger. */
  readonly mergedInto?: SoundOrigin;
  /** Source partners contributing to this realized sound. */
  readonly mergedFrom?: readonly SoundOrigin[];
};

/** Boundaries remain in the stream even when neighboring sounds are omitted. */
export type ReadingItem = Sound
  | { readonly kind: "word-boundary"; readonly afterWord: number; readonly stop: boolean }
  | { readonly kind: "verse-boundary"; readonly edge: "start" | "end" };

export interface Reading {
  readonly text: string;
  readonly items: readonly ReadingItem[];
  /** Optional continuation, kept separate so annotation ranges stay local. */
  readonly following?: Reading;
  /** Optional connected predecessor, with offsets in its own text. */
  readonly preceding?: Reading;
  /** The selected recitation's own verse numbering, when supplied. */
  readonly verseRef?: { readonly surah: number; readonly ayah: number };
  readonly nextSurah?: number;
  readonly surahPerformance?: boolean;
  readonly basmalahWay?: "basmalah-waqf-waqf" | "basmalah-waqf-wasl" | "basmalah-wasl-wasl";
  readonly saktAfterWord?: ReadonlySet<number>;
  readonly mergers?: readonly Merger[];
  readonly greatMergers?: readonly GreatMerger[];
  readonly mergerChoices?: readonly MergerChoice[];
  readonly crossHamzas?: readonly CrossHamzaPair[];
  readonly inWordHamzas?: readonly InWordHamzaPair[];
  readonly inclinations?: readonly Inclination[];
  readonly anaReadings?: readonly AnaReading[];
  readonly lexicalChoices?: readonly LexicalChoice[];
  readonly vowelChoices?: readonly VowelChoice[];
  readonly openingJunctions?: readonly OpeningJunction[];
  readonly maddOverrides?: readonly MaddOverride[];
  readonly farshReadings?: readonly FarshOutcome[];
}

/** Lexical variation without forcing a non-tajwīd change into a rule id. */
export interface FarshOutcome {
  readonly origin: SoundOrigin;
  readonly end: number;
  readonly parameter: string;
  readonly selected: FarshReading;
  readonly readings: readonly FarshReading[];
  readonly poemLines: readonly number[];
}

export interface MaddOverride {
  readonly origin: SoundOrigin;
  readonly end: number;
  readonly rule: "madd-munfasil" | "madd-muttasil" | "madd-tabii" | "madd-lazim-kalimi-mukhaffaf";
  readonly selected: number;
  readonly options: readonly number[];
  readonly poemLines: readonly number[];
  readonly description: string;
}

export interface OpeningJunction {
  readonly origin: SoundOrigin;
  readonly selected: 2 | 6;
  readonly options: readonly (2 | 6)[];
}

export interface VowelChoice {
  readonly origin: SoundOrigin;
  readonly selected: "ikhtilas" | "sukun" | "kasra" | "damma" | "fatha";
  readonly options: readonly ("ikhtilas" | "sukun" | "kasra" | "damma" | "fatha")[];
  readonly poemLines: readonly number[];
}

export interface LexicalChoice {
  readonly origin: SoundOrigin;
  readonly rule: RuleId;
  readonly name: { readonly arabic: string; readonly transliteration: string; readonly english: string };
  readonly selected: string;
  readonly options: readonly string[];
  readonly description: string;
  readonly poemLines: readonly number[];
  /** The sources disagree on this; the description says who says what. */
  readonly flagged?: boolean;
}

export interface AnaReading {
  readonly origin: SoundOrigin;
  readonly followingHamza: SoundOrigin;
  readonly selected: "ithbat" | "hadhf";
  readonly options: readonly ("ithbat" | "hadhf")[];
  readonly counts: number;
}

export interface Inclination {
  readonly origin: SoundOrigin;
  readonly rule: "imala-kubra" | "taqlil" | "dhawat-al-ya";
  readonly selected: "fath" | "taqlil" | "imala";
  readonly options: readonly ("fath" | "taqlil" | "imala")[];
  readonly poemLines: readonly number[];
  /** Why the sources disagree, where the choice cannot be settled. */
  readonly note?: string;
}

export interface InWordHamzaPair {
  readonly first: SoundOrigin;
  readonly second: SoundOrigin;
  readonly selected: string;
  readonly options: readonly string[];
  readonly poemLines: readonly number[];
  readonly action: string;
  readonly insertedAlif: boolean;
}

export interface CrossHamzaPair {
  readonly first: SoundOrigin;
  readonly second: SoundOrigin;
  /** Which word carries the changed sound. */
  readonly changed?: "first" | "second";
  readonly selected: string;
  readonly options: readonly string[];
  readonly poemLines: readonly number[];
  readonly description: string;
  readonly precedingMadd?: {
    readonly origin: SoundOrigin;
    readonly end: number;
    readonly nextBase: number;
    readonly rule: "madd-munfasil" | "madd-muttasil";
    readonly selected: number;
    readonly options: readonly number[];
  };
}

export interface Merger {
  readonly first: SoundOrigin;
  readonly second: SoundOrigin;
  readonly rule: "idgham-bighunnah" | "idgham-bila-ghunnah" | "idgham-shafawi" | "idgham-mithlayn" | "idgham-mutajanisayn" | "idgham-mutaqaribayn" | "lam-shamsiyyah";
  /** The first sound's quality continues in an incomplete merger. */
  readonly retainedQuality?: "itbaq" | "istila";
}

/** A moving letter that merges, or is hidden, before the next (116–157). */
export interface GreatMerger {
  readonly first: SoundOrigin;
  readonly second: SoundOrigin;
  readonly rule: Merger["rule"] | "ikhfa-shafawi";
  /** `izhar` where the word is transmitted without the merger as well. */
  readonly selected: "sukun" | "ishmam" | "rawm" | "izhar";
  readonly options: readonly ("sukun" | "ishmam" | "rawm" | "izhar")[];
  readonly poemLines: readonly number[];
}

export interface MergerChoice {
  readonly first: SoundOrigin;
  readonly second: SoundOrigin;
  readonly selected: "izhar" | "idgham" | "complete" | "partial" | "sakt";
  readonly options: readonly ("izhar" | "idgham" | "complete" | "partial" | "sakt")[];
  readonly poemLines: readonly number[];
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
