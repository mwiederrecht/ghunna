import type { Annotation } from "../../annotation.js";
import { DAGGER_ALIF, HAMZA, HAMZA_FAMILY, SEEN, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import { RULE_META } from "../../rules/meta.js";
import type { TokenizedVerse } from "../../tokenizer.js";
import { availableBadal, type Choices } from "./tahrirat.js";

/** The al-Budūr transmission for the two interrogative āl-āna words.
 * At a stop the second vowel takes the independent ʿāriḍ lengths. */
export function interrogativeAlanReadings(
  method: "ibdal" | "tashil", firstLength: 2 | 4 | 6,
  badalPolicy: "qasr-only" | "three-lengths", choices: Choices, stopped: boolean,
) {
  const badalLength = badalPolicy === "qasr-only" ? 2 : choices.badal;
  const shortIbdal = method === "ibdal" && firstLength === 2;
  if (!stopped && shortIbdal && badalLength !== 2) {
    throw new RangeError("al-Qāḍī, al-Budūr: āl-āna two-count ibdāl requires two counts on the following vowel in connection");
  }
  const firstOptions = !stopped && badalLength !== 2 ? ["ibdal-6", "tashil"] : ["ibdal-2", "ibdal-6", "tashil"];
  const secondOptions = ["qasr-only: 2 ḥarakāt", ...availableBadal(choices)
    .filter(n => !shortIbdal || n === 2).map(n => `three-lengths: ${n} ḥarakāt`)];
  return { badalLength, firstOptions, secondOptions };
}

/** Lexically specified forms whose original vowel or yāʾ seat is implicit. */
export function specialMadd(verse: TokenizedVerse): Annotation[] {
  const chars = [...verse.text], out: Annotation[] = [];
  for (const word of verse.words) {
    const letters = word.letters;
    const skeleton = letters.filter((l) => ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)).map((l) => String.fromCodePoint(l.base)).join("");
    if (skeleton.endsWith("السوأى")) {
      for (let i = 1; i + 1 < letters.length; i++) {
        const waw = letters[i]!, hamza = letters[i + 1]!;
        if (waw.base !== WAW || letters[i - 1]!.vowel !== "damma" || !HAMZA_FAMILY.has(hamza.base)) continue;
        const meta = RULE_META["madd-muttasil"];
        out.push({ rule: "madd-muttasil", name: meta.name, range: [waw.start, hamza.end],
          trigger: { letters: chars.slice(waw.start, waw.end).join(""), description: meta.name.english },
          derivation: "the long wāw in al-sūʾā precedes an original open hamzah in the same word",
          citation: { text: "shatibiyyah", lines: [168, 170] }, waqfDependent: false, confidence: "certain", counts: 6 });
      }
    }
    const sie = skeleton === "سيء" || skeleton === "سءت";
    const yehSeat = /(?:البرءة|خطءتي)$/u.test(skeleton);
    if (!sie && !yehSeat) continue;
    if (sie) {
      const seen = letters[0]!;
      if (seen.base !== SEEN) continue;
      const name = { arabic: "إشمام كسر السين ضمًا", transliteration: "ishmām kasr al-sīn ḍamman", english: "mixed vowel in sīʾa and sīʾat" };
      out.push({ rule: "ishmam-vowel", name, range: [seen.start, seen.end],
        trigger: { letters: chars.slice(seen.start, seen.end).join(""), description: name.english },
        derivation: "Nāfiʿ reads the first vowel of the verbs sīʾa and sīʾat as a blend of ḍammah and kasrah",
        citation: { text: "shatibiyyah", lines: [447, 448] }, waqfDependent: false, confidence: "certain" });
    }
    let madd = letters.find((l, i) => l.base === YEH && letters[i + 1]?.base === HAMZA);
    let hamza = madd ? letters[letters.indexOf(madd) + 1] : undefined;
    if (!madd) {
      hamza = letters.find((l) => l.base === HAMZA && ["ي", "ے"].includes(chars[l.start] ?? ""));
      madd = hamza; // the KFGQPC hamzah is encoded on the written madd-yāʾ seat
    }
    if (!madd || !hamza) continue;
    const meta = RULE_META["madd-muttasil"];
    out.push({ rule: "madd-muttasil", name: meta.name, range: [madd.start, hamza.end],
      trigger: { letters: chars.slice(madd.start, madd.end).join(""), description: meta.name.english },
      derivation: "the written yāʾ in this lexical form is a madd letter followed by hamzah in the same word",
      citation: { text: "shatibiyyah", lines: [168, 170] }, waqfDependent: false, confidence: "certain", counts: 6 });
  }
  return out;
}
