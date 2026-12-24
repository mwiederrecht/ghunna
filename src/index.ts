/**
 * ghunna: the tajweed library: derivation engine for classical tajweed.
 *
 * Ask for a verse, get its rules: every annotation carries the rule that
 * fired, the trigger characters, a human-readable derivation, and a citation
 * into Tuḥfat al-Aṭfāl, al-Muqaddimah al-Jazariyyah or al-Shāṭibiyyah.
 */
export { annotateVerse, getVerseText } from "./verse.js";
export type { AnnotateVerseOptions, VerseAnnotationResult } from "./verse.js";
export { annotate, annotateTokens, annotationsAt, DerivationError } from "./engine.js";
export type { AnnotateOptions } from "./engine.js";
export { tokenize, TokenizeError, isMaddLetter, isLinLetter, isSakin } from "./tokenizer.js";
export type { Letter, Word, TokenizedVerse, Vowel, Tanwin } from "./tokenizer.js";
export type { Annotation, RuleId, RuleName, SourceRef, TransmittedReading } from "./annotation.js";
export { RULE_META, RECITATION_RULE_META } from "./rules/meta.js";
export type { RuleMeta } from "./rules/meta.js";
export { HAFS_SHATIBIYYAH, HAFS_SAKT_SITES, WARSH_AZRAQ, QALUN, SHUBAH, BAZZI, QUNBUL, DURI_ABU_AMR, SUSI } from "./riwayah.js";
export type { RiwayahParams, SaktSite } from "./riwayah.js";
export { getWaqfMarks } from "./waqf.js";
export type { WaqfMark, WaqfMarkKind } from "./waqf.js";
export { describeLetter, LETTER_PROFILES } from "./letters.js";
export type { LetterProfile, SifaInfo, MakhrajInfo } from "./letters.js";
export { loadRiwayahCorpus } from "./riwayat/common/kfgqpc-corpus.js";
export type { RiwayahCorpus } from "./riwayat/common/kfgqpc-corpus.js";
