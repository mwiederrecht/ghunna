/** Shatibiyyah 526–535, al-Wafi. Phrase identifiers distinguish occurrences;
 * these are not matching keys and still need edition-specific word anchors.
 * The doubled ta is connected only; a fresh start uses the single ta.
 * After a long vowel (including ha sila), that vowel is retained for 6 counts;
 * after a consonantal sakin or tanwin, the two sakins are retained in the
 * Shatibi route. Al-Nashr 2:232 cites al-Jabari as permitting kasra but
 * rejects that permission and attributes retention to the poem, al-Dani,
 * and the majority. Do not add a wasl hamza on a fresh start. */
const siteLines = [
  526, 526, 527, 527, 528, 528, 528, 528, 529, 529, 529,
  529, 529, 529, 529, 530, 530, 530, 530, 530, 531, 531,
  531, 531, 532, 533, 533, 533, 534, 534, 534,
] as const;
export const BAZZI_DOUBLED_TA = [
  { surah: 2, phrase: "la tayammamu al-khabith" },
  { surah: 4, phrase: "inna alladhina tawaffahum al-malaika" },
  { surah: 3, phrase: "wa-la tafarraqu" },
  { surah: 6, phrase: "fatafarraqa bikum" },
  { surah: 5, phrase: "wa-la taawanu ala al-ithm" },
  { surah: 7, phrase: "fa-idha hiya talqaf" },
  { surah: 26, phrase: "fa-idha hiya talqaf" },
  { surah: 20, phrase: "talqaf ma sanau" },
  { surah: 15, phrase: "ma tanazzal al-malaika" },
  { surah: 26, phrase: "ala man tanazzal al-shayatin" },
  { surah: 26, phrase: "tanazzal ala kulli affak" },
  { surah: 97, phrase: "tanazzal al-malaika" },
  { surah: 37, phrase: "ma lakum la tanasarun" },
  { surah: 92, phrase: "naran talazza" },
  { surah: 24, phrase: "idh talaqqawnahu" },
  { surah: 11, phrase: "la takallam nafs" },
  { surah: 11, phrase: "wa-in tawallaw fa-inni akhafu alaykum" },
  { surah: 11, phrase: "fa-in tawallaw faqad ablaghtukum" },
  { surah: 24, phrase: "fa-in tawallaw fa-innama alayhi" },
  { surah: 60, phrase: "zaharoo ala ikhrajikum an tawallawhum" },
  { surah: 8, phrase: "wa-la tawallaw anhu" },
  { surah: 8, phrase: "wa-la tanazau fatafshalu" },
  { surah: 33, phrase: "wa-la tabarrajna tabarruj" },
  { surah: 33, phrase: "wa-la an tabaddala bihinna" },
  { surah: 9, phrase: "qul hal tarabbasuna bina" },
  { surah: 67, phrase: "takadu tamayyazu" },
  { surah: 68, phrase: "inna lakum fihi lama takhayyarun" },
  { surah: 80, phrase: "fa-anta anhu talahha" },
  { surah: 49, phrase: "li-taarafu" },
  { surah: 49, phrase: "wa-la tanabazu bil-alqab" },
  { surah: 49, phrase: "wa-la tajassasu" },
].map((site, index) => ({
  ...site, lines: index === 20 ? [530, 531] : [siteLines[index]!],
  bazzi: "doubled-in-connection", qunbul: "single",
})) as readonly {
  readonly surah: number; readonly phrase: string; readonly lines: readonly number[]; readonly bazzi: string; readonly qunbul: string;
}[];

/** Al-Wafi records the reported doubling but says it is outside both the
 * Hirz and Taysir routes. These are not alternatives in the selected route. */
export const BAZZI_DISPUTED_TA = [
  { surah: 3, phrase: "wa-laqad kuntum tamannawna al-mawt", lines: [535], selected: "single", reportedOutsideRoute: "doubled-in-connection" },
  { surah: 56, phrase: "fazaltum tafakkahun", lines: [535], selected: "single", reportedOutsideRoute: "doubled-in-connection" },
] as const;

/** Two reported analyses, with the route selected by al-Nashr first. */
export const BEFORE_DOUBLED_TA = {
  lines: [528, 529, 530, 531, 532, 533],
  longVowel: { selected: "retain-and-lengthen-to-6", source: "al-Wafi on 526–535; al-Nashr 2:232" },
  consonantalSakinOrTanwin: {
    selected: "retain-sukun",
    rejected: "give-first-sakin-kasra",
    disagreement: "Al-Nashr 2:232 reports al-Jabari allowing kasra, but rejects it and says the poem, al-Dani and the majority retain the sukun.",
  },
  freshStart: "single-ta-without-wasl-hamza",
} as const;
