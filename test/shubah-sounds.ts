import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZAT_WASL, HAMZA_FAMILY, SAD, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../src/chars.js";
import { tokenize, type Letter } from "../src/tokenizer.js";

/** A vocalised word as plain sounds, to compare spellings of one reading.
 * One consonant is one sign and is written twice when doubled; ā ī ū are
 * long, ē is the inclined alif and e the vowel that inclines with it; ° after a
 * consonant is a gesture of the lips or a softened hamzah, after a vowel
 * that the vowel is shortened. `_` is the
 * connecting hamzah. The doubling of a first letter belongs to the junction
 * with the word before it and is left out here. */
const NAMES: Record<string, string> = {
  ب: "b", ت: "t", ة: "t", ث: "ṯ", ج: "j", ح: "ḥ", خ: "ḫ", د: "d", ذ: "ḏ", ر: "r", ز: "z", س: "s", ش: "š", ص: "ṣ", ض: "ḍ", ط: "ṭ",
  ظ: "ẓ", ع: "ʿ", غ: "ġ", ف: "f", ق: "q", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", و: "w", ي: "y", ى: "y",
};
const SHORT = { fatha: "a", kasra: "i", damma: "u" } as const, NUN = { fath: "an", kasr: "in", damm: "un" } as const;
const LONG: Record<string, string> = { a: "ā", e: "ē", i: "ī", u: "ū" };
export const INCLINED = 0x065c, LIPS = 0x06ec, SMALL_SIN = 0x06dc, IQLAB = [0x06e2, 0x06ed];
/** An alif that is written and read only at a stop. */
const DROPPED = 0x06e0;

export function soundsOf(letters: readonly Letter[]): string {
  let out = "";
  const lengthen = () => { out = out.slice(0, -1) + (LONG[out.at(-1)!] ?? out.at(-1)!); };
  letters.forEach((l, i) => {
    const plain = !l.vowel && !l.tanwin && !l.shadda, last = out.at(-1) ?? "", next = letters[i + 1];
    const long = (vowel: string) => plain && last === vowel && !l.sukun;
    if (l.base === HAMZAT_WASL) { out += "_"; return; }
    if (l.base === ALEF || l.base === DAGGER_ALIF) { if (plain && !l.sukun && !l.hints.includes(DROPPED) && "ae".includes(last || "-")) lengthen(); else if (l.vowel) out += "_" + SHORT[l.vowel]; return; }
    if (l.base === SMALL_WAW || l.base === SMALL_YEH) { if (plain) lengthen(); else out += (l.base === SMALL_YEH ? "y" : "w") + (l.vowel ? SHORT[l.vowel] : ""); return; }
    if ([WAW, YEH, ALEF_MAKSURA].includes(l.base) && plain && !l.sukun) {
      if (next?.base === DAGGER_ALIF && "ae".includes(last || "-")) return; // the seat of a small alif
      if (l.base === ALEF_MAKSURA && "ae".includes(last || "-")) { lengthen(); return; }
      if (/[ān]/u.test(last) && l.base === ALEF_MAKSURA) return; // after tanwīn
    }
    if (l.base === WAW && long("u") || (l.base === YEH || l.base === ALEF_MAKSURA) && long("i")) { lengthen(); return; }
    const c = HAMZA_FAMILY.has(l.base) ? "ʾ" : l.base === SAD && l.hints.includes(SMALL_SIN) ? "s" : NAMES[String.fromCodePoint(l.base)]!;
    out += i > 0 && l.shadda ? c + c : c;
    const nun = l.vowel && l.hints.some((h) => IQLAB.includes(h)) ? "n" : "";
    out += l.tanwin ? NUN[l.tanwin] : l.vowel ? SHORT[l.vowel] + nun + (l.hints.includes(LIPS) ? "°" : "") : l.hints.includes(INCLINED) ? "e" : l.hints.includes(LIPS) ? "°" : "";
  });
  return out;
}
export const sounds = (arabic: string): string => tokenize(arabic, { profile: "kfgqpc" }).words.map((w) => soundsOf(w.letters)).join(" ");
