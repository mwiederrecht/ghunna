import type { Annotation } from "../../annotation.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, LAM, SAD, SMALL_WAW, SMALL_YEH, TAH, YEH, ZAH } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { isSakin, type Letter, type TokenizedVerse } from "../../tokenizer.js";
import { availableDhawat, TAHRIRAT_SOURCE, warshChoices } from "./tahrirat.js";
import { RHYME_SURAHS } from "./dhawat.js";

/** The two independently transmitted optional lām classes in Wāfī 361–362. */
export function optionalLamRules(verse: TokenizedVerse, opts: AnnotateOptions): Annotation[] {
  const separated = opts.riwayah?.lamAlifSeparated ?? "taghliz";
  const atStop = opts.riwayah?.lamStop ?? "taghliz";
  if (separated !== "taghliz" && separated !== "tarqiq") throw new RangeError("lamAlifSeparated must be taghliz or tarqiq");
  if (atStop !== "taghliz" && atStop !== "tarqiq") throw new RangeError("lamStop must be taghliz or tarqiq");
  const chars = [...verse.text];
  const out: Annotation[] = [];
  const choices = warshChoices(opts.riwayah);
  const emit = (lam: Letter, selected: "taghliz" | "tarqiq", derivation: string, waqfDependent: boolean,
    options: string[], appliesIn?: "wasl" | "waqf", lines: number[] = [361, 362]) => {
    const name = selected === "taghliz"
      ? { arabic: "تغليظ اللام", transliteration: "taghlīẓ al-lām", english: "heavy lām" }
      : { arabic: "ترقيق اللام", transliteration: "tarqīq al-lām", english: "light lām" };
    out.push({ rule: selected === "taghliz" ? "lam-taghliz" : "lam-tarqiq", name,
      range: [lam.start, lam.end], trigger: { letters: chars.slice(lam.start, lam.end).join(""), description: name.english },
      derivation, citation: { text: "shatibiyyah", lines }, waqfDependent,
      confidence: "certain", wajh: { selected, options },
      ...(appliesIn ? { appliesIn } : {}) });
  };
  for (const word of verse.words) {
    const letters = word.letters;
    const skeleton = letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base))
      .map((l) => String.fromCodePoint(l.base)).join("");
    if (["مصلى", "يصليها", "ويصلى", "يصلى", "تصلى", "سيصلى", "صلى", "فصلى"].includes(skeleton)) {
      const index = letters.findIndex((l, i) => l.base === LAM && letters[i - 1]?.base === SAD);
      const lam = letters[index];
      const seat = letters[index + 1];
      const dagger = letters[index + 2];
      if (lam && seat && [YEH, ALEF_MAKSURA].includes(seat.base) &&
          (lam.vowel === "fatha" || (lam.vowel === null && lam.shadda))) {
        const tanwin = seat.tanwin === "fath" || lam.tanwin === "fath"; // written on either letter
        const stopOnly = tanwin || dagger?.base !== DAGGER_ALIF;
        const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
        const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
        const lastWord = word.index === verse.words.length - 1;
        const head = lastWord && !!opts.verseRef && RHYME_SURAHS.has(opts.verseRef.surah) && !tanwin;
        if (stopOnly && !stopped) emit(lam, "taghliz", "in connection the alif is omitted before tanwīn or the next sākin; the open lām after ṣād is heavy", true, ["taghliz"], both ? "wasl" : undefined, [359, 360]);
        if ((!stopOnly || stopped || both) && (!lastWord || !!opts.verseRef || tanwin)) {
          const selected = head || choices.dhawat === "taqlil" ? "tarqiq" : "taghliz";
          const options = head ? ["tarqiq"] : availableDhawat(choices).map((x) => x === "fath" ? "taghliz" : "tarqiq");
          const context = stopOnly && both ? "waqf" as const : undefined;
          emit(lam, selected, head ? "at this verse ending taqlīl of the alif requires a light lām" :
            "fatḥ of this yāʾ-derived alif accompanies heavy lām; taqlīl accompanies light lām. Both readings are transmitted; al-Qāḍī pairs them with badal, and stricterTahrirat: false lifts that pairing", stopOnly, options, context);
          if (!head) {
            const name = { arabic: "فتح وتقليل ذوات الياء", transliteration: "fatḥ wa-taqlīl dhawāt al-yāʾ", english: "fatḥ and taqlīl of yāʾ-derived alif" };
            out.push({ rule: "dhawat-al-ya", name, range: [lam.start, (dagger?.base === DAGGER_ALIF ? dagger : seat).end],
              trigger: { letters: chars.slice(lam.start, (dagger?.base === DAGGER_ALIF ? dagger : seat).end).join(""), description: name.english },
              derivation: "both fatḥ with heavy lām and taqlīl with light lām are transmitted; al-Qāḍī pairs them with badal, and stricterTahrirat: false lifts that pairing",
              citation: { text: "shatibiyyah", lines: [361, 362] }, waqfDependent: stopOnly, confidence: "certain",
              wajh: { selected: choices.dhawat, options: availableDhawat(choices) }, tahrirat: TAHRIRAT_SOURCE,
              ...(context ? { appliesIn: context } : {}) });
          }
        }
      }
    }
    if (["فصالا", "يصلحا", "طال", "فطال", "افطال"].includes(skeleton)) {
      for (let i = 0; i + 2 < letters.length; i++) {
        const before = letters[i]!, alif = letters[i + 1]!, lam = letters[i + 2]!;
        const tanwinAlif = letters[i + 3];
        if (![SAD, TAH].includes(before.base) || before.vowel !== "fatha" ||
            ![ALEF, DAGGER_ALIF].includes(alif.base) || lam.base !== LAM ||
            !(lam.vowel === "fatha" || (lam.vowel === null && tanwinAlif?.base === ALEF && tanwinAlif.tanwin === "fath"))) continue;
        emit(lam, separated, "the lām in ṭāla, fiṣālan or yaṣṣālaḥā is separated from ṭāʾ or ṣād by alif and has both transmitted weights", false, ["taghliz", "tarqiq"]);
      }
    }
    const lam = letters.at(-1), before = letters.at(-2);
    if (!lam || !before || lam.base !== LAM || lam.vowel !== "fatha" ||
        ![SAD, TAH, ZAH].includes(before.base) || !(before.vowel === "fatha" || isSakin(before))) continue;
    const stopped = opts.stopAt === word.index || (word.index === verse.words.length - 1 && opts.mode === "stop");
    const both = word.index === verse.words.length - 1 && opts.mode === "both" && opts.stopAt !== word.index;
    if (stopped || both) emit(lam, atStop, "at a stop the originally open lām after ṣād, ṭāʾ or ẓāʾ has both transmitted weights", true, ["taghliz", "tarqiq"], both ? "waqf" : undefined);
    if (!stopped) emit(lam, "taghliz", "the open lām directly follows open or sākin ṣād, ṭāʾ or ẓāʾ in connected recitation", true, ["taghliz"], both ? "wasl" : undefined, [359, 360]);
  }
  return out;
}
