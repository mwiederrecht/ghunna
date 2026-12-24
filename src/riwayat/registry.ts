/**
 * Which pass annotates which KFGQPC recitation. A recitation is added here,
 * by its parameter-set id, and nowhere else in the shared engine. Importing
 * this module gives the engine all the passes.
 */
import { DerivationError, registerRiwayahPass, type RiwayahPass } from "../engine.js";
import { annotateDuri, annotateSusi } from "./abu-amr/engine.js";
import type { SharedAnnotateOptions } from "./common/core.js";
import type { TextSlip } from "./common/text-slips.js";
import { annotateBazziPartial, annotateQunbulPartial } from "./ibn-kathir/engine.js";
import { TEXT_SLIPS } from "./ibn-kathir/text-slips.js";
import { annotateQalunPartial } from "./qalun/engine.js";
import { annotateShubah } from "./shubah/engine.js";
import { annotateWarshPartial } from "./warsh/engine.js";

/** Words that the edition of a recitation writes against its reading. */
const SLIPS: Readonly<Record<string, readonly TextSlip[]>> = {
  "bazzi-shatibiyyah": TEXT_SLIPS.bazzi, "qunbul-shatibiyyah": TEXT_SLIPS.qunbul,
};
export const textSlips = (id: string): readonly TextSlip[] | undefined => Object.hasOwn(SLIPS, id) ? SLIPS[id] : undefined;

const SHARED: Readonly<Record<string, RiwayahPass>> = {
  "qalun-abu-nashit-shatibiyyah": annotateQalunPartial,
  "shubah-shatibiyyah": annotateShubah,
  "bazzi-shatibiyyah": annotateBazziPartial,
  "qunbul-shatibiyyah": annotateQunbulPartial,
  "duri-abu-amr-shatibiyyah": annotateDuri,
  "susi-abu-amr-shatibiyyah": annotateSusi,
};
export const usesSharedCore = (id: string) => Object.hasOwn(SHARED, id);

// These passes know a word by its place in the Qurʾan. Without it they would
// find nothing, which must not look like a verse without rules.
for (const [id, pass] of Object.entries(SHARED)) registerRiwayahPass(id, (verse, opts) => {
  if (!opts.alignedSourceWords && !(opts as SharedAnnotateOptions).alignedSourceGroups)
    throw new DerivationError(`${opts.riwayah?.name.english ?? id} is read by place: use annotateVerse(surah, ayah, { riwayah, corpus })`);
  return pass(verse, opts);
});
registerRiwayahPass("warsh-azraq-shatibiyyah", annotateWarshPartial);
