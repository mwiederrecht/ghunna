import type { RiwayahParams } from "../../riwayah.js";
import type { Transmitter } from "./lexical.js";
import { LENGTHS } from "./lengths.js";

/** The options of both transmitters, the preferred way first. A list of one
 * holds a rule that this recitation reads in one way only. Asking for
 * anything else is refused with the reason. */
type Allowed = readonly (string | number)[];
interface Option { readonly bazzi: Allowed; readonly qunbul: Allowed; readonly poemLines: readonly number[]; readonly why: string }
const both = (ways: Allowed, poemLines: readonly number[], why: string): Option => ({ bazzi: ways, qunbul: ways, poemLines, why });

export const OPTIONS = {
  maddMunfasil: both(LENGTHS.munfasil.counts, LENGTHS.munfasil.poemLines, "Ibn Kathīr shortens the separated madd, which has no other length"),
  maddMuttasil: both(LENGTHS.muttasil.counts, LENGTHS.muttasil.poemLines, "the connected madd has four counts"),
  // Al-Nashr 1:360: six for who counts the sukūn of the stop and lengthens
  // al-kitāb there, four for who does not and stops on it short.
  maddMuttasilStop: both([6, 4], [168, 176], "a final hamzah takes six counts at a stop for the added sukūn, or keeps four"),
  maddLazim: both(LENGTHS.lazim.counts, LENGTHS.lazim.poemLines, "the madd before a fixed sukūn has six counts"),
  maddArid: both(LENGTHS.arid.counts, LENGTHS.arid.poemLines, "the madd before a sukūn of stopping has six, four or two counts"),
  maddLinStop: both([6, 4, "qasr"], LENGTHS.linAtStop.poemLines, "the soft letter before a sukūn of stopping has six, four or two counts"),
  fawatihAyn: both(LENGTHS.ayn.counts, LENGTHS.ayn.poemLines, "the letter ʿayn has six or four counts"),
  openingMimNaql: both(LENGTHS.mimBeforeAllah.counts, LENGTHS.mimBeforeAllah.poemLines, "the opening mīm before the divine Name has six or two counts"),
  doubledNunLin: both(LENGTHS.doubledNunAfterLin.counts, LENGTHS.doubledNunAfterLin.poemLines, "the sākin yāʾ before the doubled nūn has six, four or two counts"),
  maddBadal: both(LENGTHS.badal.counts, LENGTHS.badal.poemLines, "a long vowel after a hamzah has two counts"),
  mimJam: both(["sila"], [111], "Ibn Kathīr links the plural mīm before every letter with a vowel"),
  waslSakinVowel: both(["follow-start"], [495, 496, 497, 498], "a sākin before a connecting hamzah that begins with ḍammah takes ḍammah"),
  feminineOpenTaStop: both(["ha"], [378], "Ibn Kathīr stops on the open feminine tāʾ as hāʾ"),
  surahBoundary: both(["basmalah"], [100], "Ibn Kathīr reads the basmalah between two sūrahs"),
  beforeBaraa: both(["waqf", "sakt", "wasl"], [105, 107], "before Barāʾah there is a stop, a pause or a join, without the basmalah"),
  noonYasin: both(["izhar"], [281], "the nūn of Yā Sīn is clear before the wāw"),
  noonQalam: both(["izhar"], [281], "the nūn of Nūn is clear before the wāw"),
  saadDhikr: both(["izhar"], [282], "the dāl of the letter ṣād is clear before the dhāl"),
  yalhath: both(["izhar"], [284], "Ibn Kathīr reads the thāʾ of yalhath clearly"),
  irkab: { bazzi: ["izhar", "idgham"], qunbul: ["idgham"], poemLines: [284, 285], why: "al-Bazzī has both ways in irkab maʿanā, Qunbul merges" },
  nakhluqkum: both(["complete", "partial"], [139, 140], "the qāf merges completely or keeps its elevation"),
  maliyahHa: both(["sakt", "idgham"], [276], "the hāʾ of māliyah is clear by a light pause, or merges"),
  taamanna: both(["ishmam", "ikhtilas"], [773, 774], "taʾmannā has ishmām or a shortened ḍammah"),
  interrogativeWasl: both(["ibdal", "tashil"], [192, 193, 194], "the article after a question is an alif of six counts or a softened hamzah"),
  differentHamzaDammKasr: both(["ibdal", "tashil"], [211, 212], "ḍammah then kasrah has a wāw or a softened hamzah"),
  // Two hamzahs of one vowel. Al-Bazzī changes the first, Qunbul the second.
  maddBeforeChangedHamza: { bazzi: [2, 4], qunbul: [], poemLines: [208], why: "only al-Bazzī changes the first of two hamzahs, with two or four counts before it" },
  suiIlla: { bazzi: ["ibdal-idgham", "tashil"], qunbul: [], poemLines: [204, 205], why: "only al-Bazzī changes the first hamzah of bi-s-sūʾi illā" },
  doubleHamzaWords: { bazzi: [], qunbul: ["tashil", "ibdal"], poemLines: [206], why: "only Qunbul changes the second of two hamzahs with one vowel" },
  sameHamzaMovingSakin: { bazzi: [], qunbul: [6, 2], poemLines: [206, 207], why: "only Qunbul replaces the second hamzah by a long vowel" },
  jaaAlHamza: { bazzi: [], qunbul: ["tashil", "ibdal-2", "ibdal-6"], poemLines: [206, 207], why: "only Qunbul changes the second hamzah of jāʾa āla" },
  allaiWasl: { bazzi: ["ibdal-6", "tashil-4", "tashil-2"], qunbul: [], poemLines: [965, 966], why: "only al-Bazzī changes the hamzah of al-lāʾī, with a sākin yāʾ after six counts or softened after four or two" },
  allaiStop: { bazzi: ["ibdal-6", "rawm-tashil-4", "rawm-tashil-2"], qunbul: [], poemLines: [965, 966], why: "only al-Bazzī changes the hamzah of al-lāʾī at a stop, with a sākin yāʾ after six counts or softened with rawm after four or two" },
  allaiYaisna: { bazzi: ["izhar", "idgham"], qunbul: [], poemLines: [131], why: "only al-Bazzī has a sākin yāʾ before yaʾisna, clear or merged" },
  laanatakum: { bazzi: ["tashil", "tahqiq"], qunbul: ["tahqiq"], poemLines: [509], why: "al-Bazzī softens the hamzah of la-aʿnatakum or keeps it, Qunbul keeps it" },
  laQasam: { bazzi: ["hadhf", "ithbat"], qunbul: ["hadhf"], poemLines: [744], why: "al-Bazzī reads the lām with or without its alif in Yūnus 16 and al-Qiyāmah 1, Qunbul without it" },
  yayas: { bazzi: ["ibdal", "tahqiq"], qunbul: ["tahqiq"], poemLines: [782], why: "al-Bazzī has an alif before the yāʾ or the hamzah after it, Qunbul the hamzah" },
  suqHamza: { bazzi: [], qunbul: ["hamz", "hamz-waw"], poemLines: [938], why: "only Qunbul reads a hamzah in al-sūq and sūqihi, sākin or with a long wāw" },
  raahuAlaq: { bazzi: ["madd"], qunbul: ["qasr", "madd"], poemLines: [1115], why: "only Qunbul has raʾahu without the alif in al-ʿAlaq" },
  waliyaDin: { bazzi: ["sukun", "fath"], qunbul: ["sukun"], poemLines: [415], why: "al-Bazzī has both ways in wa-liya dīn, Qunbul the sukūn" },
  interrogativeMaStop: { bazzi: ["ha", "no-ha"], qunbul: ["no-ha"], poemLines: [386], why: "only al-Bazzī stops on the shortened mā with an added hāʾ" },
  yunadiStop: both(["ithbat", "hadhf"], [1045], "the stop on yunādi has the yāʾ or leaves it out"),
  wadiStop: { bazzi: ["ithbat"], qunbul: ["ithbat", "hadhf"], poemLines: [427], why: "Qunbul stops on bi-l-wādi with or without the yāʾ, al-Bazzī with it" },
  salsilaStop: { bazzi: ["qasr", "madd"], qunbul: ["qasr"], poemLines: [1093, 1094], why: "al-Bazzī stops on salāsila with the lām or an alif, Qunbul with the lām" },
  // Al-Nashr 2:103: both are sound, the texts for the thin rāʾ are many, and
  // al-Dānī calls it the accepted one.
  raFirq: both(["tarqiq", "tafkhim"], [350, 351], "the rāʾ of firq has both weights"),
  raMisrStop: both(["tafkhim", "tarqiq"], [355, 356, 357], "the rāʾ of Miṣr has both weights at a stop"),
  raQitrStop: both(["tarqiq", "tafkhim"], [355, 356, 357], "the rāʾ of al-qiṭr has both weights at a stop"),
  raZaidahStop: both(["tarqiq", "tafkhim"], [355, 356, 357], "the rāʾ of fa-sri has both weights at a stop"),
  startOnNaqlArticle: both(["hamzat-wasl", "lam"], [226], "a start on al-ismu (49:11) has the hamzah of the article or its lām"),
  stopVowel: both(["sukun", "rawm", "ishmam"], [365, 367, 368, 369], "a stop is made with sukūn, rawm or ishmām"),
  stopHaKinayah: both(["restricted", "allow-all"], [374, 375], "the two approaches to the hāʾ of the pronoun at a stop"),
} as const satisfies Partial<Record<keyof RiwayahParams, Option>>;
export type OptionName = keyof typeof OPTIONS;

export const waysOf = (reader: Transmitter, name: OptionName): Allowed => OPTIONS[name][reader];
/** The chosen way of an option that this transmitter has. */
export function chosen(reader: Transmitter, params: RiwayahParams, name: OptionName): string {
  return String(params[name] ?? OPTIONS[name][reader][0]);
}

const lin = (params: RiwayahParams) => params.maddLinStop === "qasr" ? 2 : params.maddLinStop;
/** The length of a soft letter at a stop: that of the passing madd unless
 * the caller asks for a shorter one. */
export const linStop = (params: RiwayahParams): "qasr" | 4 | 6 => params.maddLinStop ?? (params.maddArid === 2 ? "qasr" : params.maddArid ?? 6);

export function checkOptions(reader: Transmitter, params: RiwayahParams): void {
  for (const name of Object.keys(OPTIONS) as OptionName[]) {
    const value = params[name], ways: Allowed = OPTIONS[name][reader];
    if (value === undefined || ways.includes(value as string | number)) continue;
    throw new RangeError(`${name} cannot be ${JSON.stringify(value)}: ${OPTIONS[name].why} (Shāṭibiyyah ${OPTIONS[name].poemLines.join(", ")})`);
  }
  const soft = lin(params), arid = params.maddArid ?? 6;
  if (params.maddMuttasilStop === 6 && arid === 2) throw new RangeError("maddMuttasilStop 6 does not go with maddArid 2: six counts the sukūn of the stop, two does not (al-Nashr 1:360)");
  if (soft !== undefined && soft > arid) throw new RangeError(`maddLinStop ${soft} does not go with maddArid ${arid}: at a stop the soft letter is never longer than the madd letter (al-Nashr 1:349–350)`);
}
