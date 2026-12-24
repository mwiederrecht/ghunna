import type { Tanwin, TokenizedVerse, Vowel } from "../../tokenizer.js";
import type { Boundaries } from "./boundaries.js";

/** A rule-readable source position, before unresolved recitation treatments.
 * This is deliberately not yet a phonological sound: written carriers,
 * waṣl, and changed hamzahs require lexical/recitation data. */
export interface ReadingPosition {
  readonly word: number;
  readonly letter: number;
  readonly range: readonly [number, number];
  readonly base: number;
  readonly vowel: Vowel | null;
  readonly tanwin: Tanwin | null;
  readonly shadda: boolean;
  readonly sukun: boolean;
  /** `link` is a written ṣilah letter: a policy, not the print, decides it.
   * `ya` is an extra yāʾ which this reading leaves out. */
  readonly silent: "always" | "wasl" | "link" | "ya" | null;
  /** A lexical classifier has identified a temporary junction vowel. */
  readonly underlyingSakin?: boolean;
  readonly linkingUnresolved?: boolean;
  /** Lexical identity supplied independently of printed outcome marks. */
  readonly lexeme?: "ana";
  /** A recitation-specific reader independently identifies the separator. */
  readonly role?: "hamza-fasl" | "hamza-replaced";
}

export type ReadingInputItem =
  | { readonly kind: "position"; readonly position: ReadingPosition }
  | { readonly kind: "word-start"; readonly word: number; readonly utteranceStart: boolean }
  | { readonly kind: "word-end"; readonly word: number; readonly stop: boolean }
  | { readonly kind: "verse-start" | "verse-end" };

/** Make an immutable-shaped, hint-free stream retaining original offsets.
 * Stop-specific sounds are intentionally left to later reading passes. */
export function readingInput(verse: TokenizedVerse, boundaries: Boundaries): ReadingInputItem[] {
  const out: ReadingInputItem[] = [{ kind: "verse-start" }];
  for (const word of verse.words) {
    out.push({ kind: "word-start", word: word.index, utteranceStart: boundaries.isStartAt(word.index) });
    word.letters.forEach((letter, index) => out.push({ kind: "position", position: {
      word: word.index, letter: index, range: [letter.start, letter.end], base: letter.base,
      vowel: letter.vowel, tanwin: letter.tanwin, shadda: letter.shadda,
      // Printed zeros are outcome evidence. Only a recitation's lexical
      // reader or carrier policy may populate this phonological field.
      sukun: letter.sukun, silent: null,
    } }));
    out.push({ kind: "word-end", word: word.index, stop: boundaries.isStopAfter(word.index) });
  }
  out.push({ kind: "verse-end" });
  return out;
}
