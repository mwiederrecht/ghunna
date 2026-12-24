import type { Annotation } from "../../annotation.js";
import { ALEF, HAMZA_FAMILY, LAM } from "../../chars.js";
import type { AnnotateOptions } from "../../engine.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { availableBadal, TAHRIRAT_SOURCE, type Choices } from "./tahrirat.js";

/** The explicitly taught lexical contexts in which the second qaṭʿ hamzah
 * changes but its original following madd survives. */
export function changedBadal(verse: TokenizedVerse, opts: AnnotateOptions, choices: Choices): Annotation[] {
  const jaa = opts.riwayah?.jaaAlHamza ?? "ibdal-2";
  if (!["tashil", "ibdal-2", "ibdal-6"].includes(jaa)) throw new RangeError("invalid jaaAlHamza");
  const chars = [...verse.text], out: Annotation[] = [];
  for (let i = 0; i + 1 < verse.words.length; i++) {
    const previous = verse.words[i]!, word = verse.words[i + 1]!, first = previous.letters.at(-1), alif = word.letters[0];
    if (!first || !HAMZA_FAMILY.has(first.base) || !first.vowel || alif?.base !== ALEF) continue;
    const target = tanwinSkeleton(word), previousKey = tanwinSkeleton(previous);
    const followingKey = verse.words[i + 2] ? tanwinSkeleton(verse.words[i + 2]!) : "";
    const jaaAl = previousKey === "جاا" && target === "ال" && word.letters[1]?.base === LAM &&
      ["لوط", "فرعون"].includes(followingKey);
    const changed = first.vowel === "kasra" && ["الهة", "اية"].includes(target) && alif.vowel === "fatha";
    if (!jaaAl && !changed) continue;
    const stopped = opts.stopAt === i;
    const source = jaaAl ? [171, 172, 206, 208] : [171, 172, 209, 210, 211];
    const hamzaName = { arabic: "الهمزتان من كلمتين", transliteration: "hamzatān min kalimatayn", english: "two hamzahs across words" };
    if (!stopped) {
      const selected = jaaAl ? (jaa === "tashil" ? `tashil-${choices.badal}` : jaa) : "ibdal-ya";
      out.push({ rule: "hamzatayn-kalimatayn", name: hamzaName, range: [first.start, alif.end],
        trigger: { letters: chars.slice(first.start, alif.end).join(""), description: hamzaName.english },
        derivation: jaaAl ? "in jāʾa āli the second hamzah is softened or replaced, with the indicated length" :
          "after a kasrah hamzah, the open initial hamzah is replaced by yāʾ in connected recitation",
        citation: { text: "shatibiyyah", lines: source }, waqfDependent: true, confidence: "certain",
        ...(selected === "ibdal-2" ? { counts: 2 } : selected === "ibdal-6" ? { counts: 6 } : {}),
        wajh: { selected, options: jaaAl ? [...availableBadal(choices).map((n) => `tashil-${n}`), "ibdal-2", "ibdal-6"] : ["ibdal-ya"] },
        ...(jaaAl ? { tahrirat: TAHRIRAT_SOURCE } : {}) });
    }
    if (changed || (jaaAl && (stopped || jaa === "tashil"))) {
      const name = { arabic: "مد البدل", transliteration: "madd badal", english: "substitute lengthening" };
      out.push({ rule: "madd-badal", name, range: [alif.start, alif.end],
        trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: name.english },
        derivation: stopped ? "at a fresh start, the original qaṭʿ hamzah and its following badal return" :
          "the original madd after the changed hamzah retains the transmitted badal lengths",
        citation: { text: "shatibiyyah", lines: source }, waqfDependent: true, confidence: "certain", counts: choices.badal,
        wajh: { selected: `${choices.badal} ḥarakāt`, options: availableBadal(choices).map((n) => `${n} ḥarakāt`) }, tahrirat: TAHRIRAT_SOURCE });
    } else if (jaaAl && jaa === "ibdal-2") {
      const meta = RULE_META["madd-tabii"];
      out.push({ rule: "madd-tabii", name: meta.name, range: [alif.start, alif.end],
        trigger: { letters: chars.slice(alif.start, alif.end).join(""), description: meta.name.english },
        derivation: "the short ibdāl reading in jāʾa āli has two counts",
        citation: { text: "shatibiyyah", lines: source }, waqfDependent: true, confidence: "certain", counts: 2 });
    }
  }
  return out;
}
