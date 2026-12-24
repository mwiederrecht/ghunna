import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA_FAMILY, HEH, KAF, LAM, MEEM, NOON, SMALL_WAW, SMALL_YEH, TEH_MARBUTA, WAW, YEH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { availableBadal, availableDhawat, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";
import { inclinationContext } from "../common/inclination-context.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";

export const RHYME_SURAHS: ReadonlySet<number> = new Set([20, 53, 70, 75, 79, 80, 87, 91, 92, 93, 96]);
// Forms exemplified by al-Wāfī on 291–297, 298–303 and 314–315. Rāʾ-final
// forms have their own mandatory-taqlīl pass and are intentionally absent.
const WORDS = ["موسى", "عيسى", "الدنيا", "العليا", "الهدى", "السلوى", "التقوى", "النجوى", "الفتوى", "القربى", "القصوى", "الحسنى", "الموتى", "اليتامى", "اليتمى", "الانثى", "انثى", "الاعمى", "الاولى", "الاعلى", "الحوايا", "الايامى", "الايمى", "الهوى", "الماوى", "المولى", "الوثقى", "الوسطى", "السفلى", "السواى", "المرضى", "الادنى", "العمى", "شتى", "طوبى", "مرضى", "اسرى", "سكارى", "كسالى", "فرادى", "فردى", "قربى", "مثنى", "زلفى", "بلى", "متى", "انى", "عسى", "هدى", "سعى", "قضى", "رمى", "كفى", "تتلى", "يتلى", "تولى", "استوى", "نادى", "يوحى", "يسعى", "تعالى", "تعلى", "اعتدى", "اتقى", "اهتدى", "اصطفى", "ادنى", "اغنى", "ازكى", "اعمى", "اولى", "احيا", "ابى", "اتى", "سقى", "اهدى", "يخفى", "اوفى", "يرضى", "يجزى", "القى", "اوحى", "ارتضى", "يلقى", "تلقى", "ولى", "توفى", "يتوفى", "يتولى", "يوتى", "يغشى", "يحيى", "يهدى", "تسقى", "اعطى", "يقضى", "ابتغى", "ابقى", "ابتلى", "اوصى", "انتهى", "افتدى", "افضى", "تسوى", "نخشى", "نوى", "يبقى", "يزكى", "يتزكى", "تنهى", "تخفى", "تسمى", "تمنى", "تترا"];
WORDS.push("تهوى", "استسقى", "ترضى", "النوى", "تصغى", "نوتى", "اسى", "ااسى", "ااوى", "تجلى", "تابى", "يحمى", "تكوى", "تقوى", "ادلى", "يسقى", "تغشى", "ينهى", "اربى", "الزنى", "الاذى", "ترقى", "احصى", "ساوى", "تجزى", "عصى", "تملى", "تجبى", "بغى", "تتجافى", "تزكى", "اخزى", "تدعى", "املى", "تعاطى", "ادهى", "يدعى", "صرعى", "مضى", "مولى", "نجوى", "نحيا", "وصى", "طغى", "ويلتى", "حسرتى", "اسفى", "رايا", "الرايا");
const SUFFIX_STEMS = new Set(["هدي", "ااتي", "اتي", "مولي", "ماوي", "احيي", "تولي", "عصي", "اوصي", "وصي", "ولي", "اولي", "احدي", "هوي", "دعوي", "نجوي", "تقوي", "فتي", "مثوي", "رضي", "ترضي", "اصطفي", "اصفي", "اذي", "اني", "القي", "يلقي", "تلقي", "توفي", "يتوفي", "تتوفي", "نجي", "انجي", "ينهي", "تنهي", "نهي", "اتنهي", "انهي", "ابتلي", "سوي", "قضي", "وقي", "نسي", "ننسي", "انسي", "اغني", "اجتبي", "خشي", "تخشي", "غشي", "تغشي", "يغشي", "لقي", "جزي", "يجزي", "سقي", "استسقي", "نادي", "مرسي", "اوي", "ااوي", "سيما", "سيمي", "ضحي", "بني", "دحي", "مرعي", "ارسي", "منتهي", "يخشي", "تلي", "جلي", "طحي", "زكي", "دسي", "طغوي", "اشقي", "خطي", "تتلقي", "ادلي", "دلي", "احصي", "سمي", "وفي", "اردي", "اتقي", "الهي", "راي"]);
// Suqyāhā is explicitly included among the optional hāʾ-suffixed endings
// by al-Qāḍī, al-Budūr, sūrat al-Shams; its written yāʾ is consonantal.
const ALIF_SUFFIX_STEMS = new Set(["هدا", "مثوا", "محيا", "احيا", "رايا", "سيما", "تولا", "عصا", "اوصا", "سقيا"]);
const DAGGER_SUFFIX_STEMS = new Set(["اجتب", "اوص", "سيم", "عقب"]);
const normalize = (base: number) => HAMZA_FAMILY.has(base) ? ALEF : base;

/** Selected unambiguous word forms; other dhawāt al-yāʾ remain separate. */
export function dhawatAlYa(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const out: Annotation[] = [];
  const chars = [...verse.text];
  for (const word of verse.words) {
    const letters = word.letters;
    const core = letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base));
    const skeleton = core.map((l) => String.fromCodePoint(normalize(l.base))).join("");
    if (skeleton === "تقاته") {
      const alifIndex = letters.findIndex((l, i) => l.base === ALEF && letters[i - 1]?.base === 0x0642 && letters[i + 1]?.base === 0x062a);
      const alif = letters[alifIndex], before = letters[alifIndex - 1];
      if (alif && before) out.push({ rule: "dhawat-al-ya", name: { arabic: "تقاته", transliteration: "tuqātihī", english: "alif of tuqātihī" },
        range: [before.start, alif.end], trigger: { letters: chars.slice(before.start, alif.end).join(""), description: "fatḥ or taqlīl in tuqātihī" },
        derivation: "tuqātihī is among the explicitly transmitted fatḥ/taqlīl forms",
        citation: { text: "shatibiyyah", lines: [300, 314] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: choices.dhawat, options: availableDhawat(choices) }, tahrirat: TAHRIRAT_SOURCE });
    }
    if (/^(?:و|ف)?ناا(?:بجانبه)?$/u.test(skeleton)) {
      const index = letters.findIndex((l, i) => HAMZA_FAMILY.has(l.base) && letters[i - 1]?.base === NOON && letters[i + 1]?.base === ALEF);
      const hamza = letters[index], alif = letters[index + 1];
      if (hamza && HAMZA_FAMILY.has(hamza.base) && alif?.base === ALEF) {
        const name = { arabic: "ذوات الياء", transliteration: "dhawāt al-yāʾ", english: "alif of yāʾ origin" };
        const common = { range: [hamza.start, alif.end] as [number, number], trigger: { letters: chars.slice(hamza.start, alif.end).join(""), description: name.english },
          citation: { text: "shatibiyyah" as const, lines: [171, 172, 291, 292, 314] }, waqfDependent: false, confidence: "certain" as const, tahrirat: TAHRIRAT_SOURCE };
        out.push({ rule: "dhawat-al-ya", name, derivation: choices.stricter ? "the yāʾ-derived alif of naʾā has fatḥ and taqlīl, paired with badal according to al-Qāḍī" : "the yāʾ-derived alif of naʾā has fatḥ and taqlīl", ...common,
          wajh: { selected: choices.dhawat, options: availableDhawat(choices) } });
        out.push({ rule: "madd-badal", name: { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" },
          derivation: "the alif of naʾā follows an original hamzah", ...common, counts: choices.badal,
          wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((v) => `${v} ḥarakāt`) } });
      }
    }
    for (let i = 1; i + 1 < letters.length; i++) {
      const alif = letters[i]!, suffix = letters[i + 1]!;
      if (alif.base !== DAGGER_ALIF || ![HEH, KAF, NOON, YEH].includes(suffix.base)) continue;
      const stem = letters.slice(0, i).map((l) => String.fromCodePoint(normalize(l.base))).join("");
      const root = [...DAGGER_SUFFIX_STEMS].find((name) => stem.endsWith(name) &&
        [...stem.slice(0, -name.length)].every((c) => [WAW, FEH, BEH, KAF, LAM].includes(c.codePointAt(0)!)));
      if (!root) continue;
      const before = letters[i - 1]!;
      out.push({ rule: "dhawat-al-ya", name: { arabic: "ذوات الياء", transliteration: "dhawāt al-yāʾ", english: "alif of yāʾ origin" },
        range: [before.start, alif.end], trigger: { letters: chars.slice(before.start, alif.end).join(""), description: "stem-final alif before a suffix" },
        derivation: choices.stricter ? "this alif has fatḥ and taqlīl before the suffix, paired with badal according to al-Qāḍī" : "this alif has fatḥ and taqlīl before the suffix",
        citation: { text: "shatibiyyah", lines: [291, 292, 300, 314] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: choices.dhawat, options: availableDhawat(choices) }, tahrirat: TAHRIRAT_SOURCE });
    }
    for (let i = 1; i + 1 < letters.length; i++) {
      const alif = letters[i]!, suffix = letters[i + 1]!;
      if (alif.base !== ALEF || ![HEH, KAF, NOON, YEH].includes(suffix.base)) continue;
      const stem = letters.slice(0, i + 1).filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(normalize(l.base))).join("");
      const root = [...ALIF_SUFFIX_STEMS].find((name) => stem.endsWith(name) &&
        [...stem.slice(0, -name.length)].every((c) => [WAW, FEH, BEH, KAF, LAM].includes(c.codePointAt(0)!)));
      if (!root || (root === "عصا" && suffix.base !== NOON)) continue; // ʿaṣā, the staff, is waw-origin.
      const before = letters[i - 1]!;
      out.push({ rule: "dhawat-al-ya", name: { arabic: "ذوات الياء", transliteration: "dhawāt al-yāʾ", english: "alif of yāʾ origin" },
        range: [before.start, alif.end], trigger: { letters: chars.slice(before.start, alif.end).join(""), description: "fatḥ or taqlīl of a stem-final alif before a suffix" },
        derivation: choices.stricter ? "this alif has fatḥ and taqlīl before the suffix, paired with badal according to al-Qāḍī" : "this alif has fatḥ and taqlīl before the suffix",
        citation: { text: "shatibiyyah", lines: [291, 292, 298, 299, 300, 314] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: choices.dhawat, options: availableDhawat(choices) }, tahrirat: TAHRIRAT_SOURCE });
    }
    for (let i = 1; i + 2 < letters.length; i++) {
      const seat = letters[i]!, alif = letters[i + 1]!, suffix = letters[i + 2]!;
      if (seat.base !== YEH || seat.vowel || seat.tanwin || alif.base !== DAGGER_ALIF || ![HEH, KAF, NOON, MEEM, YEH, TEH_MARBUTA].includes(suffix.base)) continue;
      const stem = letters.slice(0, i + 1).filter((l) => l.base !== DAGGER_ALIF).map((l) => String.fromCodePoint(normalize(l.base))).join("");
      const root = [...SUFFIX_STEMS, "تقي", "مزجي"].find((name) => {
        if (!stem.endsWith(name)) return false;
        const prefix = stem.slice(0, -name.length);
        return prefix === "اف" || [...prefix].every((c) => [WAW, FEH, BEH, KAF, LAM].includes(c.codePointAt(0)!));
      });
      if (!root || (suffix.base === TEH_MARBUTA && !["تقي", "مزجي"].includes(root)) || (suffix.base === YEH && (root !== "راي" || suffix.vowel !== "fatha"))) continue;
      const start = letters[i - 1]!.start;
      out.push({ rule: "dhawat-al-ya", name: { arabic: "ذوات الياء", transliteration: "dhawāt al-yāʾ", english: "alif of yāʾ origin" },
        range: [start, alif.end], trigger: { letters: chars.slice(start, alif.end).join(""), description: "fatḥ or taqlīl of an alif of yāʾ origin" },
        derivation: choices.stricter ? "this alif has fatḥ and taqlīl before the suffix, paired with badal according to al-Qāḍī" : "this alif has fatḥ and taqlīl before the suffix",
        citation: { text: "shatibiyyah", lines: [291, 292, 314] }, waqfDependent: false, confidence: "certain",
        wajh: { selected: choices.dhawat, options: availableDhawat(choices) }, tahrirat: TAHRIRAT_SOURCE });
    }
    const root = WORDS.find((name) => {
      // The article alif is omitted after the prefixed preposition لِـ.
      const written = skeleton.endsWith(name) ? name :
        name.startsWith("ال") && skeleton.endsWith(name.slice(1)) ? name.slice(1) : "";
      if (!written) return false;
      const prefixLength = [...skeleton].length - [...written].length;
      if (written !== name && core[prefixLength - 1]?.base !== LAM) return false;
      return core.slice(0, prefixLength).every((l) => [WAW, FEH, BEH, KAF, LAM].includes(l.base) ||
        (l.base === YEH && letters[1]?.base === DAGGER_ALIF));
    });
    if (!root) continue;
    const seat = letters.at(-2);
    const alif = letters.at(-1);
    if (!seat || !alif || alif.tanwin || !((seat.base === ALEF_MAKSURA && alif.base === DAGGER_ALIF) ||
      (seat.base === YEH && alif.base === ALEF && ["الدنيا", "العليا", "الحوايا", "احيا", "نحيا", "رايا", "الرايا"].includes(root)))) continue;
    const context = inclinationContext(verse, word, opts);
    if (context === "none") continue;
    const lastWord = word.index === verse.words.length - 1;
    // A raw string lacks sūrah context, so the verse-ending ruling cannot be
    // determined honestly from its spelling alone.
    if (lastWord && opts.verseRef === undefined) continue;
    const forced = lastWord && opts.verseRef !== undefined && RHYME_SURAHS.has(opts.verseRef.surah);
    if (forced) continue; // handled by the general verse-ending pass
    const selected = forced ? "taqlil" : choices.dhawat;
    const options = forced ? ["taqlil"] : availableDhawat(choices);
    const before = letters.at(-3);
    const start = before?.start ?? seat.start;
    const trigger = chars.slice(start, alif.end).join("");
    const previous = verse.words[word.index - 1], beforePrevious = verse.words[word.index - 2];
    const countEvidence = opts.verseRef?.surah === 20 && root === "موسى" && previous &&
      tanwinSkeleton(previous).endsWith("اله") ?
      "al-Dānī, al-Bayān, Ṭā-Hā pp. 182–183 and Ghayth pp. 389–390 distinguish the two Madinan counts. Al-Qāḍī, al-Budūr, Ṭā-Hā p. 207 prefers the later count and explicitly permits both readings" :
      opts.verseRef?.surah === 53 && root === "تولى" && previous && beforePrevious &&
      tanwinSkeleton(previous) === "من" && tanwinSkeleton(beforePrevious).endsWith("عن") ?
      "al-Dānī, al-Bayān, al-Najm p. 233 and al-Qāḍī, al-Budūr, al-Najm p. 309; Ghayth al-nafʿ, the mnemonic on p. 390 and the al-Najm list of non-endings agree with them, despite the reversed attribution in the prose on p. 389" : undefined;
    out.push({
      rule: "dhawat-al-ya",
      name: { arabic: "ذوات الياء", transliteration: "dhawāt al-yāʾ", english: "alif of yāʾ origin" },
      range: [start, alif.end], trigger: { letters: trigger, description: "fatḥ or taqlīl of an alif of yāʾ origin" },
      derivation: (forced ? "this verse-ending alif in the specified sūrah is read with taqlīl" : `this alif of yāʾ origin is read with the selected ${selected} wajh`) +
        (countEvidence ? "; under the preferred later Madinan count this is not a verse ending, so both fatḥ and taqlīl are transmitted" : ""),
      citation: { text: "shatibiyyah", lines: context === "waqf" ? [291, 292, 314, 335, 336] : [291, 292, 314] },
      waqfDependent: context === "waqf", confidence: "certain",
      wajh: { selected, options }, tahrirat: countEvidence ? `${TAHRIRAT_SOURCE}; ${countEvidence}` : TAHRIRAT_SOURCE,
      ...(context === "waqf" ? { appliesIn: "waqf" as const } : {}),
    });
  }
  // The transmitted readings are wider than the options compatible with a
  // caller's current choices. Keep the two concepts separate, as in the
  // shared Warsh transmitted-readings metadata.
  return out.map(annotation => annotation.rule !== "dhawat-al-ya" ? annotation : ({ ...annotation, transmittedReadings: [
    { reading: "fath", source: { work: "shatibiyyah", lines: annotation.citation.lines },
      conditions: "al-Qāḍī pairs fatḥ with badal 2 or 6; verse-count disagreements are noted where relevant" },
    { reading: "taqlil", source: { work: "shatibiyyah", lines: annotation.citation.lines },
      conditions: "al-Qāḍī pairs taqlīl with badal 4 or 6; verse-count disagreements are noted where relevant" },
  ] }));
}
