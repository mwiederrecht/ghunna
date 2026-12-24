/** Shatibiyyah 526–535, with al-Wafi. Both Meccan editions use the
 * following surah, ayah and zero-based word anchors at these places.
 * The previous sound is determined BEFORE doubling. */
type Before = "long" | "moving" | "sakin" | "tanwin" | "sila" | "fa" | "lam";
function site(surah: number, ayah: number, word: number, lines: number[], before: Before, phrase: string) {
  return { surah, ayah, word, lines, before, phrase,
    bazzi: "doubled-in-connection", qunbul: "single" } as const;
}

export const BAZZI_DOUBLED_TA = [
  site(2, 266, 14, [526], "long", "la tayammamu al-khabith"),
  site(4, 96, 2, [526], "moving", "inna alladhina tawaffahum al-malaika"),
  site(3, 103, 5, [527], "long", "wa-la tafarraqu"),
  site(6, 154, 8, [527], "fa", "fatafarraqa bikum"),
  site(5, 3, 42, [528], "long", "wa-la taawanu ala al-ithm"),
  site(7, 116, 8, [528], "moving", "fa-idha hiya talqaf"),
  site(26, 44, 5, [528], "moving", "fa-idha hiya talqaf"),
  site(20, 68, 4, [528], "moving", "talqaf ma sanau"),
  site(15, 8, 1, [529], "long", "ma tanazzal al-malaika"),
  site(26, 220, 4, [529], "sakin", "ala man tanazzal al-shayatin"),
  site(26, 221, 0, [529], "moving", "tanazzal ala kulli affak"),
  site(97, 5, 0, [529], "tanwin", "tanazzal al-malaika"),
  site(37, 25, 3, [529], "long", "ma lakum la tanasarun"),
  site(92, 14, 2, [529], "tanwin", "naran talazza"),
  site(24, 15, 1, [529], "sakin", "idh talaqqawnahu"),
  site(11, 105, 3, [530], "long", "la takallam nafs"),
  site(11, 3, 18, [530], "sakin", "wa-in tawallaw fa-inni akhafu alaykum"),
  site(11, 56, 1, [530], "sakin", "fa-in tawallaw faqad ablaghtukum"),
  site(24, 52, 6, [530], "sakin", "fa-in tawallaw fa-innama alayhi"),
  site(60, 9, 15, [530], "sakin", "zaharoo ala ikhrajikum an tawallawhum"),
  site(8, 20, 7, [530, 531], "long", "wa-la tawallaw anhu"),
  site(8, 47, 4, [531], "long", "wa-la tanazau fatafshalu"),
  site(33, 33, 4, [531], "long", "wa-la tabarrajna tabarruj"),
  site(33, 52, 8, [531], "sakin", "wa-la an tabaddala bihinna"),
  site(9, 52, 2, [532], "sakin", "qul hal tarabbasuna bina"),
  site(67, 8, 1, [533], "moving", "takadu tamayyazu"),
  site(68, 38, 4, [533], "long", "inna lakum fihi lama takhayyarun"),
  site(80, 10, 2, [533], "sila", "fa-anta anhu talahha"),
  site(49, 13, 10, [534], "lam", "li-taarafu"),
  site(49, 11, 26, [534], "long", "wa-la tanabazu bil-alqab"),
  site(49, 12, 12, [534], "long", "wa-la tajassasu"),
] as const;

const indexed = new Map(BAZZI_DOUBLED_TA.map(site => [[site.surah, site.ayah, site.word].join("."), site]));

/** Ghayth al-Naf, al-Hujurat at li-taarafu, expressly includes
 * fa-tafarraqa. Starting on the prefix still connects it to the ta. */
export function doubledTa(reader: "bazzi" | "qunbul", surah: number, ayah: number, word: number, fresh: boolean) {
  const site = indexed.get([surah, ayah, word].join("."));
  if (reader !== "bazzi" || !site || (fresh && site.before !== "fa" && site.before !== "lam")) return;
  return {
    lines: site.lines,
    precedingCounts: site.before === "long" || site.before === "sila" ? 6 : undefined,
    retainSukun: site.before === "sakin" || site.before === "tanwin",
    retainHaLink: site.before === "sila",
  } as const;
}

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
  freshStartOnTa: "single-ta-without-wasl-hamza",
  freshStartOnAttachedFaOrLam: "double-ta",
} as const;
