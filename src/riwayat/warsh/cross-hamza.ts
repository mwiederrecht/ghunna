import type { Annotation } from "../../annotation.js";
import { ALEF, HAMZA_FAMILY, LAM, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { isSakin, tokenize, type TokenizedVerse, type Word } from "../../tokenizer.js";
import { RULE_META } from "../../rules/meta.js";
import { waslFormKey } from "../common/wasl-key.js";
import { CROSS_HAMZA_FORMS } from "./cross-hamza-lexicon.js";
import { CROSS_HAMZA_SKELETONS } from "./cross-hamza-skeleton-lexicon.js";
import { CROSS_HAMZA_CONTEXTS } from "./cross-hamza-context-lexicon.js";
import { CROSS_HAMZA_TRIGRAMS } from "./cross-hamza-trigram-lexicon.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Two adjacent qaṭʿ hamzahs in different words, where an independent
 * vocalized word-form list establishes the second hamzah's original vowel. */
export function crossHamza(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const selectedSame = opts.riwayah?.doubleHamzaWords;
  const haulaiChoice = opts.riwayah?.haulaiIn;
  const bighaiChoice = opts.riwayah?.bighaiIn;
  const movingLength = opts.riwayah?.sameHamzaMovingSakin ?? 6;
  const selectedDammKasr = opts.riwayah?.differentHamzaDammKasr ?? "tashil";
  if (selectedSame !== undefined && selectedSame !== "ibdal" && selectedSame !== "tashil") throw new RangeError("doubleHamzaWords must be ibdal or tashil");
  if (haulaiChoice !== undefined && !["ibdal", "tashil", "ibdal-ya"].includes(haulaiChoice)) throw new RangeError("haulaiIn must be ibdal, tashil or ibdal-ya");
  if (bighaiChoice !== undefined && !["ibdal-2", "ibdal-6", "tashil", "ibdal-ya"].includes(bighaiChoice)) throw new RangeError("bighaiIn must be tashil, ibdal-ya, ibdal-2 or ibdal-6");
  if (movingLength !== 2 && movingLength !== 6) throw new RangeError("sameHamzaMovingSakin must be 2 or 6");
  if (selectedDammKasr !== "ibdal" && selectedDammKasr !== "tashil") throw new RangeError("differentHamzaDammKasr must be ibdal or tashil");
  const chars = [...verse.text], out: Annotation[] = [];
  const pairs: Array<{ word: Word; next: Word; afterNext?: Word; external: boolean }> = [];
  if (opts.precedingText && !opts.startFresh && verse.words[0]) {
    const previous = tokenize(opts.precedingText, { profile: "kfgqpc" }).words.at(-1);
    if (previous) pairs.push({ word: previous, next: verse.words[0], ...(verse.words[1] ? { afterNext: verse.words[1] } : {}), external: true });
  }
  for (let i = 0; i + 1 < verse.words.length; i++) {
    if (opts.stopAt !== i) pairs.push({ word: verse.words[i]!, next: verse.words[i + 1]!, ...(verse.words[i + 2] ? { afterNext: verse.words[i + 2] } : {}), external: false });
  }
  for (const { word, next, afterNext, external } of pairs) {
    const last = word.letters.at(-1), prior = word.letters.at(-2);
    const first = last?.base === ALEF && isSakin(last) && prior && HAMZA_FAMILY.has(prior.base) ? prior : last;
    const second = next.letters[0], after = next.letters[1];
    if (!first || !second || !after || !HAMZA_FAMILY.has(first.base) || !first.vowel || second.base !== ALEF) continue;
    const sourceContext = `${tanwinSkeleton(word)}|${tanwinSkeleton(next)}|${afterNext ? tanwinSkeleton(afterNext) : ""}`;
    const namedKasra = ["البغاا|ان|اردن", "النساا|ان|اتقيتن", "للنبيا|ان|اراد"].includes(sourceContext);
    // The exception particle illā has qaṭʿ with kasrah; its initial vowel
    // may be omitted in the connected Warsh spelling after another hamzah.
    const illa=tanwinSkeleton(next)==="الا"&&after.base===LAM&&after.shadda&&after.vowel==="fatha"&&next.letters[2]?.base===ALEF;
    const vowel = (namedKasra || illa ? "kasra" : undefined) ?? CROSS_HAMZA_FORMS.get(waslFormKey(next)) ?? (second.vowel && CROSS_HAMZA_SKELETONS.has(tanwinSkeleton(next)) ? second.vowel : undefined) ??
      (afterNext ? CROSS_HAMZA_CONTEXTS.get(`${tanwinSkeleton(next)}|${tanwinSkeleton(afterNext)}`) ??
        CROSS_HAMZA_TRIGRAMS.get(`${tanwinSkeleton(word)}|${tanwinSkeleton(next)}|${tanwinSkeleton(afterNext)}`) : undefined);
    if (!vowel || (second.vowel && second.vowel !== vowel)) continue;
    const same = first.vowel === vowel;
    const dammKasr = first.vowel === "damma" && vowel === "kasra";
    const haulaiIn = same && tanwinSkeleton(word) === "هالاا" && tanwinSkeleton(next) === "ان" &&
      afterNext && tanwinSkeleton(afterNext) === "كنتم";
    const third = afterNext && tanwinSkeleton(afterNext), preceding = tanwinSkeleton(word);
    const bighaiIn = same && preceding === "البغاا" && tanwinSkeleton(next) === "ان" && third === "اردن";
    const movingSakin = same && tanwinSkeleton(next) === "ان" &&
      (bighaiIn || preceding === "النساا" && third === "اتقيتن" || preceding === "للنبيا" && third === "اراد");
    let selected: string, options: string[], counts: number | undefined;
    if (same) {
      selected = (haulaiIn ? haulaiChoice : undefined) ?? selectedSame ?? (second.vowel ? "tashil" : "ibdal");
      options = haulaiIn ? ["ibdal", "tashil", "ibdal-ya"] : ["ibdal", "tashil"];
      // In awliyāʾu ulāʾika the original long wāw follows the hamzah;
      // al-Wāfī treats the resulting vowel as short, not as a new lāzim.
      const originalMadd = isSakin(after) && ((vowel === "damma" && after.base === WAW) || (vowel === "kasra" && after.base === YEH));
      if (selected === "ibdal") counts = !originalMadd && (after.shadda || isSakin(after)) ? 6 : 2;
      if (movingSakin) {
        if (bighaiIn && bighaiChoice) selected = bighaiChoice;
        else if (selected === "ibdal") selected = `ibdal-${movingLength}`;
        options = bighaiIn ? ["tashil", "ibdal-2", "ibdal-6", "ibdal-ya"] : ["tashil", "ibdal-2", "ibdal-6"];
        counts = selected === "ibdal-2" ? 2 : selected === "ibdal-6" ? 6 : undefined;
      }
    } else if (dammKasr) {
      selected = selectedDammKasr === "ibdal" ? "ibdal-waw" : "tashil";
      options = ["tashil", "ibdal-waw"];
    } else if (first.vowel === "fatha" && (vowel === "kasra" || vowel === "damma")) {
      selected = "tashil"; options = ["tashil"];
    } else if (vowel === "fatha" && (first.vowel === "damma" || first.vowel === "kasra")) {
      selected = first.vowel === "damma" ? "ibdal-waw" : "ibdal-ya"; options = [selected];
    } else continue;
    const name = { arabic: "الهمزتان من كلمتين", transliteration: "hamzatān min kalimatayn", english: "two hamzahs across words" };
    const start = external ? second.start : first.start;
    // The aligned source supplies the second qaṭʿ hamzah's original vowel.
    // A separate KFGQPC Ḥafṣ audit checks that evidence across the corpus;
    // source outcome-sign fields have already been removed by the caller.
    const sourceInitial=opts.alignedSourceWords?.[next.index]?.letters[0];
    const alignedVowel=!!sourceInitial&&HAMZA_FAMILY.has(sourceInitial.base)&&sourceInitial.vowel===vowel;
    const sourceChecked = alignedVowel || illa || haulaiIn || movingSakin || (first.vowel === "fatha" && vowel === "kasra" &&
      ((tanwinSkeleton(word) === "شهداا" && tanwinSkeleton(next) === "اذ") ||
       (/^(?:و|ف)?البغضاا$/u.test(tanwinSkeleton(word)) && tanwinSkeleton(next) === "الي") ||
       (tanwinSkeleton(word) === "اشياا" && tanwinSkeleton(next) === "ان")));
    out.push({ rule: "hamzatayn-kalimatayn", name, range: [start, second.end],
      trigger: { letters: chars.slice(start, second.end).join(""), description: name.english },
      derivation: `the independently identified second qaṭʿ hamzah has ${vowel} after ${first.vowel}${external ? " in the supplied preceding verse" : ""}; the selected connected reading is ${selected}${(haulaiIn || bighaiIn) && selected === "ibdal-ya" ? ", a moving yāʾ with kasrah" : ""}${movingSakin ? "; the following consonant's vowel is temporary" : ""}`,
      citation: { text: "shatibiyyah", lines: illa&&tanwinSkeleton(word)==="النبيا"?[206,207,212,458,459]:same ? [206, 207, 212] : [209, 210, 211, 212] },
      waqfDependent: true, confidence: sourceChecked ? "certain" : "flagged", ...(counts ? { counts } : {}), wajh: { selected, options } });
    if (same && (selected === "ibdal" || selected === "ibdal-2") && counts === 2) {
      const meta = RULE_META["madd-tabii"];
      out.push({ rule: "madd-tabii", name: meta.name, range: [second.start, second.end],
        trigger: { letters: chars.slice(second.start, second.end).join(""), description: meta.name.english },
        derivation: movingSakin ? "the replacement is two counts when the following consonant's temporary vowel is considered" :
          "the second hamzah is replaced by a two-count madd letter before a moving sound",
        citation: { text: "shatibiyyah", lines: [168, 206, 207] }, waqfDependent: true,
        confidence: sourceChecked ? "certain" : "flagged", counts: 2, wajh: { selected, options } });
    }
    if (same && (selected === "ibdal" || selected === "ibdal-6") && counts === 6) {
      const rule = after.shadda ? "madd-lazim-kalimi-muthaqqal" : "madd-lazim-kalimi-mukhaffaf";
      const meta = RULE_META[rule];
      out.push({ rule, name: meta.name, range: [second.start, after.end],
        trigger: { letters: chars.slice(second.start, second.end).join(""), description: meta.name.english },
        derivation: movingSakin ? "the replacement is lengthened six counts considering the following consonant's original sukūn" : "the second hamzah is replaced by a madd letter before an original sākin: six counts in connected recitation",
        citation: { text: "shatibiyyah", lines: [176, 206, 207] }, waqfDependent: true, confidence: sourceChecked ? "certain" : "flagged", counts: 6,
        wajh: { selected, options } });
    }
  }
  return out;
}
