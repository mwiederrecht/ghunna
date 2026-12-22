import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF, HEH, LAM, SMALL_WAW, SMALL_YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse, Vowel } from "../../tokenizer.js";

/** Shared lām of the divine name; the current start needs a known governor. */
export function jalalahLam(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const letters = word.letters;
    const skeleton = letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map((l) => String.fromCodePoint(l.base)).join("");
    if (!/^(?:و|ف|ب|ك|ل)?(?:الله|لله)م?$/u.test(skeleton)) continue;
    const index = letters.findIndex((l, i) => l.base === LAM && l.shadda && letters[i + 1]?.base === HEH);
    if (index < 0) continue;
    const lam = letters[index]!, heh = letters[index + 1]!;
    let before = index - 1;
    if (letters[before]?.base === LAM && !letters[before]!.vowel && !letters[before]!.shadda) before--;
    if (letters[before]?.base === ALEF) before--; // connecting alif's starting vowel is not the governing vowel
    let vowel: Vowel | null = null;
    for (let i = before; i >= 0; i--) {
      const l = letters[i]!;
      if (l.vowel) { vowel = l.vowel; break; }
      if (l.tanwin) { vowel = l.tanwin === "kasr" ? "kasra" : l.tanwin === "damm" ? "damma" : "fatha"; break; }
    }
    const fresh = (word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1;
    if (!vowel && fresh) vowel = "fatha";
    if (!vowel && word.index > 0 && !fresh) {
      const previous = verse.words[word.index - 1]!;
      for (let i = previous.letters.length - 1; i >= 0; i--) {
        const l = previous.letters[i]!;
        if (l.vowel) { vowel = l.vowel; break; }
        if (l.tanwin) { vowel = l.tanwin === "kasr" ? "kasra" : l.tanwin === "damm" ? "damma" : "fatha"; break; }
      }
    }
    if (!vowel) continue;
    const rule = vowel === "kasra" ? "lam-jalalah-tarqiq" : "lam-jalalah-tafkhim";
    const meta = RULE_META[rule];
    out.push({ rule, name: meta.name, range: [lam.start, heh.end],
      trigger: { letters: chars.slice(lam.start, heh.end).join(""), description: meta.name.english },
      derivation: vowel === "kasra" ? "the lām of the divine name is light after kasrah" : "the lām of the divine name is heavy after fatḥ or ḍamm, or when begun afresh",
      citation: { text: "shatibiyyah", lines: [363, 364] }, otherCitations: [{ text: "jazariyyah", lines: [43, 44] }],
      waqfDependent: true, confidence: "certain" });
  }
  return out;
}
