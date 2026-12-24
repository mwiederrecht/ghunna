import { AIN, ALEF_MAKSURA, DAL, FEH, HAH, HAMZA_FAMILY, HAMZAT_WASL, HEH, ALEF, KAF, LAM, MEEM, NOON, QAF, TEH, THAL, WAW, YEH, BEH, DAGGER_ALIF } from "../../chars.js";
import { tokenize } from "../../tokenizer.js";
import type { ReadingPosition } from "./reading-input.js";
import { isLinkingSakinParticle, isNounInOpenTa } from "./linking-sakin.js";

/* Al-Wāfī on Shāṭibiyyah 373: a vowel which is only there because the next
 * word begins with a sākin (qul-i llāhumma, lam yakun-i lladhīna, wa-ʿaṣaw-u
 * r-rasūl) admits no rawm and no ishmām. The final letter is sākin by itself,
 * and a stop shows it so. */

/** Verbs of the text whose jussive or imperative ends on a sound letter.
 * Verbs with a dropped final yāʾ (yattaqi, yaʿṣi) keep a vowel of their own
 * and are not here. Initial wa-, fa- and the li- of command are left out. */
const VERBS = "أَقِمِ أَنذِرِ اتْرُكِ اذْكُرِ اسْتَغْفِرِ ادْخُلِ ارْجِعِ اصْنَعِ اصْفَحِ اعْبُدِ اقْصُصِ اسْأَلِ سْأَلِ سَلِ بَشِّرِ جَاهِدِ حَرِّضِ خُذِ رَتِّلِ سَبِّحِ قُمِ ذَرِ مَهِّلِ " +
  "تَتَّبِعِ نَتَّبِعِ تُدْخِلِ تَزِدِ تَطْرُدِ تُطِعِ يُطِعِ تَعْبُدِ نَجْعَلِ يَجْعَلِ نُهْلِكِ يَيْأَسِ يَايْأَسِ يَايَسِ يَتَبَدَّلِ يَتَّخِذِ يَجِدِ يُحَادِدِ يَدْخُلِ يُذْكَرِ يُرِدِ يُرْسِلِ يَرْفَعِ " +
  "يَسْتَغْفِرِ يَسْتَمِعِ يُسْكِنِ يَشَأِ يُشَاقِّ يُشَاقِقِ يُضْلِلِ يَعْلَمِ يَفْتَحِ يَفْسَحِ يَكُنِ يَلْعَنِ يُهِنِ يُوَفِّقِ يَتَنَافَسِ يَتَوَكَّلِ يَحْذَرِ يَعْمَلِ يَنْظُرِ يُمْلِلِ يَسْتَعْفِفِ";
type Letter = Pick<ReadingPosition, "base" | "vowel" | "shadda">;
const alif = (base: number) => base === DAGGER_ALIF || base === HAMZAT_WASL ? ALEF : base;
/** Letters, vowels and doubling, without the seats and forms of one print. */
const key = (word: readonly Letter[]) => word.map((p, i) => HAMZA_FAMILY.has(p.base) ? `ء${p.vowel ?? ""}` :
  `${String.fromCodePoint(alif(p.base))}${i === 0 && alif(p.base) === ALEF ? "" : p.vowel ?? ""}${p.shadda && i > 0 ? "*" : ""}`).join(" ");
const STRONG_VERBS = new Set(tokenize(VERBS, { profile: "kfgqpc" }).words.map((word) => key(word.letters)));

const PARTICLES: readonly (readonly number[])[] = [
  [AIN, NOON], [MEEM, NOON], [MEEM, MEEM, NOON], [-1, NOON], [-1, MEEM], [-1, THAL], [BEH, LAM], [HEH, LAM], [QAF, LAM], [QAF, DAL],
  [LAM, KAF, NOON], [LAM, -1, NOON], [LAM, QAF, DAL], [-1, FEH, MEEM, NOON],
];
/** The plural mīm of -hum, -kum and -tum. In yaḥkumu and naktumu the letters
 * before the mīm belong to the root. */
function isMovedPluralMim(word: readonly ReadingPosition[]): boolean {
  const mim = word.at(-1)!, suffix = word.at(-2)!, before = word.at(-3);
  if (mim.base !== MEEM || mim.shadda || suffix.shadda && ![TEH, KAF].includes(suffix.base)) return false;
  if (suffix.base === HEH) return suffix.vowel === "damma" || suffix.vowel === "kasra";
  if (suffix.vowel !== "damma" || !before) return false;
  // Hāʾumu qraʾū (69:19).
  if (HAMZA_FAMILY.has(suffix.base)) return [ALEF, DAGGER_ALIF].includes(before.base) && word.at(-4)?.base === HEH;
  if (suffix.base === KAF) return !(before.base === HAH && !before.vowel);
  const ktm = before.base === KAF && !before.vowel && [YEH, TEH, NOON].includes(word.at(-4)?.base ?? 0);
  return suffix.base === TEH && !ktm;
}

/** Is the final vowel, before hamzat al-waṣl, one of the junction only? */
export function isJunctionVowel(word: readonly ReadingPosition[]): boolean {
  const last = word.at(-1), before = word.at(-2);
  const sounded = last?.base === ALEF && !last.vowel && !last.tanwin && before?.base === WAW ? word.slice(0, -1) : word;
  const end = sounded.at(-1), prior = sounded.at(-2);
  if (!end || !prior || end.tanwin || end.vowel !== "kasra" && end.vowel !== "damma") return false;
  // Aw, law, the plural in ishtaraw, and the dual yāʾ in yaday, thuluthay.
  if ([WAW, YEH, ALEF_MAKSURA].includes(end.base) && !end.shadda && prior.vowel === "fatha") return true;
  const bases = sounded.map((p) => HAMZA_FAMILY.has(p.base) ? -1 : p.base);
  if (end.base === TEH && prior.vowel === "fatha" && !end.shadda) return !isNounInOpenTa(sounded);
  if (isLinkingSakinParticle(sounded) || isMovedPluralMim(sounded)) return true;
  if (end.vowel !== "kasra") return false;
  const consonants = bases.filter((base) => base !== DAGGER_ALIF);
  for (let from = 0; from <= 2 && from < sounded.length; from++) {
    if (from && !([WAW, FEH, LAM, BEH].includes(consonants[from - 1]!) && (sounded[from - 1]!.vowel || sounded[from - 1]!.base === LAM))) break;
    const stem = consonants.slice(from);
    if (PARTICLES.some((particle) => particle.length === stem.length && particle.every((base, i) => base === stem[i]))) return !end.shadda;
    const verb = sounded.slice(from);
    if (STRONG_VERBS.has(key(verb))) return true;
  }
  return false;
}
/** The tanwīn of yawmaʾidhin and ḥīnaʾidhin stands for a dropped clause on a
 * dhāl which is sākin by itself (al-Nashr on rawm; al-Wāfī on 373). */
export function isYawmaidhin(word: readonly ReadingPosition[]): boolean {
  const [a, b, c, hamza, dhal] = word.slice(-5);
  return !!dhal && dhal.base === THAL && dhal.tanwin === "kasr" && !!hamza && HAMZA_FAMILY.has(hamza.base) && hamza.vowel === "kasra" &&
    (a?.base === YEH && b?.base === WAW && c?.base === MEEM || a?.base === HAH && b?.base === YEH && c?.base === NOON);
}

/** Yuḥyī, nuḥyī, muḥyī written with one yāʾ before a sākin. The second was
 * left out of the writing only because two alike would meet, and all stop on
 * it (al-Nashr, last notes on stopping by the writing). Not in waḥyi. */
export function endsInUnwrittenYa(word: readonly ReadingPosition[]): boolean {
  const last = word.at(-1), before = word.at(-2), earlier = word.at(-3);
  return !!last && [YEH, ALEF_MAKSURA].includes(last.base) && last.vowel === "kasra" && !last.shadda && before?.base === HAH && !before.vowel && !before.shadda && !!earlier && earlier.base !== WAW;
}
