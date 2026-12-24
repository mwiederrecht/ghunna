import type { Annotation } from "../../annotation.js";
import { HAMZA_FAMILY, SMALL_YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isLinLetter, type TokenizedVerse } from "../../tokenizer.js";
import { openingWords } from "./fawatih.js";
import { originalStopLetter, originalStopVowel } from "./stop-vowel.js";

/** Non-hamzah līn before a consonant made sākin at a stop. */
export function stopLinMadd(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[] = []): Annotation[] {
  const selected = opts.riwayah?.maddLinStop ?? 6, chars = [...verse.text], out: Annotation[] = [];
  const opening = new Set(openingWords(verse, opts).map((w) => w.index));
  for (const word of verse.words) {
    if (opening.has(word.index)) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    const added = word.letters.at(-1);
    const dropped = added?.base === SMALL_YEH && existing.some(a => a.rule === "ya-zaidah" &&
      a.range[0] === added.start && a.wajh?.selected === "hadhf");
    if (opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah, dropped)) continue;
    const last = originalStopLetter(word, dropped), index = last ? word.letters.indexOf(last) - 1 : -1;
    const lin = word.letters[index];
    if (!last || !lin || existing.some(a => a.rule === "ibdal-hamzah" && a.range[0] === lin.start && a.range[1] === lin.end) || index < 1 || !isLinLetter(word.letters, index) || HAMZA_FAMILY.has(last.base) ||
        last.shadda || (!last.vowel && !last.tanwin) || last.tanwin === "fath") continue;
    const meta = RULE_META["madd-lin"], option = selected === "qasr" ? "qasr (unextended)" : `${selected} ḥarakāt`;
    out.push({ rule: "madd-lin", name: meta.name, range: [lin.start, last.end],
      trigger: { letters: chars.slice(lin.start, lin.end).join(""), description: meta.name.english },
      derivation: selected === "qasr" ? "before this non-hamzah stop, the līn letter is read without additional extension" :
        "before this non-hamzah stop, the līn letter has the selected transmitted extension",
      citation: { text: "shatibiyyah", lines: [179, 180, 181] }, otherCitations: [{ text: "tuhfah", lines: [41, 45] }],
      waqfDependent: true, confidence: "certain", ...(selected === "qasr" ? {} : { counts: selected }),
      wajh: { selected: option, options: ["qasr (unextended)", "4 ḥarakāt", "6 ḥarakāt"] },
      ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
