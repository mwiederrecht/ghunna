import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, KAF, KHAH, LAM, MEEM, NOON, SMALL_WAW, SMALL_YEH, TEH, THAL, WAW, YEH } from "../../chars.js";
import { isLinLetter, isMaddLetter, isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";
import type { AnnotateOptions } from "../../engine.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";
import { ARTICLE_NAQL_EXCEPTIONS } from "./naql.js";
import { originalStopVowel } from "./stop-vowel.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

/** Words in which the alif after the transferred hamzah is itself long;
 * e.g. al-ākhirah, not the silent hamzah seat in al-arḍ or al-ab. */
const NAQL_LONG_ALIF = new Set(["الاخرة", "الاخر", "الاخرين", "الاخرون", "الاية", "الايت", "الافاق", "الاباء"]);

/** Fixed written hamzah followed by an internal madd letter, excluding
 * stronger causes. Changed hamzahs and stopping interactions are separate. */
export function fixedHamzaBadal(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices, existing: readonly Annotation[] = []): Annotation[] {
  const out: Annotation[] = [];
  const chars = [...verse.text];
  const ulaPolicy = opts.riwayah?.ulaBadal ?? "qasr-only";
  const startArticle = opts.riwayah?.startOnNaqlArticle ?? "hamzat-wasl";
  if (ulaPolicy !== "qasr-only" && ulaPolicy !== "three-lengths") throw new RangeError("ulaBadal must be qasr-only or three-lengths");
  if (startArticle !== "hamzat-wasl" && startArticle !== "lam") throw new RangeError("startOnNaqlArticle must be hamzat-wasl or lam");
  for (const word of verse.words) {
    const letters = word.letters;
    const rawm = opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah) !== null;
    const skeleton = letters.filter((l) => l.base !== DAGGER_ALIF && l.base !== SMALL_WAW && l.base !== SMALL_YEH)
      .map((l) => String.fromCodePoint(l.base)).join("");
    // Both alifs of interrogative āl-āna have their own treatment; in
    // particular the first is not an independent ordinary badal.
    if (skeleton === "ءالن" && letters[1]?.base === ALEF && letters[2]?.base === LAM && letters[3]?.base === DAGGER_ALIF) continue;
    // Non-interrogative al-ān, whose long alif follows the transferred
    // hamzah; unlike interrogative āl-āna it has ordinary badal lengths.
    if (/^(?:و|ف|ب|ل)?الن$/u.test(skeleton)) {
      const i = letters.findIndex((l, j) => l.base === LAM && l.vowel === "fatha" && letters[j + 1]?.base === DAGGER_ALIF && letters[j + 2]?.base === NOON);
      const lam = letters[i], alif = letters[i + 1];
      const final = word.index === verse.words.length - 1;
      const stopped = opts.stopAt === word.index || (final && opts.mode === "stop");
      const both = final && opts.mode === "both" && opts.stopAt !== word.index;
      if (lam && alif && (!stopped || rawm)) {
        const fresh = (i === 1 && word.index === 0 && opts.startFresh) || (i === 1 && opts.stopAt === word.index - 1);
        const lamStart = fresh && startArticle === "lam", count = lamStart ? 2 : choices.badal;
        const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
        out.push({ rule: "madd-badal", name, range: [lam.start, alif.end],
          trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: name.english },
          derivation: lamStart ? "starting directly on the moving lām restricts this badal to qaṣr" : "the non-interrogative al-ān has ordinary badal lengths after naql",
          citation: { text: "shatibiyyah", lines: [171, 172, 174, 226, 233] }, waqfDependent: true, confidence: "certain", counts: count,
          wajh: { selected: `${count} ḥarakāt`, options: lamStart ? ["2 ḥarakāt"] : availableBadal(choices).map((v) => `${v} ḥarakāt`) },
          ...(!lamStart ? { tahrirat: TAHRIRAT_SOURCE } : {}), ...(both && !rawm ? { appliesIn: "wasl" as const } : {}) });
      }
    }
    // Al-ūlā is written with a carrier between the transferred vowel on lām
    // and the original long wāw. In ʿādan al-ūlā some authorities restrict
    // this badal to qaṣr; others allow the normal three lengths.
    if (/^(?:و|ف|ب|ل)?الاولى$/u.test(skeleton)) {
      const lamIndex = letters.findIndex((l, i) => l.base === LAM && letters[i + 1]?.base === ALEF && letters[i + 2]?.base === WAW);
      const lam = letters[lamIndex], carrier = letters[lamIndex + 1], waw = letters[lamIndex + 2];
      if (lam?.vowel === "damma" && carrier && waw && isSakin(waw)) {
        const previous = verse.words[word.index - 1];
        const afterAd = previous && tanwinSkeleton(previous) === "عادا" && opts.stopAt !== previous.index;
        const fresh = (word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1;
        // Behind a joined wāw one starts on that letter, never on the lām (Ghayth, p. 109).
        const lamStart = fresh && lamIndex === 1 && startArticle === "lam";
        const restricted = lamStart || (afterAd && ulaPolicy === "qasr-only");
        const count = restricted ? 2 : choices.badal;
        const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
        out.push({ rule: "madd-badal", name, range: [lam.start, waw.end],
          trigger: { letters: chars.slice(waw.start, waw.end).join(""), description: name.english },
          derivation: lamStart ? "starting directly on the lām of a naql article restricts this badal to qaṣr" : afterAd ?
            "in ʿādan al-ūlā, both a qaṣr-only transmission and ordinary badal lengths are reported" :
            "the wāw of al-ūlā follows an original hamzah whose vowel was transferred to the article lām",
          citation: { text: "shatibiyyah", lines: [171, 172, 174, 230, 231, 232, 233] }, waqfDependent: false, confidence: "certain", counts: count,
          wajh: afterAd && !lamStart ? { selected: ulaPolicy, options: ["qasr-only", "three-lengths"] } :
            { selected: `${count} ḥarakāt`, options: restricted ? ["2 ḥarakāt"] : availableBadal(choices).map((v) => `${v} ḥarakāt`) },
          ...(!restricted ? { tahrirat: TAHRIRAT_SOURCE } : {}) });
      }
    }
    // Two interrogative hamzahs followed by a moving letter: the substituted
    // alif has natural length, not the optional lengths of badal (c119).
    if (/^ءالد$/u.test(skeleton) || /^ءامنتم$/u.test(skeleton) && letters[2]?.vowel === "kasra") continue;
    if (/سوءت/u.test(skeleton)) continue; // its own restricted combined rule
    // In these lexical forms the long ā is written on the hamzah carrier
    // itself, rather than as a separately tokenized alif. Identify the forms
    // from their letters, never from the maddah drawn on that carrier.
    if (/^(?:و)?لأ(?:دم|ية|يت|مرنهم|ت|بائهم|كلون|من)/u.test(skeleton)) {
      const index = letters.findIndex((l, i) => l.base === ALEF_HAMZA_ABOVE && letters[i - 1]?.base === LAM);
      const hamza = letters[index];
      if (hamza?.base === ALEF_HAMZA_ABOVE && hamza.vowel === null && !hamza.shadda && !hamza.sukun) {
        const finalFollower = index + 2 === letters.length;
        const stopped = finalFollower && !rawm && (opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop"));
        const both = finalFollower && !rawm && word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
        if (stopped) continue;
        const trigger = chars.slice(hamza.start, hamza.end).join("");
        const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
        out.push({ rule: "madd-badal", name, range: [hamza.start, hamza.end],
          trigger: { letters: trigger, description: name.english },
          derivation: "in this lexical form a long ā on the hamzah carrier follows an original hamzah",
          citation: { text: "shatibiyyah", lines: [171, 172] }, waqfDependent: finalFollower,
          confidence: "certain", counts: choices.badal,
          wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((v) => `${v} ḥarakāt`) },
          tahrirat: TAHRIRAT_SOURCE, ...(both ? { appliesIn: "wasl" as const } : {}) });
      }
    }
    // Yuʾākhidh and its inflections: the original open hamzah is written as
    // a vowelled wāw after ḍammah. The selected reading is short; the
    // poem and Ibn Barrī also record a contrary transmission, while al-Wāfī
    // argues that the accepted performance is qaṣr by consensus.
    for (let i = 1; i + 3 < letters.length; i++) {
      const before = letters[i - 1]!;
      const waw = letters[i]!;
      const madd = letters[i + 1]!;
      const kha = letters[i + 2]!;
      const thal = letters[i + 3]!;
      if (![YEH, TEH, NOON, MEEM, ALEF_HAMZA_ABOVE].includes(before.base) || before.vowel !== "damma" ||
          waw.base !== WAW || waw.vowel !== "fatha" || madd.base !== ALEF || !isMaddLetter(letters, i + 1) ||
          kha.base !== KHAH || thal.base !== THAL) continue;
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [waw.start, madd.end],
        trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: name.english },
        derivation: "the selected alif in the yuʾākhidh family is qaṣr (2 counts); the poem’s wording and Ibn Barrī 79 report disagreement; the poem’s ordinary badal lengths are 2, 4 or 6. Al-Dānī (quoted in al-Nashr I, p. 340) and al-Wāfī on 171–175 report consensus for qaṣr",
        citation: { text: "shatibiyyah", lines: [171, 172, 174] }, waqfDependent: false, confidence: "certain", counts: 2 });
    }
    for (let i = 0; i + 3 < letters.length; i++) {
      const initial = letters[i]!;
      const lam = letters[i + 1]!;
      const madd = letters[i + 2]!;
      const after = letters[i + 3]!;
      if (initial.base !== ALEF || lam.base !== LAM || lam.vowel !== "fatha" || madd.base !== ALEF ||
          !isMaddLetter(letters, i + 2) || after.shadda || isSakin(after) ||
          !letters.slice(0, i).every((l) => [WAW, FEH, BEH, KAF, LAM].includes(l.base))) continue;
      const article = letters.slice(i).filter((l) => l.base !== DAGGER_ALIF && l.base !== SMALL_WAW && l.base !== SMALL_YEH)
        .map((l) => String.fromCodePoint(l.base)).join("");
      if (ARTICLE_NAQL_EXCEPTIONS.has(article) || !NAQL_LONG_ALIF.has(article)) continue;
      const finalFollower = i + 3 === letters.length - 1;
      const endStop = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
      if (finalFollower && endStop && !rawm) continue;
      const waslOnly = finalFollower && !rawm && word.index === verse.words.length - 1 && opts.mode === "both";
      const fresh = i === 0 && ((word.index === 0 && opts.startFresh) || opts.stopAt === word.index - 1);
      const lamStart = fresh && startArticle === "lam";
      const count = lamStart ? 2 : choices.badal;
      const trigger = chars.slice(madd.start, madd.end).join("");
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [lam.start, madd.end],
        trigger: { letters: trigger, description: name.english },
        derivation: lamStart ? "starting directly on the moving lām of this naql article restricts its badal to qaṣr" :
          "the long alif follows an original hamzah whose vowel was transferred to the article lām",
        citation: { text: "shatibiyyah", lines: lamStart ? [171, 172, 226, 233] : [171, 172, 226] }, waqfDependent: finalFollower, confidence: "certain",
        counts: count, wajh: { selected: `${count} ḥarakāt`, options: lamStart ? ["2 ḥarakāt"] : availableBadal(choices).map((v) => `${v} ḥarakāt`) },
        ...(!lamStart ? { tahrirat: TAHRIRAT_SOURCE } : {}), ...(waslOnly ? { appliesIn: "wasl" as const } : {}) });
    }
    // Word-final badal (e.g. bāʾū), including an orthographic alif after
    // plural wāw. A following hamzah or waṣl junction can supersede/drop it.
    for (let i = 0; i + 1 < letters.length; i++) {
      const hamza = letters[i]!, madd = letters[i + 1]!, tail = letters[i + 2];
      const separator = tail?.base === ALEF && i + 2 === letters.length - 1 && madd.base === WAW && isSakin(tail);
      if (i + 1 !== letters.length - 1 && !separator || !HAMZA_FAMILY.has(hamza.base) || !hamza.vowel || !isMaddLetter(letters, i + 1)) continue;
      const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
      const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
      const following = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 && opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }).words[0] : undefined);
      const first = following?.letters[0];
      const blocked = !first || first.base === ALEF || HAMZA_FAMILY.has(first.base) ||
        existing.some(a => a.rule === "hamzat-wasl" && a.range[0] === first.start);
      const deletedZaidah = existing.some(a => a.rule === "ya-zaidah" && a.range[0] === madd.start && a.wajh?.selected === "hadhf");
      if (deletedZaidah && (stopped || both && blocked)) continue;
      if (!stopped && blocked && !both) continue;
      const prior = letters[i - 1];
      const sahihSakin = !!prior && isSakin(prior) && !isMaddLetter(letters, i - 1) && !isLinLetter(letters, i - 1) &&
        ![ALEF, ALEF_MAKSURA, WAW, YEH, DAGGER_ALIF].includes(prior.base);
      const count = sahihSakin ? 2 : choices.badal;
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [hamza.start, madd.end],
        trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: name.english },
        derivation: sahihSakin ? "this badal after a ṣaḥīḥ sākin in the same word is restricted to qaṣr" :
          "the word-final madd letter follows its original hamzah and has the transmitted badal lengths",
        citation: { text: "shatibiyyah", lines: sahihSakin ? [173] : [171, 172] }, waqfDependent: true, confidence: "certain", counts: count,
        ...(!sahihSakin ? { wajh: { selected: `${count} ḥarakāt`, options: availableBadal(choices).map(n => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE } : {}),
        ...(both && deletedZaidah ? { appliesIn: "wasl" as const } : both && blocked ? { appliesIn: "waqf" as const } : {}) });
    }
    for (let i = 0; i + 2 < letters.length; i++) {
      const hamza = letters[i]!;
      const madd = letters[i + 1]!;
      const after = letters[i + 2]!;
      const tail = letters[i + 3];
      const tanwinSeat = !!tail && (tail.base === ALEF || tail.base === ALEF_MAKSURA) && tail.tanwin === "fath";
      if (!HAMZA_FAMILY.has(hamza.base) || !hamza.vowel || !isMaddLetter(letters, i + 1)) continue;
      if ([YEH,WAW].includes(madd.base) && after.base===ALEF && after.tanwin==="fath") continue;
      const inclinedAfter = existing.some(a => ["taqlil", "fath-ra", "dhawat-al-ya"].includes(a.rule) &&
        (a.range[0] === after.start && a.range[1] > after.end ||
         !!tail && [ALEF, DAGGER_ALIF].includes(tail.base) && a.range[0] === tail.start));
      if (after.shadda || (isSakin(after) && !tanwinSeat && !inclinedAfter) || HAMZA_FAMILY.has(after.base)) continue;
      // At a word-final stop, āriḍ or ʿiwaḍ can supersede badal.
      const finalFollower = i + 2 === letters.length - 1 || (tanwinSeat && i + 3 === letters.length - 1);
      const explicitStop = opts.stopAt === word.index;
      const endStop = word.index === verse.words.length - 1 && opts.mode === "stop";
      if (finalFollower && !tanwinSeat && (explicitStop || endStop) && !rawm) continue;
      const waslOnly = finalFollower && !tanwinSeat && !rawm && word.index === verse.words.length - 1 && opts.mode === "both";
      const before = letters[i - 1];
      const sahihSakin = !!before && isSakin(before) &&
        !isMaddLetter(letters, i - 1) && !isLinLetter(letters, i - 1) &&
        ![ALEF, ALEF_MAKSURA, WAW, YEH, DAGGER_ALIF].includes(before.base);
      const israel = skeleton.includes("إسراءيل") && madd.base === YEH;
      const shortOnly = sahihSakin || israel;
      const count = shortOnly ? 2 : choices.badal;
      const trigger = chars.slice(madd.start, madd.end).join("");
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [hamza.start, madd.end],
        trigger: { letters: trigger, description: name.english },
        derivation: shortOnly ?
          `fixed hamzah before a madd letter: ${israel ? "the yāʾ of Isrāʾīl" : "the hamzah follows a ṣaḥīḥ sākin in the same word"} is restricted to qaṣr` :
          "fixed hamzah before an internal madd letter with no stronger recognized cause → the transmitted badal lengths",
        citation: { text: "shatibiyyah", lines: shortOnly ? [173] : [171, 172] },
        waqfDependent: finalFollower, confidence: "certain", counts: count,
        ...(waslOnly ? { appliesIn: "wasl" as const } : {}),
        ...(!shortOnly ? { wajh: { selected: `${count} ḥarakāt`, options: availableBadal(choices).map((v) => `${v} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE } : {}) });
    }
  }
  return out;
}
