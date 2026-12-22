import type { Annotation } from "../../annotation.js";
import { ALEF, DAGGER_ALIF, HEH, LAM, SMALL_WAW, SMALL_YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { tokenize, type TokenizedVerse, type Vowel } from "../../tokenizer.js";

/** Shared lām of the divine name; the current start needs a known governor. */
export function jalalahLam(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const letters = word.letters;
    const skeleton = letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map((l) => String.fromCodePoint(l.base)).join("");
    if (!/^(?:و|ف)?(?:ا|أ)?(?:ب|ك|ل|ت)?(?:ءا)?(?:الله|لله)م?$/u.test(skeleton)) continue;
    const index = letters.findIndex((l, i) => l.base === LAM && (l.shadda || /(?:^|[وف])لله$/u.test(skeleton)) && letters[i + 1]?.base === HEH);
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
    if (!vowel && !fresh && (word.index > 0 || opts.precedingText)) {
      const previous = word.index > 0 ? verse.words[word.index - 1]! : tokenize(opts.precedingText!, { profile: "kfgqpc" }).words.at(-1)!;
      for (let i = previous.letters.length - 1; i >= 0; i--) {
        const l = previous.letters[i]!;
        if (l.vowel) { vowel = l.vowel; break; }
        if (l.tanwin) { vowel = "kasra"; break; }
      }
    }
    if (!vowel) continue;
    // In this KFGQPC spelling the long alif of Allāh is not written as a
    // separate token.  At a stop the final hāʾ makes its length ʿāriḍ.
    if (letters[index + 1] === letters.at(-1)) {
      const final = word.index === verse.words.length - 1;
      const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
      const both = final && opts.mode === "both" && opts.stopAt !== word.index;
      const rawm = opts.riwayah?.stopVowel === "rawm";
      if (!stopped || rawm) {
        const meta = RULE_META["madd-tabii"];
        out.push({ rule: "madd-tabii", name: meta.name, range: [lam.start, lam.end],
          trigger: { letters: chars.slice(lam.start, lam.end).join(""), description: "unwritten alif of Allāh" },
          derivation: "the divine name contains a long alif after its final lām",
          citation: { text: "shatibiyyah", lines: [168, 363, 364] }, waqfDependent: true, confidence: "certain", counts: 2,
          ...(both && !rawm ? { appliesIn: "wasl" as const } : {}) });
      }
      if ((stopped || both) && !rawm) {
        const count = opts.riwayah?.maddArid ?? 6, meta = RULE_META["madd-arid-lissukun"];
        out.push({ rule: "madd-arid-lissukun", name: meta.name, range: [lam.start, heh.end],
          trigger: { letters: chars.slice(lam.start, lam.end).join(""), description: "unwritten alif of Allāh" },
          derivation: "at a stop the final hāʾ after the divine name's alif becomes sākin",
          citation: { text: "shatibiyyah", lines: [176, 363, 364] }, waqfDependent: true, confidence: "certain", counts: count,
          wajh: { selected: `${count} ḥarakāt`, options: ["2 ḥarakāt", "4 ḥarakāt", "6 ḥarakāt"] },
          ...(both ? { appliesIn: "waqf" as const } : {}) });
      }
    }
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
