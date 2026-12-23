import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, FEH, HEH, KAF, LAM, MEEM, NOON, REH, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { TAQLIL_RA_META } from "./taqlil.js";
import { TAHRIRAT_SOURCE, warshChoices } from "./tahrirat.js";
import { RHYME_SURAHS } from "./dhawat.js";
import { inclinationContext } from "../common/inclination-context.js";

/** Original kasrah-rāʾ chapter, with constrained suffix recognition. */
export function raAlifTaqlil(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const selected = opts.riwayah?.jarJabbar ?? "taqlil";
  if (selected !== "fath" && selected !== "taqlil") throw new RangeError("jarJabbar must be fath or taqlil");
  const choices = warshChoices(opts.riwayah);
  const arakahum = opts.riwayah?.arakahum ?? choices.dhawat;
  if (arakahum !== "fath" && arakahum !== "taqlil") throw new RangeError("arakahum must be fath or taqlil");
  const chars = [...verse.text];
  const out: Annotation[] = [];
  for (const word of verse.words) {
    const letters = word.letters;
    const skeleton = letters.filter((l) => l.base !== DAGGER_ALIF && l.base !== SMALL_WAW && l.base !== SMALL_YEH)
      .map((l) => String.fromCodePoint(l.base)).join("");
    if (skeleton === "يبشري") {
      const i = letters.findIndex((l, j) => l.base === REH && letters[j + 1]?.base === DAGGER_ALIF && letters[j + 2]?.base === YEH && letters[j + 2]?.vowel === "fatha");
      if (i >= 0) {
        const ra = letters[i]!, alif = letters[i + 1]!;
        out.push({ rule: "taqlil", name: TAQLIL_RA_META.name, range: [ra.start, alif.end],
          trigger: { letters: chars.slice(ra.start, alif.end).join(""), description: "taqlīl in yā bushrāya" },
          derivation: "the alif after rāʾ in yā bushrāya is read with taqlīl",
          citation: { text: "shatibiyyah", lines: [314, 315, 775] }, waqfDependent: false, confidence: "certain",
          wajh: { selected: "taqlil", options: ["taqlil"] } });
      }
    }
    if (skeleton === "تترا" && letters.at(-2)?.base === REH && letters.at(-1)?.base === ALEF) {
      const ra = letters.at(-2)!, alif = letters.at(-1)!;
      out.push({ rule: "taqlil", name: TAQLIL_RA_META.name, range: [ra.start, alif.end],
        trigger: { letters: chars.slice(ra.start, alif.end).join(""), description: "taqlīl in tatrā" },
        derivation: "the alif of tatrā has fixed taqlīl for Warsh",
        citation: { text: "shatibiyyah", lines: [314, 315, 337, 338] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: "taqlil", options: ["taqlil"] } });
    }
    if (skeleton.endsWith("التورية")) {
      const i = letters.findIndex((l, j) => l.base === REH && letters[j + 1]?.base === YEH &&
        letters[j + 2]?.base === DAGGER_ALIF && letters[j + 3]?.base === TEH_MARBUTA);
      if (i >= 0) {
        const ra = letters[i]!, alif = letters[i + 2]!;
        out.push({ rule: "taqlil", name: TAQLIL_RA_META.name, range: [ra.start, alif.end],
          trigger: { letters: chars.slice(ra.start, alif.end).join(""), description: "taqlīl of al-Tawrāh" },
          derivation: "Warsh reads the final alif of al-Tawrāh with taqlīl wherever the word occurs",
          citation: { text: "shatibiyyah", lines: [546] }, waqfDependent: false, confidence: "certain",
          wajh: { selected: "taqlil", options: ["taqlil"] } });
      }
    }
    for (let i = 0; i + 2 < letters.length; i++) {
      const ra = letters[i]!, seat = letters[i + 1]!, alif = letters[i + 2]!;
      const ending = seat.base === ALEF_MAKSURA && i + 3 === letters.length;
      const suffixed = seat.base === YEH && !seat.vowel && !seat.tanwin && [HEH, KAF, NOON, MEEM].includes(letters[i + 3]?.base ?? -1);
      if (ra.base !== REH || alif.base !== DAGGER_ALIF || (!ending && !suffixed)) continue;
      if (ending && word.index === verse.words.length - 1 && opts.verseRef && RHYME_SURAHS.has(opts.verseRef.surah)) continue;
      const context = ending ? inclinationContext(verse, word, opts) : "all";
      if (context === "none") continue;
      const exception = /(?:ا|أ)ريكهم$/u.test(skeleton);
      const choice = exception ? arakahum : "taqlil";
      const name = choice === "taqlil" ? TAQLIL_RA_META.name : { arabic: "الفتح بعد الراء", transliteration: "fatḥ after rāʾ", english: "full opening after rāʾ" };
      out.push({ rule: choice === "taqlil" ? "taqlil" : "fath-ra", name, range: [ra.start, alif.end],
        trigger: { letters: chars.slice(ra.start, alif.end).join(""), description: name.english },
        derivation: exception ? "arākahum has fatḥ and taqlīl" :
          "the stem-final alif immediately after rāʾ is read with taqlīl in Warsh, including before a pronoun suffix",
        citation: { text: "shatibiyyah", lines: context === "waqf" ? [314, 315, 335, 336] : [314, 315] }, waqfDependent: context === "waqf", confidence: "certain",
        wajh: { selected: choice, options: exception ? ["fath", "taqlil"] : ["taqlil"] }, ...(exception ? {
          tahrirat: TAHRIRAT_SOURCE,
          transmittedReadings: [
            { reading: "fath", source: { work: "shatibiyyah", lines: [314, 315] }, conditions: "the passages inspected do not state a separate badal-pairing table for arākahum" },
            { reading: "taqlil", source: { work: "shatibiyyah", lines: [314, 315] }, conditions: "the passages inspected do not state a separate badal-pairing table for arākahum" },
          ],
        } : {}),
        ...(context === "waqf" ? { appliesIn: "waqf" as const } : {}) });
    }
    // These rāʾs are originally followed by a deleted yāʾ, not final rāʾ.
    if (skeleton.includes("تمار") || skeleton.includes("الجوار")) continue;
    const kafirin = skeleton.endsWith("كافرين") || skeleton.endsWith("كفرين");
    const jar = skeleton.endsWith("الجار") || skeleton.endsWith("الجر");
    const jabbar = skeleton.endsWith("جبارين") || skeleton.endsWith("جبرين");
    for (let i = 1; i < letters.length; i++) {
      const ra = letters[i]!;
      if (ra.base !== REH || ra.shadda || (ra.vowel !== "kasra" && ra.tanwin !== "kasr")) continue;
      const tail = letters.slice(i + 1);
      const firstSuffix = tail[0];
      const hehSuffix = firstSuffix?.base === HEH && tail.length <= 4 &&
        !(tail[1]?.base === WAW) && !/كا?ره/u.test(skeleton);
      const kafSuffix = firstSuffix?.base === KAF && tail.length <= 4 && !firstSuffix.sukun &&
        !(firstSuffix.vowel === "damma" && tail[1]?.base !== MEEM) &&
        ![YEH, SMALL_YEH, WAW, SMALL_WAW].includes(tail[1]?.base ?? -1);
      const naSuffix = firstSuffix?.base === NOON && firstSuffix.vowel === "fatha" && tail.length === 2 && tail[1]?.base === ALEF;
      const possessive = hehSuffix || kafSuffix || naSuffix;
      const plural = tail.length === 2 && tail[0]!.base === YEH && tail[1]!.base === NOON;
      if (tail.length && !possessive && !(plural && (kafirin || jabbar))) continue;
      let alif = letters[i - 1];
      if (kafirin && plural) {
        const k = letters.findIndex((l, j) => l.base === KAF && (letters[j + 1]?.base === ALEF || letters[j + 1]?.base === DAGGER_ALIF) &&
          letters[j + 2]?.base === FEH && letters[j + 3] === ra);
        alif = k >= 0 ? letters[k + 1] : undefined;
      }
      if (!alif || (alif.base !== ALEF && alif.base !== DAGGER_ALIF)) continue;
      const alifIndex = letters.indexOf(alif);
      // Article naql may leave an alif-shaped hamzah seat, not a madd alif.
      if (alifIndex >= 2 && letters[alifIndex - 1]!.base === LAM && letters[alifIndex - 1]!.vowel && letters[alifIndex - 2]!.base === ALEF) continue;
      const optional = jar || jabbar;
      const choice = optional ? selected : "taqlil";
      const trigger = chars.slice(alif.start, alif.end).join("");
      out.push({ rule: choice === "taqlil" ? "taqlil" : "fath-ra",
        name: choice === "taqlil" ? TAQLIL_RA_META.name : { arabic: "الفتح قبل الراء", transliteration: "fatḥ before rāʾ", english: "full opening before rāʾ" },
        range: [alif.start, ra.end], trigger: { letters: trigger, description: choice === "taqlil" ? "partial inclination" : "full opening" },
        derivation: `${optional ? "in this optional word" : "before this original final kasrah-rāʾ"}, the alif is read with ${choice}`,
        citation: { text: "shatibiyyah", lines: optional ? [321, 323, 324, 325] : kafirin ? [323, 324] : [321, 322, 324] },
        waqfDependent: false, confidence: "certain",
        ...(optional ? { wajh: { selected: choice, options: ["taqlil", "fath"] } } : {}) });
    }
  }
  return out;
}
