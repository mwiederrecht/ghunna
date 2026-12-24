import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, FEH, BEH, KAF, LAM, MEEM, TEH, HAMZAT_WASL, HAMZA_FAMILY, HEH, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import { isMaddLetter, isSakin, tokenize, type TokenizedVerse } from "../../tokenizer.js";
import { originalStopVowel } from "./stop-vowel.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { availableBadal, TAHRIRAT_SOURCE, warshChoices } from "./tahrirat.js";

/** Conservative natural-madd cases whose stronger causes are already absent. */
export function naturalMadd(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[], externalWasl = false): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  const nextText = opts.followingText ? tokenize(opts.followingText, { profile: "kfgqpc" }) : undefined;
  // Allāhumma contains the same implicit long alif as Allāh, but its
  // following hāʾ remains moving even when the final mīm is stopped on.
  for (const word of verse.words) {
    if (!/^(?:و|ف)?اللهم$/u.test(tanwinSkeleton(word))) continue;
    const i = word.letters.findIndex((l, j) => l.base === LAM && l.shadda && word.letters[j + 1]?.base === HEH &&
      word.letters[j + 2]?.base === MEEM && word.letters[j + 2]?.shadda);
    const lam = word.letters[i];
    if (!lam || existing.some(a => a.rule.startsWith("madd-") && a.range[0] <= lam.start && lam.start < a.range[1])) continue;
    const meta = RULE_META["madd-tabii"];
    out.push({ rule: "madd-tabii", name: meta.name, range: [lam.start, lam.end],
      trigger: { letters: chars.slice(lam.start, lam.end).join(""), description: "unwritten alif of Allāhumma" },
      derivation: "the divine name in Allāhumma contains a two-count alif after the doubled lām, followed by a moving hāʾ",
      citation: { text: "shatibiyyah", lines: [168, 363, 364] }, waqfDependent: false, confidence: "certain", counts: 2 });
  }
  for (const word of verse.words) for (let i = 0; i < word.letters.length; i++) {
    const madd = word.letters[i]!, previous = word.letters[i - 1], next = word.letters[i + 1];
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    // A final wāw moving after ḍammah, or yāʾ after kasrah, loses its vowel
    // at a stop and is heard as a long ū or ī. Al-Nashr I, p. 352: at the
    // stop on huwa and hiya the quality of a madd letter returns to them.
    // Rawm would keep part of a ḍammah or kasrah of its own instead.
    // So too yaʿfuwa and nadʿuwa, written with a silent alif after the wāw.
    const verbalWaw = madd.base === WAW && next?.base === ALEF && i + 2 === word.letters.length &&
      existing.some(a => a.rule === "silent" && a.range[0] === next.start);
    const stopGlide = (!next || verbalWaw) && !!madd.vowel && !madd.shadda &&
      (madd.base === YEH && previous?.vowel === "kasra" || madd.base === WAW && previous?.vowel === "damma") &&
      !(opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word,opts.riwayah?.stopHaKinayah) !== null);
    if (stopGlide && stopped) {
      const letters = chars.slice(madd.start, madd.end).join("");
      // After hamzah, as in ābāʾī and shurakāʾī, the restored yāʾ is a badal.
      if (HAMZA_FAMILY.has(previous!.base)) {
        const choices = warshChoices(opts.riwayah);
        out.push({ rule: "madd-badal", name: { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" },
          range: [madd.start, madd.end], trigger: { letters, description: "substitute lengthening" },
          derivation: "at the stop this yāʾ is a long vowel after hamzah. Ibn al-Jazarī, al-Nashr I, pp. 343–344, applies the three badal lengths by analogy",
          citation: { text: "shatibiyyah", lines: [171, 172] }, waqfDependent: true, confidence: "certain", counts: choices.badal,
          wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map(n => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE,
          transmittedReadings: [2, 4, 6].map(n => ({ reading: `${n} ḥarakāt`, source: { work: "al-Nashr", location: "I, pp. 343–344" },
            conditions: "at a stop; Ibn al-Jazarī's analogy with the badal of the poem, 171–172" })) });
        continue;
      }
      const meta = RULE_META["madd-tabii"];
      out.push({ rule: "madd-tabii", name: meta.name, range: [madd.start, madd.end], trigger: { letters, description: meta.name.english },
        derivation: `at the stop, the final ${madd.base === YEH ? "yāʾ loses its vowel and forms a two-count long vowel after kasrah" :
          "wāw loses its vowel and forms a two-count long vowel after ḍammah"} (al-Nashr I, p. 352)`,
        citation: { text: "shatibiyyah", lines: [168] }, otherCitations: [{ text: "tuhfah", lines: [35, 36, 37, 39, 40] }],
        waqfDependent: true, confidence: "certain", counts: 2 });
      continue;
    }
    // In munādiyan and similar spellings, fatḥ-tanwīn is written on the
    // following alif seat; the preceding yāʾ is the moving consonant, not ī.
    const tanwinOnFollowingAlif = [YEH,WAW].includes(madd.base) && next?.base===ALEF && next.tanwin==="fath";
    const lexicalSmall = madd.base === SMALL_YEH && previous?.base === YEH && previous.vowel === "kasra" ||
      madd.base === SMALL_WAW && previous?.base === WAW && previous.vowel === "damma";
    // In ṭuwā the unvocalized written wāw carries the vowel before the
    // inclined alif; it is not the separate long ū of a word like Mūsā.
    const inclinedConsonant=[WAW,YEH].includes(madd.base)&&existing.some(a=>
      ["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(a.rule)&&a.range[0]===madd.start&&a.range[1]>madd.end);
    // A yāʾ/wāw immediately carrying a written inclined alif is the
    // consonant before that vowel, not a second, independent long vowel.
    const glideBeforeInclinedAlif=[YEH,WAW].includes(madd.base)&&next?.base===ALEF&&existing.some(a=>
      ["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(a.rule)&&a.range[0]===next.start);
    // The inclination rule independently identifies the sounded alif even
    // when the edition does not write its governing fatḥah. Its inclination
    // is not itself a numeric length; the ordinary madd still needs a count.
    // A full final yāʾ can also be the seat of a restored alif. Require
    // the stop, preceding fatḥah and the independently derived inclination.
    // A true long ī after kasrah and a consonantal yāʾ are separate cases.
    const restoredAlif = stopped && !next && madd.base === YEH && previous?.vowel === "fatha" &&
      !madd.vowel && !madd.sukun && !madd.tanwin && !madd.shadda;
    const inclinedVowel = (restoredAlif || [ALEF,DAGGER_ALIF,ALEF_MAKSURA].includes(madd.base)) && next?.base!==DAGGER_ALIF &&
      existing.some(a=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(a.rule) &&
        a.range[0]<=madd.start && a.range[1]>=madd.end);
    const silentWaslOnly=both && existing.some(a=>a.rule==="silent"&&a.appliesIn==="wasl"&&a.range[0]<=madd.start&&madd.start<a.range[1]);
    if (tanwinOnFollowingAlif || inclinedConsonant || glideBeforeInclinedAlif || ([SMALL_WAW, SMALL_YEH].includes(madd.base) && !lexicalSmall) ||
        ([YEH, WAW].includes(madd.base) && next?.base === DAGGER_ALIF) || !(isMaddLetter(word.letters, i) || inclinedVowel) ||
        existing.some(a => (a.rule === "hamzat-wasl" || a.rule === "silent" && !silentWaslOnly || a.rule === "naql") && a.range[0] <= madd.start && madd.start < a.range[1]) ||
        (previous && HAMZA_FAMILY.has(previous.base)) ||
        existing.some((a) => (a.rule.startsWith("madd-") || a.rule === "hamzatayn-kalima") &&
          !(a.rule === "madd-arid-lissukun" && a.appliesIn === "waqf") && a.range[0] <= madd.start && madd.start < a.range[1])) continue;
    if (!inclinedVowel && word.letters.every((l) => !l.vowel && !l.tanwin && !l.shadda && !l.sukun)) continue;
    const pluralSeat = next?.base === ALEF && i + 1 === word.letters.length - 1 &&
      (madd.base === WAW && previous?.vowel === "damma" || madd.base === SMALL_WAW && previous?.base === WAW && previous.vowel === "damma" ||
       madd.base === DAGGER_ALIF && previous?.base === WAW && tanwinSkeleton(word).endsWith("الربوا"));
    const tanwinSeat = afterTanwinSeat(word.letters, i, existing);
    const afterConsonant = word.letters[i + 2];
    // Even when no verse reference is supplied, a bare consonant followed
    // by the written maqṣūrah-plus-alif ending carries the vowel before it.
    // This keeps the earlier ū/ī in a standalone Mūsā or ʿĪsā audible.
    const implicitVowelBeforeEnding=!!next&&!next.vowel&&!next.tanwin&&!next.sukun&&!next.shadda&&
      afterConsonant?.base===ALEF_MAKSURA&&word.letters[i+3]?.base===DAGGER_ALIF;
    const inclinedNext = implicitVowelBeforeEnding || !!next && existing.some(a => ["dhawat-al-ya", "taqlil", "fath-ra"].includes(a.rule) &&
      (a.range[0] <= next.start && a.range[1] > next.end ||
       !!afterConsonant && [ALEF, DAGGER_ALIF].includes(afterConsonant.base) && a.range[0] === afterConsonant.start));
    if (next && !pluralSeat && !tanwinSeat && (next.shadda || isSakin(next) && !inclinedNext || HAMZA_FAMILY.has(next.base))) continue;
    const rawm = opts.riwayah?.stopVowel === "rawm" && originalStopVowel(word, opts.riwayah?.stopHaKinayah) !== null;
    const afterNext = word.letters[i + 2];
    const deletedYa = afterNext?.base === SMALL_YEH && existing.some((a) => a.rule === "ya-zaidah" && a.range[0] === afterNext.start && a.wajh?.selected === "hadhf");
    const nextIsLast = next && !pluralSeat && (i + 1 === word.letters.length - 1 || (deletedYa && i + 2 === word.letters.length - 1) ||
      (next.base === HEH && i + 2 === word.letters.length - 1 && !!afterNext && [SMALL_WAW, SMALL_YEH].includes(afterNext.base))) && next.tanwin !== "fath";
    if (nextIsLast && stopped && !rawm) continue; // stop-induced sukūn has a stronger rule
    let stopOnly = silentWaslOnly;
    if ((!next || pluralSeat) && !stopped) {
      const followingWord = verse.words[word.index + 1] ?? (word.index === verse.words.length - 1 ? nextText?.words[0] : undefined);
      const following = followingWord?.letters[0];
      const internal = word.index + 1 < verse.words.length;
      const wasl = !!following && (internal ? existing.some(a => a.rule === "hamzat-wasl" && a.range[0] === following.start) : externalWasl);
      if (wasl || !following || following.base === ALEF || HAMZA_FAMILY.has(following.base)) {
        if (!both) continue;
        stopOnly = true;
      }
    }
    const meta = RULE_META["madd-tabii"];
    out.push({ rule: "madd-tabii", name: meta.name, range: [madd.start, madd.end],
      trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
      derivation: "this written madd letter has no identified hamzah or sukūn cause in the covered context → two counts",
      citation: { text: "shatibiyyah", lines: [168] }, otherCitations: [{ text: "tuhfah", lines: [35, 36, 37, 39, 40] }],
      waqfDependent: !!nextIsLast || !!pluralSeat || stopOnly, confidence: "certain", counts: 2,
      ...(stopOnly ? { appliesIn: "waqf" as const } : both && nextIsLast && !rawm ? { appliesIn: "wasl" as const } : {}) });
  }
  out.push(...connectedMaddElisions(verse, opts, existing));
  return out;
}

/** A written final madd letter drops when the next word begins with a
 * confirmed connecting hamzah. Keep this within the verse: the package
 * handling verse junctions owns the corresponding cross-verse case. */
function connectedMaddElisions(verse: TokenizedVerse, opts: AnnotateOptions, existing: readonly Annotation[]): Annotation[] {
  if (opts.mode === "both") return [];
  const out: Annotation[] = [], chars = [...verse.text], meta = RULE_META.silent;
  for (const word of verse.words) {
    const next = verse.words[word.index + 1];
    if (!next || opts.stopAt === word.index) continue;
    const initial = next.letters[0];
    const wasl = initial && existing.find(a => a.rule === "hamzat-wasl" && a.range[0] === initial.start && a.confidence === "certain");
    if (!wasl) continue;
    let i = word.letters.length - 1;
    const last = word.letters[i];
    if (last?.base === ALEF && existing.some(a => a.rule === "silent" && a.range[0] === last.start && a.range[1] >= last.end)) i--;
    const madd = word.letters[i];
    // The final bare maqṣūrah here writes an alif, although the generic
    // tokenizer reserves bare ى for long ī elsewhere in this edition.
    const maqsurahAlif = madd?.base===ALEF_MAKSURA && i===word.letters.length-1 &&
      !madd.vowel && !madd.tanwin && !madd.shadda && !madd.sukun && word.letters[i-1]?.vowel==="fatha";
    if (!madd || !(isMaddLetter(word.letters, i) || maqsurahAlif) || existing.some(a => a.rule === "silent" && a.range[0] === madd.start)) continue;
    out.push({ rule: "silent", name: meta.name, range: [madd.start, madd.end],
      trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
      derivation: maqsurahAlif ? "this final alif, written as maqṣūrah, drops before the following sākin after hamzat al-waṣl (al-Wāfī on 335–336)" :
        "this word-final long vowel is omitted before the following connecting hamzah; al-Budūr on qālū al-āna confirms omission even after naql",
      citation: { text: "shatibiyyah", lines: maqsurahAlif ? [335,336] : [168, 226, 233] }, waqfDependent: true, confidence: "certain" });
  }
  return out;
}

/** A tanwīn-fatḥ seat belongs to the final consonant, not to its preceding madd. */
function afterTanwinSeat(letters: readonly import("../../tokenizer.js").Letter[], index: number, annotations: readonly Annotation[]): boolean {
  const consonant = letters[index + 1], seat = letters[index + 2];
  return !!consonant && !!seat && index + 2 === letters.length - 1 && seat.base === ALEF &&
    (seat.tanwin === "fath" || seat.vowel === "fatha" && annotations.some(a => a.rule === "iqlab" && a.range[0] === seat.start ||
      a.rule === "madd-iwad" && a.range[0] === consonant.start && a.range[1] >= seat.end));
}

/** The aligned source distinguishes plural al-lātī from singular al-latī.
 * Wāfī 387–388 names al-lātī; 965–966 enumerates the distinct al-lāʾī forms. */
export function alignedPluralRelativeMadd(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const out: Annotation[] = [], chars = [...verse.text];
  const prefixes = [WAW, FEH, BEH, KAF, LAM];
  for (const word of verse.words) {
    const target = word.letters, source = opts.alignedSourceWords?.[word.index]?.letters;
    if (!source) continue;
    const i = target.findIndex((l, j) => l.base === ALEF && target[j + 1]?.base === LAM &&
      target[j + 2]?.base === TEH && target[j + 3]?.base === YEH && j + 4 === target.length &&
      target.slice(0, j).every(x => prefixes.includes(x.base)));
    if (i < 0 || source.length !== i + 5 ||
        !target.slice(0, i).every((x, j) => x.base === source[j]?.base) ||
        source[i]?.base !== HAMZAT_WASL || source[i + 1]?.base !== LAM || !source[i + 1]?.shadda ||
        source[i + 2]?.base !== DAGGER_ALIF || source[i + 3]?.base !== TEH ||
        ![YEH, ALEF_MAKSURA].includes(source[i + 4]?.base ?? -1)) continue;
    const lam = target[i + 1]!, meta = RULE_META["madd-tabii"];
    out.push({ rule: "madd-tabii", name: meta.name, range: [lam.start, lam.end],
      trigger: { letters: chars.slice(lam.start, lam.end).join(""), description: meta.name.english },
      derivation: "the aligned plural relative al-lātī has a two-count alif after lām, although this spelling omits its written seat",
      citation: { text: "shatibiyyah", lines: [168, 387, 965, 966] },
      otherCitations: [{ text: "tuhfah", lines: [35, 36, 37] }],
      waqfDependent: false, confidence: "certain", counts: 2 });
  }
  return out;
}
