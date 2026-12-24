import type { Annotation } from "../../annotation.js";
import { ALEF, LAM, MEEM, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** When starting directly on the moving article lām, the following ī in
 * al-īmān has no pronounced preceding hamzah and takes qaṣr (line 233). */
export function restrictDirectLamBadal(verse: TokenizedVerse, opts: AnnotateOptions, annotations: Annotation[]): void {
  if (opts.riwayah?.startOnNaqlArticle !== "lam") return;
  for (const word of verse.words) {
    const fresh = word.index === 0 && !!opts.startFresh || opts.stopAt === word.index - 1;
    const [alif, lam, carrier, ya, meem] = word.letters;
    if (!fresh || alif?.base !== ALEF || lam?.base !== LAM || lam.vowel !== "kasra" ||
        carrier?.base !== ALEF || ya?.base !== YEH || meem?.base !== MEEM) continue;
    for (let i = 0; i < annotations.length; i++) {
      const a = annotations[i]!;
      if (a.rule !== "madd-badal" || a.range[0] !== ya.start || a.range[1] !== ya.end) continue;
      const { tahrirat: _tahrirat, ...rest } = a;
      annotations[i] = { ...rest, counts: 2, wajh: { selected: "2 ḥarakāt", options: ["2 ḥarakāt"] },
        derivation: "starting on the moving article lām leaves this long yāʾ without a preceding pronounced hamzah, so it has two counts",
        citation: { text: "shatibiyyah", lines: [171, 172, 226, 233] }, waqfDependent: true };
    }
  }
}
