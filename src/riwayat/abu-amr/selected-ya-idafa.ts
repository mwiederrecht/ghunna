/** Selected possessive-yāʾ contexts. Phrase and sūrah jointly identify
 * the rule; other homographs must not be inferred from the identifier. */
export interface YaIdafaEntry {
  id: string;
  surah: number;
  /** Ordinal for repeated instances of the same phrase in a sūrah. */
  occurrence?: number;
  lines: readonly number[];
  transmitters: readonly ["duri", "susi"];
  continuation: "open" | "sakin" | "sakin-elided-before-sakin";
  stop: "retained-sakin";
}
const entry = (id: string, surah: number, lines: readonly number[], continuation: YaIdafaEntry["continuation"]): YaIdafaEntry => ({
  id, surah, lines, transmitters: ["duri", "susi"], continuation, stop: "retained-sakin",
});

/** The caller must establish that a site belongs to the source's disputed
 * general class and is not an exception, or supply its named entry. A hamza
 * vowel alone cannot establish that a given yāʾ is one of those sites. */
export function yaIdafaReading(input:
  | { kind: "general-fatha-hamza" | "general-kasra-hamza"; connected: boolean }
  | { kind: "named"; entry: YaIdafaEntry; connected: boolean }
): { reading: YaIdafaEntry["continuation"] | "retained-sakin"; lines: readonly number[] } {
  if (input.kind === "named") return { reading: input.connected ? input.entry.continuation : input.entry.stop, lines: input.entry.lines };
  return { reading: input.connected ? "open" : "retained-sakin", lines: input.kind === "general-fatha-hamza" ? [390, 391] : [400] };
}
export const YA_IDAFA_BEFORE_ARTICLE: readonly YaIdafaEntry[] = [
  entry("qul-li-ibadi-alladhina", 14, [408, 409], "open"),
  entry("ya-ibadi-alladhina-amanu", 29, [408, 409], "sakin-elided-before-sakin"),
  entry("ya-ibadi-alladhina-asrafu", 39, [408, 409], "sakin-elided-before-sakin"),
  entry("ibadi-al-salihun", 21, [409], "open"),
  entry("ibadi-al-shakur", 34, [409], "open"),
  entry("ahdi-al-zalimin", 2, [407, 409], "open"),
  entry("aradaniya-allah", 39, [409], "open"),
  entry("rabbi-alladhi-yuhyi", 2, [409], "open"),
  entry("ataniya-al-kitab", 19, [409], "open"),
  entry("ayati-alladhina", 7, [408, 409], "open"),
  entry("ahlakaniya-allah", 67, [410], "open"),
  entry("massaniya-al-shaytan", 38, [410], "open"),
  entry("massaniya-al-durr", 21, [410], "open"),
  entry("harrama-rabbi-al-fawahish", 7, [410], "open"),
];
export const YA_IDAFA_BEFORE_BARE_WASL: readonly YaIdafaEntry[] = [
  entry("akhi-ishdud", 20, [411], "open"),
  entry("inni-istafaytuka", 7, [411], "open"),
  entry("ya-laytani-ittakhadhtu", 25, [411], "open"),
  entry("li-nafsi-idhhab", 20, [412], "open"),
  entry("fi-dhikri-idhhaba", 20, [412], "open"),
  entry("qawmi-ittakhadhu", 25, [412], "open"),
  entry("min-badi-ismuhu", 61, [412], "open"),
];

/** Selected named contexts from the section on yāʾ before a kasra hamza.
 * This list does not itself recognize the remaining general-rule sites. */
export const SELECTED_YA_IDAFA_BEFORE_KASRA_HAMZA: readonly YaIdafaEntry[] = [
  entry("banati-in-kuntum", 15, [401], "sakin"),
  entry("ansari-ila-allah-imran", 3, [401], "sakin"),
  entry("ansari-ila-allah-saff", 61, [401], "sakin"),
  entry("bi-ibadi-innakum", 26, [401], "sakin"),
  entry("lanati-ila-yawm", 38, [401], "sakin"),
  entry("satajiduni-in-shaa-kahf", 18, [401], "sakin"),
  entry("satajiduni-in-shaa-qasas", 28, [401], "sakin"),
  entry("satajiduni-in-shaa-saffat", 37, [401], "sakin"),
  entry("ikhwati-inna-rabbi", 12, [402], "sakin"),
  entry("rusuli-inna-allah", 58, [402], "sakin"),
  entry("yusaddiquni-inni", 28, [404], "sakin"),
  entry("anzirni-ila-araf", 7, [404], "sakin"),
  entry("anzirni-ila-hijr", 15, [404], "sakin"),
  entry("anzirni-ila-sad", 38, [404], "sakin"),
  entry("akhkhartani-ila-ajalin", 63, [404], "sakin"),
  entry("dhurriyyati-inni-tubtu", 46, [405], "sakin"),
  entry("yadunani-ilayhi", 12, [405], "sakin"),
  entry("tadunani-ila-al-nar", 40, [405], "sakin"),
  entry("tadunani-ilayhi", 40, [405], "sakin"),
  entry("yadi-ilayka", 5, [402], "open"),
  entry("ummi-ilahayni", 5, [403], "open"),
  entry("ajri-illa-yunus", 10, [403], "open"),
  { ...entry("ajri-illa-hud-first", 11, [403], "open"), occurrence: 1 },
  { ...entry("ajri-illa-hud-second", 11, [403], "open"), occurrence: 2 },
  entry("ajri-illa-saba", 34, [403], "open"),
  ...([1, 2, 3, 4, 5] as const).map(occurrence => ({ ...entry(`ajri-illa-shuara-${occurrence}`, 26, [403], "open"), occurrence })),
  entry("duai-illa-firaran", 71, [403], "open"),
  entry("abai-ibrahima", 12, [403], "open"),
  entry("huzni-ila-allah", 12, [404], "open"),
  entry("tawfiqi-illa-billah", 11, [404], "open"),
  entry("minni-illa-man", 2, [400], "open"),
  entry("rabbi-ila-siratin", 6, [400], "open"),
  entry("nafsi-inna-al-nafs", 12, [400], "open"),
  entry("aduwwun-li-illa", 26, [400], "open"),
];

/** Open readings explicitly named in the fatḥ-hamza chapter, including
 * cases singled out from its general rule. Occurrences are phrase ordinals
 * within the stated sūrah, not verse or word indices. */
export const NAMED_YA_IDAFA_BEFORE_FATHA_HAMZA_OPEN: readonly YaIdafaEntry[] = [
  entry("qala-ahaduhuma-inni", 12, [393, 394], "open"),
  entry("qala-al-akharu-inni", 12, [393, 394], "open"),
  entry("yadhana-li-abi", 12, [393, 394], "open"),
  entry("dayfi-alaysa", 11, [393, 394], "open"),
  entry("yassir-li-amri", 20, [393, 394], "open"),
  entry("min-duni-awliya", 18, [393, 394], "open"),
  entry("ij-al-li-ayatan-imran", 3, [393, 395], "open"),
  entry("ij-al-li-ayatan-maryam", 19, [393, 395], "open"),
  entry("lakinni-arakum-hud", 11, [395], "open"),
  entry("lakinni-arakum-ahqaf", 46, [395], "open"),
  entry("tahti-afala", 43, [396], "open"),
  entry("inni-arakum-bikhayr", 11, [396], "open"),
  entry("arahti-aazzu", 11, [398], "open"),
  entry("ma-li-adukum", 40, [398], "open"),
  entry("laalli-arjiu", 12, [398], "open"),
  entry("laalli-atikum-ta-ha", 20, [398], "open"),
  entry("laalli-atikum-qasas", 28, [398], "open"),
  entry("laalli-amalu", 23, [398], "open"),
  entry("laalli-attaliu", 28, [398], "open"),
  entry("laalli-ablu-ghafir", 40, [398], "open"),
  entry("maiya-abadan", 9, [398, 399], "open"),
  entry("maiya-aw-rahimana", 67, [398, 399], "open"),
  entry("indi-awalam", 28, [399], "open"),
];

/** Named exceptions to the opening of possessive yāʾ before fatḥa hamzah.
 * The four agreements in line 391 precede the individually differing cases. */
export const YA_IDAFA_BEFORE_FATHA_HAMZA_SAKIN: readonly YaIdafaEntry[] = [
  entry("arini-anzur", 7, [391], "sakin"),
  entry("la-taftinni-ala", 9, [391], "sakin"),
  entry("fattabiini-ahdika", 19, [391], "sakin"),
  entry("tarhamni-akun", 11, [391], "sakin"),
  entry("dharuni-aqtul", 40, [392], "sakin"),
  entry("uduni-astajib", 40, [392], "sakin"),
  entry("fadhkuruni-adhkurkum", 2, [392], "sakin"),
  entry("awzini-an-ashkur-naml", 27, [392], "sakin"),
  entry("awzini-an-ashkur-ahqaf", 46, [392], "sakin"),
  entry("liyabluwani-aashkur", 27, [393], "sakin"),
  entry("sabili-adu", 12, [393], "sakin"),
  entry("fatarani-afala", 11, [396], "sakin"),
  entry("layahzununi-an", 12, [397], "sakin"),
  entry("ataidanini-an-ukhraja", 46, [397], "sakin"),
  entry("hashartani-ama", 20, [397], "sakin"),
  entry("tamurunni-abud", 39, [397], "sakin"),
];

/** All ten disputed yāʾs before ḍamma hamzah and the two agreed exceptions;
 * both transmitters keep the yāʾ sākin in continuation and at a stop. */
export const YA_IDAFA_BEFORE_DAMMA_HAMZA: readonly YaIdafaEntry[] = [
  entry("inni-uidhuha", 3, [405, 406], "sakin"),
  entry("inni-uridu-an-tabua", 5, [405, 406], "sakin"),
  entry("fainni-uadhibuhu", 5, [405, 406], "sakin"),
  entry("inni-umirtu-anam", 6, [405, 406], "sakin"),
  entry("inni-umirtu-zumar", 39, [405, 406], "sakin"),
  entry("adhabi-usibu", 7, [405, 406], "sakin"),
  entry("inni-ushhidu", 11, [405, 406], "sakin"),
  entry("anni-ufi-al-kayl", 12, [405, 406], "sakin"),
  entry("inni-ulqiya", 27, [405, 406], "sakin"),
  entry("inni-uridu-qasas", 28, [405, 406], "sakin"),
  entry("bi-ahdi-ufi", 2, [406], "sakin"),
  entry("atuni-ufrigh", 18, [406], "sakin"),
];

/** The thirty sites in the poem's chapter where possessive yāʾ is followed
 * by neither qaṭʿ nor waṣl hamzah (lines 413–419). */
export const YA_IDAFA_BEFORE_OTHER_SOUND: readonly YaIdafaEntry[] = [
  entry("mahyaya-wa-mamati", 6, [413], "open"),
  entry("aslamtu-wajhiya-lillah", 3, [414], "sakin"),
  entry("wajjahtu-wajhiya-lilladhi", 6, [414], "sakin"),
  entry("bayti-nuh", 71, [414], "sakin"),
  entry("bayti-baqara", 2, [414], "sakin"),
  entry("bayti-hajj", 22, [414], "sakin"),
  entry("shurakai-qalu", 41, [415], "sakin"),
  // The possessive yāʾ is in warāʾī, not in the preceding noun al-mawālī.
  entry("min-warai-wa-kanat", 19, [415], "sakin"),
  entry("wa-liya-din", 109, [415], "sakin"),
  entry("mamati-lillah", 6, [416], "sakin"),
  entry("inna-ardi-wasia", 29, [416], "sakin"),
  entry("hadha-sirati", 6, [416], "sakin"),
  entry("maliya-la-ara", 27, [416], "sakin"),
  entry("wa-liya-naja", 38, [417], "sakin"),
  entry("ma-kana-li-alaykum", 14, [417], "sakin"),
  entry("ma-kana-li-min-ilm", 38, [417], "sakin"),
  entry("fa-arsil-maiya-bani-israil", 7, [417], "sakin"),
  entry("lan-tuqatilu-maiya-aduwwan", 9, [417], "sakin"),
  { ...entry("maiya-sabran-first", 18, [417], "sakin"), occurrence: 1 },
  { ...entry("maiya-sabran-second", 18, [417], "sakin"), occurrence: 2 },
  { ...entry("maiya-sabran-third", 18, [417], "sakin"), occurrence: 3 },
  entry("dhikru-man-maiya", 21, [417], "sakin"),
  entry("inna-maiya-rabbi", 26, [417], "sakin"),
  entry("fa-arsilhu-maiya-ridan", 28, [417], "sakin"),
  entry("najjini-wa-man-maiya", 26, [417], "sakin"),
  entry("lam-tuminu-li-fatazilun", 44, [418], "sakin"),
  entry("walyuminu-bi", 2, [418], "sakin"),
  entry("ya-ibadi-la-khawf", 43, [418], "sakin"),
  entry("wa-liya-fiha-maarib", 20, [419], "sakin"),
  entry("maliya-la-abudu", 36, [419], "open"),
];
