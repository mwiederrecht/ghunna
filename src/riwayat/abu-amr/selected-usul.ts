/** Selected, independently sourced uṣūl; this is not an exhaustive table. */
export interface UsulEntry {
  id: string;
  lines: readonly number[];
  /** Alternatives are ordered as in al-Wāfī's exposition, where given. */
  duri: readonly string[];
  susi: readonly string[];
  scope: string;
}

/** The eleven sūrahs named in al-Wāfī on lines 306–308. Applicability
 * still depends on the ending sound and its morphological analysis. */
export const INCLINED_VERSE_END_SURAHS = [20, 53, 91, 87, 92, 93, 96, 79, 80, 75, 70] as const;

export const SELECTED_USUL: readonly UsulEntry[] = [
  { id: "nara-allah-combinations", lines: [335, 336], duri: ["ra-fath-jalala-tafkhim"], susi: ["ra-imala-jalala-tafkhim", "ra-imala-jalala-tarqiq", "ra-fath-jalala-tafkhim"], scope: "nara Allah and sayara Allah in continuation; the following alif of nara is omitted" },
  { id: "inclined-alif-after-ra-before-sakin", lines: [335, 336], duri: ["ra-fath"], susi: ["ra-fath", "ra-imala"], scope: "in continuation before a following word's sakin, an otherwise inclined final alif after ra is dropped; the two Susi options concern ra, excluding a following tanwin; at a stop restore the alif and its original imala" },
  { id: "raa-before-moving", lines: [646, 647], duri: ["ra-fath-hamza-imala"], susi: ["ra-fath-hamza-imala"], scope: "raʾā before a moving sound and when stopped on; al-Wafi rejects the Susi ra-imala reading on this route" },
  { id: "raa-before-sakin", lines: [648, 649], duri: ["ra-fath-hamza-fath"], susi: ["ra-fath-hamza-fath"], scope: "raʾā before a sakin in continuation; al-Wafi rejects the alternative inclinations attributed by the poem on this route; at a stop apply raa-before-moving" },
  { id: "rauf", lines: [487], duri: ["no-madd-after-hamza"], susi: ["no-madd-after-hamza"], scope: "the lexical form rauf wherever it occurs; qasr here means absence of the madd sound after hamza" },
  { id: "buyut", lines: [503], duri: ["ba-damma"], susi: ["ba-damma"], scope: "buyut wherever it occurs, including definite, indefinite and suffixed forms" },
  { id: "yunazzil-present", lines: [468, 469, 470], duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"], scope: "present forms of nazzala with a damma on the first letter, including active and passive forms; exceptions are the two al-Hijr forms and the specified al-Anam form" },
  { id: "yunazzil-present-exceptions", lines: [468, 469, 470], duri: ["nun-fatha-zay-shaddah"], susi: ["nun-fatha-zay-shaddah"], scope: "the two forms in al-Hijr and the specific ala an yunazzila ayatan in al-Anam" },
  { id: "munazziluha-and-ghayth", lines: [468, 469, 470], duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"], scope: "munazziluha in al-Maida and yunazzilu al-ghayth in al-Shura and Luqman" },
  { id: "maliki-yawm-al-din", lines: [108, 109], duri: ["maliki-without-alif-after-mim"], susi: ["maliki-without-alif-after-mim"], scope: "the word maliki in al-Fatiha" },
  { id: "surah-join", lines: [100, 101, 102, 103, 104, 107], duri: ["sakt-without-basmala", "wasl-without-basmala", "basmala-three-forms"], susi: ["sakt-without-basmala", "wasl-without-basmala", "basmala-three-forms"], scope: "forward-order surah joins except joins to Bara'a; sakt is preferred to wasl, and the three basmala forms follow line 107" },
  { id: "anfal-baraa-join", lines: [105, 107], duri: ["stop", "sakt", "wasl"], susi: ["stop", "sakt", "wasl"], scope: "between al-Anfal and Bara'a, without basmala; no preference is asserted by this entry" },
  { id: "mim-jam-before-moving", lines: [111, 112], duri: ["mim-sukun"], susi: ["mim-sukun"], scope: "mim of the plural before a moving sound in continuation, unless followed by an attached pronoun" },
  { id: "mim-jam-him-before-sakin", lines: [113, 114, 115], duri: ["mim-kasra-without-sila"], susi: ["mim-kasra-without-sila"], scope: "in continuation, mim of -him before a following sakin when the ha follows kasra or a sakin ya; mim has sukun at a stop" },
  { id: "mim-jam-default-before-sakin", lines: [113, 114, 115], duri: ["mim-damma-without-sila"], susi: ["mim-damma-without-sila"], scope: "in continuation, mim of the plural before a following sakin outside the stated -him exception; mim has sukun at a stop" },
  { id: "barikum", lines: [221, 454, 455], duri: ["hamza-sukun", "hamza-kasra-ikhtilas"], susi: ["hamza-sukun"], scope: "the two occurrences of bāriʾikum in al-Baqara; retain the hamza when it is sakin" },
  { id: "yamurkum-and-similar", lines: [454, 455], duri: ["ra-sukun", "ra-damma-ikhtilas"], susi: ["ra-sukun"], scope: "yaʾmurukum, yaʾmuruhum, taʾmuruhum, yanṣurukumu, and yushʿirukum where they occur" },
  { id: "arina-arini", lines: [485, 486], duri: ["ra-kasra-ikhtilas"], susi: ["ra-sukun"], scope: "arina manasikana, arina Allah, arini kayfa, arini anzur, and arina alladhayn" },
  { id: "eleven-surah-verse-end-alif", lines: [306, 307, 308, 316, 317], duri: ["taqlil"], susi: ["taqlil"], scope: "eligible final alifs at verse heads of the eleven surahs; not an alif replacing tanwin; alif after ra has major imala" },
  { id: "feminine-fu-la", lines: [316, 317], duri: ["taqlil"], susi: ["taqlil"], scope: "eligible feminine alif on the fuʿlā pattern, with any of the three initial vowels; alif after ra has major imala" },
  { id: "duri-four-words", lines: [316, 317], duri: ["taqlil"], susi: ["fath"], scope: "ya-waylata, anna, ya-hasrata and ya-asafa in their cited occurrences" },
  { id: "genitive-al-nas", lines: [327, 328, 329, 330, 331, 332, 333], duri: ["imala"], susi: ["fath"], scope: "the alif of genitive al-nasi throughout the Quran" },
  { id: "munfasil", lines: [168, 169, 170], duri: ["2", "4"], susi: ["2"], scope: "separate-word madd before hamza, in continuation; lengths in vowel counts" },
  { id: "muttasil", lines: [168, 169, 170], duri: ["4"], susi: ["4"], scope: "same-word madd before hamza in continuation; lengths in vowel counts; stop length is not modeled here" },
  { id: "yuddihi", lines: [160, 161, 162, 163], duri: ["ha-sukun"], susi: ["ha-sukun"], scope: "both occurrences of yuʾaddihi in Al Imran" },
  { id: "nuwallihi-nuslihi", lines: [160, 161, 162, 163], duri: ["ha-sukun"], susi: ["ha-sukun"], scope: "nuwallihi and nuṣlihi in al-Nisa" },
  { id: "nutihi", lines: [160, 161, 162, 163], duri: ["ha-sukun"], susi: ["ha-sukun"], scope: "three occurrences of nuʾtihi in Al Imran and al-Shura" },
  { id: "alqi-hi", lines: [160, 161, 162, 163], duri: ["ha-sukun"], susi: ["ha-sukun"], scope: "fa-alqihi in al-Naml" },
  { id: "yattaqhi", lines: [160, 161, 162, 163], duri: ["qaf-kasra-ha-sukun"], susi: ["qaf-kasra-ha-sukun"], scope: "wa-yattaqhi in al-Nur" },
  { id: "yatihi", lines: [160, 161, 162, 163], duri: ["ha-kasra-with-sila"], susi: ["ha-sukun"], scope: "yaʾtihi muʾminan in Ta Ha" },
  { id: "yardahu", lines: [164, 165], duri: ["ha-sukun", "ha-damma-with-sila"], susi: ["ha-sukun"], scope: "yarḍahu lakum in al-Zumar" },
  { id: "arjih", lines: [166, 167], duri: ["sakin-hamza-ha-damma-without-sila"], susi: ["sakin-hamza-ha-damma-without-sila"], scope: "arjih wa-akhahu in al-Araf and al-Shuara" },
];

/** Al-Lāʾī yaʾisna in al-Ṭalāq, after the transmitter-specific deletion
 * of the written yāʾ following the hamza. The replaced-yāʾ junction is small,
 * not great, idghām; al-Wāfī accepts both readings for both transmitters. */
export const ALLAI_YAISNA = {
  lines: [131],
  transmitters: ["duri", "susi"],
  readings: [
    { hamza: "tashil", precedingLength: ["long", "short"] },
    { hamza: "sakin-ya", precedingLength: ["six"], junction: ["izhar", "idgham"] },
  ],
} as const;
