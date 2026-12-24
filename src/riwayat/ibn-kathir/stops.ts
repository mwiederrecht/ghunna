import { consonants, lexicalForm, type Transmitter } from "./lexical.js";

export interface StopRuling {
  readonly id: string;
  readonly poemLines: readonly number[];
  readonly note: string;
  readonly bazzi: readonly string[];
  readonly qunbul: readonly string[];
}
const both = (id: string, poemLines: readonly number[], ways: readonly string[], note: string): StopRuling => ({ id, poemLines, note, bazzi: ways, qunbul: ways });
const apart = (id: string, poemLines: readonly number[], bazzi: readonly string[], qunbul: readonly string[], note: string): StopRuling => ({ id, poemLines, note, bazzi, qunbul });

/** Shāṭibiyyah 365–386 and the stops named in the farsh, with al-Wāfī.
 * Ways stand in order of preference. */
export const STOPS = {
  performance: both("performance", [365, 367, 368, 369, 370, 371, 372, 373, 374, 375], ["sukun", "rawm-on-kasra-or-damma", "ishmam-on-damma"],
    "Neither rawm nor ishmām on the feminine hāʾ (also where it is written as tāʾ and stopped as hāʾ), the plural mīm or a helping vowel. On the hāʾ of the pronoun one school forbids them after ḍammah, kasrah, wāw and yāʾ, the other allows them."),
  script: both("script", [376, 377], ["follow-rasm"], "Accepted practice for Ibn Kathīr at a testing or forced stop, unless a ruling below differs."),
  openTa: both("open-ta", [378], ["ha"], "The feminine hāʾ written as open tāʾ. A word read as a plural and the words of 379 keep tāʾ."),
  hayhat: apart("hayhat", [379], ["ha"], ["ta"], "Both words in al-Muʾminūn."),
  lat: both("lat-mardat-dhat-walat", [379], ["ta"], "Al-Lāt, marḍāt, dhāta bahjah and wa-lāta."),
  yaAbat: both("ya-abat", [380], ["ha"], "Wherever it occurs."),
  kaain: both("kaain", [380], ["nun"], "With wāw or fāʾ."),
  maLam: both("ma-lam", [381], ["lam", "ma"], "In al-Nisāʾ, al-Kahf, al-Furqān and al-Maʿārij. The poem gives the lām. Al-Wāfī quotes al-Nashr for either. Start again from the whole expression."),
  ayyuha: both("ayyuha", [382, 383], ["ha-without-alif"], "The short spellings in al-Nūr, al-Zukhruf and al-Raḥmān. Joined, the hāʾ has fatḥah."),
  waykaanna: both("waykaanna", [384], ["whole-word"], "Both words in al-Qaṣaṣ."),
  ayyanMa: both("ayyan-ma", [385], ["ma", "ayyan"], "In al-Isrāʾ. The poem gives mā. Al-Wāfī quotes al-Nashr for either."),
  wadAlNaml: both("wad-alnaml", [385], ["no-ya"], "Wādi l-namli."),
  interrogativeMa: apart("interrogative-ma", [386], ["added-ha", "no-added-ha"], ["no-added-ha"], "Fīma, mimma, ʿamma, lima and bima, also after a conjunction (al-Taysīr 1:61)."),
  fourWithYa: both("hadin-walin-waqin-baqin", [794], ["ya"], "Hādin, wālin, wāqin and bāqin wherever they occur (al-Taysīr 1:132), with tanwīn in connection."),
} as const satisfies Record<string, StopRuling>;

/** The stop on a lexical reading, where the word alone settles it. The caller
 * says whether an open tāʾ is the feminine singular ending in the reading. */
export function lexicalStop(reader: Transmitter, word: string, feminineOpenTa = false) {
  const key = lexicalForm(word), stem = consonants(key);
  const stop = (ruling: StopRuling) => ({ id: ruling.id, poemLines: ruling.poemLines, ways: ruling[reader] });
  if (/^(?:[وف]َ)?(?:فِيمَ|مِمَّ|عَمَّ|لِمَ|بِمَ)$/u.test(key.normalize("NFC"))) return stop(STOPS.interrogativeMa);
  if (/^(?:هَاد|وَال|وَاق|بَاق)[\u064d\u0656]$/u.test(key)) return stop(STOPS.fourWithYa);
  if (stem === "هيهات") return stop(STOPS.hayhat);
  if (stem === "يأبت") return stop(STOPS.yaAbat);
  if (/^(?:[وف]?ٱللت|[وف]?مرضات|[وف]?ذات|ولات)$/u.test(stem)) return stop(STOPS.lat);
  if (feminineOpenTa && stem.endsWith("ت")) return stop(STOPS.openTa);
  return undefined;
}

/** Words that change at a stop in more than the last vowel. In connection
 * the farsh table gives them. Forms are lexical, preferred first, sites Kūfan. A stop form still has its last
 * vowel or tanwīn: the ordinary stop drops the one and makes the other an
 * alif. */
export interface StopForm {
  readonly sites: string;
  readonly poemLines: readonly number[];
  readonly bazzi: readonly string[];
  readonly qunbul: readonly string[];
  /** Which option chooses, where a transmitter has two ways. */
  readonly option?: "salsilaStop" | "yunadiStop";
}
const form = (sites: string, poemLines: readonly number[], bazzi: readonly string[], qunbul: readonly string[] = bazzi, option?: StopForm["option"]): StopForm =>
  ({ sites, poemLines, bazzi, qunbul, ...(option ? { option } : {}) });
export const STOP_FORMS: readonly StopForm[] = [
  form("18:38:0", [839], ["لَٰكِنَّا"]),
  form("33:10:15", [969], ["ٱلظُّنُونَا"]),
  form("33:66:10", [969], ["ٱلرَّسُولَا"]),
  form("33:67:7", [969], ["ٱلسَّبِيلَا"]),
  form("76:4:3", [1093, 1094], ["سَلَٰسِلَ", "سَلَٰسِلَا"], ["سَلَٰسِلَ"], "salsilaStop"),
  form("76:15:7", [1094], ["قَوَارِيرٗا"]),
  form("76:16:0", [1095], ["قَوَارِيرَ"]),
  form("27:81:2", [942], ["بِهَٰدِي"]),
  form("30:53:2", [942], ["بِهَٰدِ"]),
  form("50:41:2", [1045], ["يُنَادِي", "يُنَادِ"], undefined, "yunadiStop"),
];
const stopSites = new Map(STOP_FORMS.flatMap((entry) => entry.sites.split(" ").map((site) => [site, entry] as const)));
/** Looked up by the engine. The test on idle rows takes entries out. */
export const STOP_SITES = stopSites;
/** 378 and 380: feminine tāʾs written open that the shared list does not
 * hold, because the singular there is a word reading, and ghayābat. */
export const OPEN_TA_SITES = new Set(["12:7:5", "12:10:8", "12:15:7", "29:50:4", "35:40:23", "41:47:7"]);
/** 379: al-Bazzī alone stops on hayhāt as hāʾ. */
export const HAYHAT_SITES = new Set(["23:36:0", "23:36:1"]);

/** A stopped rāʾ whose kasrah is that of a verb with a lost yāʾ. Al-Nashr
 * 2:110–111: an-i sri, with the nūn joined by kasrah, is light on either
 * view. In fa-sri the light rāʾ keeps the kasrah of the verb in mind and the
 * heavy one the passing sukūn; al-Nashr calls the light one the better in the
 * like of it, yasr. */
export const RA_STOP_SITES = new Map<string, readonly ("tarqiq" | "tafkhim")[]>([
  ["20:77:5", ["tarqiq"]], ["26:52:4", ["tarqiq"]],
  ["11:81:8", ["tarqiq", "tafkhim"]], ["15:65:0", ["tarqiq", "tafkhim"]], ["44:23:0", ["tarqiq", "tafkhim"]],
]);

/** 521: the final alif of anā is silent in connection before every hamzah of
 * separation and sounds at a stop. */
export const ANA = { poemLines: [521], joined: "no-alif", stop: "alif" } as const;
