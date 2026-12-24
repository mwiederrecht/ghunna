import type { Transmitter } from "./lexical.js";

/** Al-Bazzī's doubled tāʾ, Shāṭibiyyah 526–535. Sites are Kūfan
 * surah:verse:word. `before` names the sound the tāʾ joins, as it stands
 * before the doubling. */
type Before = "long" | "moving" | "sakin" | "tanwin" | "sila" | "fa" | "lam";
export interface DoubledTa { readonly site: string; readonly poemLines: readonly [number]; readonly before: Before; readonly phrase: string }
const ta = (site: string, line: number, before: Before, phrase: string): DoubledTa => ({ site, poemLines: [line], before, phrase });

export const DOUBLED_TA: readonly DoubledTa[] = [
  ta("2:267:14", 526, "long", "la tayammamu al-khabith"),
  ta("4:97:2", 526, "moving", "inna alladhina tawaffahum al-malaika"),
  ta("3:103:5", 527, "long", "wa-la tafarraqu"),
  ta("6:153:8", 527, "fa", "fatafarraqa bikum"),
  ta("5:2:42", 528, "long", "wa-la taawanu ala al-ithm"),
  ta("7:117:8", 528, "moving", "fa-idha hiya talqaf"),
  ta("26:45:5", 528, "moving", "fa-idha hiya talqaf"),
  ta("20:69:4", 528, "moving", "talqaf ma sanau"),
  ta("15:8:1", 529, "long", "ma tanazzal al-malaika"),
  ta("26:221:4", 529, "sakin", "ala man tanazzal al-shayatin"),
  ta("26:222:0", 529, "moving", "tanazzal ala kulli affak"),
  ta("97:4:0", 529, "tanwin", "tanazzal al-malaika"),
  ta("37:25:3", 529, "long", "ma lakum la tanasarun"),
  ta("92:14:2", 529, "tanwin", "naran talazza"),
  ta("24:15:1", 529, "sakin", "idh talaqqawnahu"),
  ta("11:105:3", 530, "long", "la takallam nafs"),
  ta("11:3:18", 530, "sakin", "wa-in tawallaw fa-inni akhafu alaykum"),
  ta("11:57:1", 530, "sakin", "fa-in tawallaw faqad ablaghtukum"),
  ta("24:54:6", 530, "sakin", "fa-in tawallaw fa-innama alayhi"),
  ta("60:9:15", 530, "sakin", "zaharoo ala ikhrajikum an tawallawhum"),
  ta("8:20:7", 530, "long", "wa-la tawallaw anhu"),
  ta("8:46:4", 531, "long", "wa-la tanazau fatafshalu"),
  ta("33:33:4", 531, "long", "wa-la tabarrajna tabarruj"),
  ta("33:52:8", 531, "sakin", "wa-la an tabaddala bihinna"),
  ta("9:52:2", 532, "sakin", "qul hal tarabbasuna bina"),
  ta("67:8:1", 533, "moving", "takadu tamayyazu"),
  ta("68:38:4", 533, "long", "inna lakum fihi lama takhayyarun"),
  ta("80:10:2", 533, "sila", "fa-anta anhu talahha"),
  ta("49:13:10", 534, "lam", "li-taarafu"),
  ta("49:11:26", 534, "long", "wa-la tanabazu bil-alqab"),
  ta("49:12:12", 534, "long", "wa-la tajassasu"),
];
export const DOUBLED_TA_SITES = new Map(DOUBLED_TA.map(entry => [entry.site, entry]));

/** The doubling belongs to connection: a start on the tāʾ itself is single.
 * An attached fāʾ or lām is a connection of its own, so fa-ttafarraqa and
 * li-ttaʿārafū stay double at a fresh start (Ghayth al-Nafʿ 1:551).
 * A long vowel or the link of the hāʾ before the tāʾ stays and takes six
 * counts. A sākin or tanwīn stays sākin, two sākins meeting (532).
 * Al-Wāfī on 526–535. Al-Nashr 2:232 reports al-Jaʿbarī's kasrah on that
 * sākin and rejects it. */
export function doubledTa(reader: Transmitter, site: string, fresh: boolean) {
  const entry = DOUBLED_TA_SITES.get(site);
  if (reader !== "bazzi" || !entry) return;
  const attached = entry.before === "fa" || entry.before === "lam";
  if (fresh && !attached) return;
  return {
    poemLines: entry.poemLines,
    /** The tāʾ is the second letter where fāʾ or lām is attached. */
    letter: attached ? 1 : 0,
    precedingCounts: entry.before === "long" || entry.before === "sila" ? 6 : undefined,
    keepsSukun: entry.before === "sakin" || entry.before === "tanwin",
    keepsLink: entry.before === "sila",
  } as const;
}

/** 535 reports two ways for al-Bazzī here. Al-Wāfī: the doubling is outside
 * the ways of the poem and of al-Taysīr, so read a single tāʾ. */
export const DISPUTED_TA = [
  { site: "3:143:2", poemLines: [535], phrase: "kuntum tamannawna", reading: "single", outsideTheRoute: "doubled" },
  { site: "56:65:5", poemLines: [535], phrase: "fa-zaltum tafakkahuna", reading: "single", outsideTheRoute: "doubled" },
] as const;
