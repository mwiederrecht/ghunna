import type { Annotation } from "../../annotation.js";
import { ALEF, BEH, FEH, KAF, LAM, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";

/** The four al-lāʾī occurrences: softened hamzah in continuation and
 * replacement or rawm at a stop (al-Wāfī on 965–966). */
export function allai(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const wasl = opts.riwayah?.allaiWasl ?? 6, stop = opts.riwayah?.allaiStop ?? "ibdal-6";
  if (wasl !== 2 && wasl !== 6) throw new RangeError("allaiWasl must be 2 or 6");
  if (!["ibdal-6", "rawm-tashil-2", "rawm-tashil-6"].includes(stop)) throw new RangeError("invalid allaiStop");
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const l = word.letters, i = l.findIndex((x, j) => x.base === ALEF && l[j + 1]?.base === LAM && l[j + 2]?.base === YEH && j + 3 === l.length);
    if (i < 0 || !l.slice(0, i).every((x) => [WAW, FEH, BEH, KAF, LAM].includes(x.base))) continue;
    const lam = l[i + 1]!, ya = l[i + 2]!;
    if (lam.vowel || lam.shadda || ya.vowel || ya.shadda) continue;
    const final = word.index === verse.words.length - 1;
    const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
    const both = final && opts.mode === "both" && opts.stopAt !== word.index;
    const emit = (selected: string, context?: "wasl" | "waqf") => {
      const stopReading = context === "waqf" || stopped;
      const replacement = selected === "ibdal-6";
      const count = selected.endsWith("-2") ? 2 : 6;
      const name = { arabic: "همز اللائي", transliteration: "hamz al-lāʾī", english: "hamzah of al-lāʾī" };
      const options = stopReading ? ["ibdal-6", "rawm-tashil-6", "rawm-tashil-2"] : ["tashil-6", "tashil-2"];
      const shared = { citation: { text: "shatibiyyah" as const, lines: [208, 965, 966] }, waqfDependent: true,
        confidence: "certain" as const, counts: count, wajh: { selected, options }, ...(context ? { appliesIn: context } : {}) };
      out.push({ rule: replacement ? "ibdal-hamzah" : "tashil-hamzah", name, range: [lam.start, ya.end],
        trigger: { letters: chars.slice(lam.start, ya.end).join(""), description: name.english },
        derivation: replacement ? "at the stop the hamzah is replaced by a sākin yāʾ" :
          `the hamzah is softened between hamzah and yāʾ${stopReading ? " with rawm" : " in continuation"}`,
        ...shared });
      const madd = RULE_META["madd-muttasil"];
      out.push({ rule: "madd-muttasil", name: madd.name, range: [lam.start, ya.end],
        trigger: { letters: chars.slice(lam.start, ya.end).join(""), description: madd.name.english },
        derivation: replacement ? "six counts before the substituted sākin yāʾ" : "before the changed hamzah, both the short and long readings are transmitted",
        ...shared });
    };
    if (both) { emit(`tashil-${wasl}`, "wasl"); emit(stop, "waqf"); }
    else emit(stopped ? stop : `tashil-${wasl}`);
  }
  return out;
}
