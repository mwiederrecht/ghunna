/**
 * Which pass annotates which KFGQPC recitation. A recitation is added here,
 * by its parameter-set id, and nowhere else in the shared engine.
 */
import type { Annotation } from "../annotation.js";
import type { AnnotateOptions } from "../engine.js";
import type { TokenizedVerse } from "../tokenizer.js";
import { annotateWarshPartial } from "./warsh/engine.js";
import { annotateQalunPartial } from "./qalun/engine.js";
import { annotateShubah } from "./shubah/engine.js";
import { TEXT_SLIPS } from "./ibn-kathir/text-slips.js";
import type { TextSlip } from "./common/text-slips.js";
import { annotateBazziPartial, annotateQunbulPartial } from "./ibn-kathir/engine.js";

/** Words that the edition of a recitation writes against its reading. */
const SLIPS: Readonly<Record<string, readonly TextSlip[]>> = {
  "bazzi-shatibiyyah": TEXT_SLIPS.bazzi, "qunbul-shatibiyyah": TEXT_SLIPS.qunbul,
};
export const textSlips = (id: string): readonly TextSlip[] | undefined => Object.hasOwn(SLIPS, id) ? SLIPS[id] : undefined;
import { annotateDuri, annotateSusi } from "./abu-amr/engine.js";

export type RiwayahPass = (verse: TokenizedVerse, opts: AnnotateOptions) => Annotation[];

const SHARED: Readonly<Record<string, RiwayahPass>> = {
  "qalun-abu-nashit-shatibiyyah": annotateQalunPartial,
  "shubah-shatibiyyah": annotateShubah,
  "bazzi-shatibiyyah": annotateBazziPartial,
  "qunbul-shatibiyyah": annotateQunbulPartial,
  "duri-abu-amr-shatibiyyah": annotateDuri,
  "susi-abu-amr-shatibiyyah": annotateSusi,
};

export const usesSharedCore = (id: string) => Object.hasOwn(SHARED, id);
const PASSES: Readonly<Record<string, RiwayahPass>> = {
  "warsh-azraq-shatibiyyah": annotateWarshPartial,
  ...SHARED,
};

export const riwayahPass = (id: string | undefined): RiwayahPass | undefined =>
  id !== undefined && Object.hasOwn(PASSES, id) ? PASSES[id] : undefined;
