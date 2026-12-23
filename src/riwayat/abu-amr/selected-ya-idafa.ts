/** Selected possessive-yāʾ contexts. Phrase and sūrah jointly identify
 * the rule; other homographs must not be inferred from the identifier. */
export interface YaIdafaEntry {
  id: string;
  surah: number;
  lines: readonly number[];
  transmitters: readonly ["duri", "susi"];
  continuation: "open" | "sakin" | "sakin-elided-before-sakin";
  stop: "retained-sakin";
}
const entry = (id: string, surah: number, lines: readonly number[], continuation: YaIdafaEntry["continuation"]): YaIdafaEntry => ({
  id, surah, lines, transmitters: ["duri", "susi"], continuation, stop: "retained-sakin",
});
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
  entry("ajri-illa-hud", 11, [403], "open"),
  entry("ajri-illa-saba", 34, [403], "open"),
  entry("ajri-illa-shuara", 26, [403], "open"),
  entry("duai-illa-firaran", 71, [403], "open"),
  entry("abai-ibrahima", 12, [403], "open"),
  entry("huzni-ila-allah", 12, [404], "open"),
  entry("tawfiqi-illa-billah", 11, [404], "open"),
];
