import type { Annotation } from "../../annotation.js";
import { HEH, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, type TokenizedVerse } from "../../tokenizer.js";
import { originalStopVowel } from "./stop-vowel.js";

/** Stop-induced sukūn after a written madd letter. */
export function aridMadd(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  const count = opts.riwayah?.maddArid ?? 6;
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    if (opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah)) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    const writtenLast = word.letters.at(-1), before = word.letters.at(-2);
    const deletedYa = writtenLast?.base === SMALL_YEH && existing.some((a) => a.rule === "ya-zaidah" && a.range[0] === writtenLast.start && a.wajh?.selected === "hadhf");
    const suffix = deletedYa || (writtenLast && [SMALL_WAW, SMALL_YEH].includes(writtenLast.base) && before?.base === HEH);
    const lastIndex = word.letters.length - (suffix ? 2 : 1);
    const last = word.letters[lastIndex], madd = word.letters[lastIndex - 1];
    const index = lastIndex - 1;
    const inclinedAlif = madd && existing.some((a) => (a.rule === "taqlil" || a.rule === "fath-ra") && a.range[0] <= madd.start && a.range[1] >= last!.end);
    const beforeMadd = word.letters[index - 1];
    const lexicalSmall = madd && (madd.base === SMALL_WAW && beforeMadd?.base === WAW && beforeMadd.vowel === "damma" ||
      madd.base === SMALL_YEH && beforeMadd?.base === YEH && beforeMadd.vowel === "kasra");
    if (!last || !madd || ([SMALL_WAW, SMALL_YEH].includes(madd.base) && !lexicalSmall) || (!isMaddLetter(word.letters, index) && !inclinedAlif) ||
        (!last.vowel && !last.tanwin) || (last.tanwin === "fath" && last.base !== TEH_MARBUTA) ||
        existing.some((a) => (a.rule === "madd-arid-lissukun" || a.rule === "madd-muttasil" ||
          a.rule.startsWith("madd-lazim-") || a.rule === "hamzatayn-kalima") && a.range[0] <= madd.start && madd.start < a.range[1])) continue;
    const meta = RULE_META["madd-arid-lissukun"];
    out.push({ rule: "madd-arid-lissukun", name: meta.name, range: [madd.start, last.end],
      trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
      derivation: "the final vocalized consonant becomes sākin at a stop after a madd letter; two, four and six counts are transmitted",
      citation: { text: "shatibiyyah", lines: [176] }, waqfDependent: true, confidence: "certain", counts: count,
      wajh: { selected: `${count} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] },
      ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
  return out;
}
