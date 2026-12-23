/**
 * Which pass annotates which KFGQPC recitation. A recitation is added here,
 * by its parameter-set id, and nowhere else in the shared engine.
 */
import type { Annotation } from "../annotation.js";
import type { AnnotateOptions } from "../engine.js";
import type { TokenizedVerse } from "../tokenizer.js";
import { annotateWarshPartial } from "./warsh/engine.js";

export type RiwayahPass = (verse: TokenizedVerse, opts: AnnotateOptions) => Annotation[];

const PASSES: Readonly<Record<string, RiwayahPass>> = {
  "warsh-azraq-shatibiyyah": annotateWarshPartial,
};

export const riwayahPass = (id: string | undefined): RiwayahPass | undefined =>
  id !== undefined && Object.hasOwn(PASSES, id) ? PASSES[id] : undefined;
