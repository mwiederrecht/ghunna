/** The sounds of a vocalised word as a plain transcription.
 *
 * The tables of this package are written in Arabic and compared by sound, so
 * that a different seat of the hamza, a small alif or another sign for tanwin
 * never counts as a different reading. One consonant is one character, a
 * doubled consonant is written twice, a long vowel carries a macron.
 *
 *   ē ǣ  the inclined alif: full imalah and taqlil (e, æ on a short fatha)
 *   ə    a vowel that is shortened (ikhtilas)
 *   °    a softened hamza (between the hamza and the letter of its vowel)
 *
 * Accepts ordinary vocalised spelling as well as the encoding of the King
 * Fahd Complex. The connecting alif has no sound of its own here. */
const CONSONANTS: Record<string, string> = {
  ء: "ʾ", أ: "ʾ", إ: "ʾ", ؤ: "ʾ", ئ: "ʾ", ب: "b", ت: "t", ة: "t", ث: "ṯ", ج: "j", ح: "ḥ", خ: "ḫ", د: "d", ذ: "ḏ",
  ر: "r", ز: "z", س: "s", ش: "š", ص: "ṣ", ض: "ḍ", ط: "ṭ", ظ: "ẓ", ع: "ʿ", غ: "ġ", ف: "f", ق: "q", ك: "k", ل: "l",
  م: "m", ن: "n", ه: "h", و: "w", ي: "y", ى: "y",
};
const LONG: Record<string, string> = { a: "ā", e: "ē", æ: "ǣ", i: "ī", u: "ū" };
const FATHA = "\u064e", DAMMA = "\u064f", KASRA = "\u0650", MADDA = "\u0653", SHADDA = "\u0651", SILENT = "\u0652";
const HAMZA_ABOVE = "\u0654", HAMZA_BELOW = "\u0655", SMALL_ALIF = "\u0670", SUKUN = "\u06e1";
const SILENT_IN_CONNECTION = "\u06e0", SMALL_WAW = "\u06e5", SMALL_YA = "\u06e6", HIGH_YA = "\u06e7", HIGH_NUN = "\u06e8", HIGH_SIN = "\u06dc";
const LOW_CIRCLE = "\u06ea", DOT = "\u06ec", RING = "\u06df", LOW_MIM = "\u06ed", HIGH_MIM = "\u06e2";

export interface SoundOptions {
  /** In the Hafs text the low mim marks a tanwin that turns to mim. In the
   * texts of Abu Amr the same sign marks taqlil. */
  lowMim?: "taqlil" | "tanwin";
}

export function sounds(text: string, { lowMim = "taqlil" }: SoundOptions = {}): string {
  const letters = [...text.replace(/ءَآ|آ/gu, "ءَا").replace(/ضظ/gu, "ظ").replace(/\u200d/gu, "ـ").matchAll(/([ء-غـف-يٱ])([^ء-غـف-يٱ]*)/gu)]
    .map(m => ({ base: m[1]!, marks: m[2]! }));
  const opening = !/[\u064b-\u0650\u0652\u0656\u0657\u065e\u06e1]/u.test(text); // the letters that open a surah
  let out = "";
  const lengthen = () => { out = out.replace(/[aeæiu]$/u, v => LONG[v]!); };
  letters.forEach(({ base, marks }, i) => {
    const has = (mark: string) => marks.includes(mark);
    const vowel = has(FATHA) ? "a" : has(DAMMA) ? "u" : has(KASRA) ? "i" : "";
    const sign = /[\u06ea\u06ec\u06df]/u.exec(marks);
    let b = base;
    if (b === "ٱ") return;
    if (b === "ـ") {
      if (has(HIGH_YA)) b = "ي";
      else if (has(HIGH_NUN)) b = "ن";
      else if (has(HAMZA_ABOVE) || has(HAMZA_BELOW)) b = "ء";
      else { out += vowel; if (has(SMALL_ALIF)) lengthen(); return; }
    } else if ((has(HAMZA_ABOVE) || has(HAMZA_BELOW)) && /[اويى]/u.test(b)) b = "ء";
    if (has(SILENT) || has(SILENT_IN_CONNECTION)) return;
    const tanwin = /[\u064b\u0657]/u.test(marks) ? "an" : /[\u064c\u065e]/u.test(marks) ? "un"
      : /[\u064d\u0656]/u.test(marks) ? "in" : vowel && (has(HIGH_MIM) || lowMim === "tanwin" && has(LOW_MIM)) ? vowel + "n" : "";
    const bare = !vowel && !tanwin && !has(SUKUN) && !has(SHADDA) && !has(HIGH_MIM) && !sign && !has(LOW_MIM);

    if (b === "ا") {
      if (i === 0 && has(SMALL_WAW)) { out += "w" + vowel; return; } // uqqitat, with a waw for the hamza
      if (sign && !(vowel && marks.search(/[َُِ]/u) < sign.index)) { // a changed hamza: its sign comes first
        out += "°" + (sign[0] === LOW_CIRCLE ? "i" : sign[0] === RING ? "u" : has(SMALL_ALIF) ? "ā" : "a");
        return;
      }
      if (!vowel && !/[iu]$/u.test(out)) lengthen(); // otherwise the connecting alif, whose vowel shows the junction
      return;
    }
    const seat = b === "ى" || b === "ي" || b === "و";
    if (b === "ى" && !vowel && sign?.[0] === LOW_CIRCLE && !has(SMALL_ALIF)) { out += "°i"; return; }
    if (b === "و" && !vowel && sign?.[0] === DOT) { out += "°u"; return; }
    if (seat && bare && (/[aeæ]$/u.test(out) ? b === "ى" || has(SMALL_ALIF) || i === letters.length - 1 && !marks.replace(/[\u06d6-\u06dc]/gu, "") : b === "و" ? /u$/u.test(out) : /i$/u.test(out) && !has(SMALL_ALIF))) { lengthen(); return; }
    if (seat && bare && /(?:[āēǣīū]|[aiu]n)$/u.test(out)) return;
    if (b === "ص" && has(HIGH_SIN)) b = "س";

    const c = CONSONANTS[b]!;
    if (c === "ʾ" && sign?.[0] === RING) { out += has(SMALL_ALIF) ? "ʾā°i" : "ʾa°u"; return; }
    out += has(SHADDA) && i > 0 ? c + c : c;
    if (c === "ʾ" && bare && has(MADDA)) out += "a", lengthen();
    const next = letters[i + 1];
    const alifFollows = has(SMALL_ALIF) || !!next && (next.base === "ا" && !/[َُِ]/u.test(next.marks) || /[يىو]/u.test(next.base) && (next.marks.includes(SMALL_ALIF) || i + 2 === letters.length && !next.marks));
    const quality = opening && (sign || has(LOW_MIM)) ? sign ? "e" : "æ" : sign?.[0] === LOW_CIRCLE && (vowel === "a" || !vowel && alifFollows) ? "e"
      : sign && !vowel ? "ə" : has(LOW_MIM) && lowMim === "taqlil" ? "æ" : vowel;
    if (has(SMALL_YA) && has(KASRA) && has(FATHA)) { out += "iya"; return; } // ataniya, its ya added in small
    out += tanwin || quality;
    if (has(SMALL_ALIF)) { if (/[aeæ]$/u.test(out)) lengthen(); else out += "ā"; }
    if (has(SMALL_YA) && has(SUKUN)) out += "y";
    else if (has(SMALL_WAW) || has(SMALL_YA)) lengthen();
    if ((has(HAMZA_ABOVE)) && c !== "ʾ") out += "ʾ";
  });
  return out;
}

/** The same sounds with every alif straight. */
export const straight = (s: string): string => s.replace(/[ēǣ]/gu, "ā").replace(/[eæ]/gu, "a");
