/**
 * Which pass annotates which KFGQPC recitation. A recitation is added here,
 * by its parameter-set id, and nowhere else in the shared engine.
 */
import type { Annotation } from "../annotation.js";
import type { AnnotateOptions } from "../engine.js";
import type { TokenizedVerse } from "../tokenizer.js";
import { annotateWarshPartial } from "./warsh/engine.js";
import { annotateQalunPartial } from "./qalun/engine.js";
import { annotateBazziPartial, annotateQunbulPartial } from "./ibn-kathir/engine.js";

export type RiwayahPass = (verse: TokenizedVerse, opts: AnnotateOptions) => Annotation[];

const SHARED: Readonly<Record<string, RiwayahPass>> = {
  "qalun-abu-nashit-shatibiyyah": annotateQalunPartial,
  "bazzi-shatibiyyah": annotateBazziPartial,
  "qunbul-shatibiyyah": annotateQunbulPartial,
};

export const usesSharedCore = (id: string) => Object.hasOwn(SHARED, id);
const PASSES: Readonly<Record<string, RiwayahPass>> = {
  "warsh-azraq-shatibiyyah": annotateWarshPartial,
  ...SHARED,
};

export const riwayahPass = (id: string | undefined): RiwayahPass | undefined =>
  id !== undefined && Object.hasOwn(PASSES, id) ? PASSES[id] : undefined;
