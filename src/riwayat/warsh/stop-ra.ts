import type { Annotation } from "../../annotation.js";
import { ISTILA_LETTERS, REH, SMALL_YEH, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { Letter, TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Rāʾ before an additional yāʾ omitted at waqf. Al-Nashr, rāʾ section 7
 * (vol. 2 pp. 109–110), records both weights when the deleted yāʾ is the
 * remaining reason to retain the connected light rāʾ; it prefers light in yasr. */
export function stoppedAddedYaRa(verse: TokenizedVerse, opts: AnnotateOptions, annotations: Annotation[]): void {
  const chars = [...verse.text];
  const sakin = (letter: Letter) => !!letter.sukun || (!letter.vowel && !letter.tanwin && !letter.shadda);
  const preferred = opts.riwayah?.raZaidahStop;
  if (preferred !== undefined && preferred !== "tafkhim" && preferred !== "tarqiq") throw new RangeError("raZaidahStop must be tafkhim or tarqiq");
  for (const word of verse.words) {
    const ya = word.letters.at(-1), ra = word.letters.at(-2), before = word.letters.at(-3), earlier = word.letters.at(-4);
    if (ya?.base !== SMALL_YEH || ra?.base !== REH || !before ||
        !annotations.some(a => a.rule === "ya-zaidah" && a.range[0] === ya.start && a.wajh?.selected === "hadhf")) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (!stopped && !both) continue;
    // A preceding original kasrah or sākin yāʾ independently keeps rāʾ
    // light; the optional weight concerns words such as nudhur and yasr.
    const intrinsicallyLight = before.vowel === "kasra" || (before.base === YEH && sakin(before)) ||
      (sakin(before) && !ISTILA_LETTERS.has(before.base) && earlier?.vowel === "kasra");
    if (intrinsicallyLight) continue;
    for (let i = annotations.length - 1; i >= 0; i--) {
      const a = annotations[i]!;
      if ((a.rule !== "ra-tarqiq" && a.rule !== "ra-tafkhim") || a.range[0] !== ra.start || a.range[1] !== ra.end) continue;
      if (both) annotations[i] = { ...a, appliesIn: "wasl", waqfDependent: true };
      else annotations.splice(i, 1);
    }
    const rawm = opts.riwayah?.stopVowel === "rawm";
    if (rawm && preferred === "tafkhim") throw new RangeError("raZaidahStop tafkhim is unavailable with rawm");
    const selected = rawm ? "tarqiq" : preferred ?? (tanwinSkeleton(word) === "يسر" ? "tarqiq" : "tafkhim");
    const rule = selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", meta = RULE_META[rule];
    annotations.push({ rule, name: meta.name, range: [ra.start, ra.end],
      trigger: { letters: chars.slice(ra.start, ra.end).join(""), description: meta.name.english },
      derivation: rawm ? "rawm retains the connected kasrah and its light rāʾ" :
        "with the additional yāʾ omitted, both rāʾ weights are transmitted; al-Nashr, volume 2, pages 109–110, prefers light for yasr and generally favours the heavy stop",
      citation: { text: "shatibiyyah", lines: [355, 356, 357, 358] }, waqfDependent: true, confidence: "certain",
      wajh: { selected, options: rawm ? ["tarqiq"] : ["tarqiq", "tafkhim"] },
      ...(both ? { appliesIn: "waqf" as const } : {}) });
  }
}
