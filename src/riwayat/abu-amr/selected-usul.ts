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

/** Count-sensitive verse heads named in al-Nashr vol. 2 pp. 79–80. They
 * identify phrases, not edition-specific verse numbers. A true verse head
 * is only one precondition; the final sound must independently qualify. */
export const VERSE_HEAD_COUNT_DIFFERENCES = [
  { id: "minni-hudan", surah: 20, basri: true, kufi: false, madaniFirst: true, madaniLast: true, makki: true, shami: true },
  { id: "zahrata-al-hayati-al-dunya", surah: 20, basri: true, kufi: false, madaniFirst: true, madaniLast: true, makki: true, shami: true },
  { id: "lam-yurid-illa-al-hayata-al-dunya", surah: 53, basri: true, kufi: true, madaniFirst: true, madaniLast: true, makki: true, shami: false },
  { id: "fa-amma-man-tagha", surah: 79, basri: true, kufi: true, madaniFirst: false, madaniLast: false, makki: false, shami: true },
  { id: "araayta-alladhi-yanha", surah: 96, basri: true, kufi: true, madaniFirst: true, madaniLast: true, makki: true, shami: false },
  { id: "wa-laqad-awhayna-ila-musa", surah: 20, basri: false, kufi: false, madaniFirst: false, madaniLast: false, makki: false, shami: true },
  { id: "wa-ilaha-musa", surah: 20, basri: false, kufi: false, madaniFirst: true, madaniLast: false, makki: true, shami: false },
  { id: "amman-tawalla", surah: 53, basri: false, kufi: false, madaniFirst: false, madaniLast: false, makki: false, shami: true },
] as const;

type QuestionPair = readonly [readonly [number, number], readonly [number, number]];
const repeatedPassage = (surah: number, occurrence: number, duri: QuestionPair, hafs: QuestionPair) => ({
  surah, occurrence, lines: [196, 197, 198, 789, 790, 791, 792, 793] as const,
  crossVerse: duri[0][0] !== duri[1][0], reference: { duri, susi: duri, hafs },
  duri: ["interrogative", "interrogative"] as const, susi: ["interrogative", "interrogative"] as const,
  hafs: [surah === 29 ? "statement" : "interrogative", "interrogative"] as const,
});
/** Eleven passages named by al-Wāfī on 789–793. Each pair gives
 * [edition-specific ayah, zero-based word index] for the two questions. */
export const REPEATED_INTERROGATION_PASSAGES = [
  repeatedPassage(13, 1, [[5, 4], [5, 7]], [[5, 4], [5, 7]]),
  repeatedPassage(17, 1, [[49, 1], [49, 5]], [[49, 1], [49, 5]]),
  repeatedPassage(17, 2, [[98, 6], [98, 10]], [[98, 6], [98, 10]]),
  repeatedPassage(23, 1, [[83, 1], [83, 6]], [[82, 1], [82, 6]]),
  repeatedPassage(27, 1, [[69, 3], [69, 7]], [[67, 3], [67, 7]]),
  repeatedPassage(29, 1, [[27, 4], [28, 0]], [[28, 4], [29, 0]]),
  repeatedPassage(32, 1, [[9, 1], [9, 5]], [[10, 1], [10, 5]]),
  repeatedPassage(37, 1, [[16, 0], [16, 5]], [[16, 0], [16, 5]]),
  repeatedPassage(37, 2, [[53, 0], [53, 5]], [[53, 0], [53, 5]]),
  repeatedPassage(56, 1, [[50, 2], [50, 7]], [[47, 2], [47, 7]]),
  repeatedPassage(79, 1, [[10, 1], [11, 0]], [[10, 1], [11, 0]]),
] as const;

/** Al-Wāfī's word families for the three initial vowels of fuʿlā (316–317).
 * These lexical examples still need occurrence-level corpus enumeration. */
export const FEMININE_FULA_SOURCE_LIST = {
  lines: [316, 317],
  damma: ["musa", "untha", "al-dunya", "qurba", "al-wusta", "al-quswa", "al-uzza", "al-wuthqa", "al-husna", "al-ula", "al-sufla", "al-ulya", "al-ruya", "tuba", "al-muthla", "al-sua", "zulfa", "suqyaha", "al-rujaa", "uqba"],
  fatha: ["al-salwa", "al-mawta", "al-taqwa", "al-najwa", "al-qatla", "marda", "dawa", "shatta", "saraa", "taghwa", "yahya"],
  kasra: ["sima", "ihda", "diza", "isa"],
} as const;

export const SELECTED_USUL: readonly UsulEntry[] = [
  { id: "qila-and-named-passives", lines: [447, 448], duri: ["initial-kasra-without-ishmam"], susi: ["initial-kasra-without-ishmam"], scope: "the passive verbs qila, ghida, jia, hila, siqa and sia where they occur; the similar-looking nouns are outside this rule" },
  { id: "huwa-hiya-after-conjunction-or-lam", lines: [449, 450], duri: ["ha-sukun"], susi: ["ha-sukun"], scope: "huwa and hiya attached to wa, fa or lam; thumma huwa in al-Qasas and yumilla huwa in al-Baqara retain ha-damma" },
  { id: "nabi-and-nubuwwa", lines: [458, 459], duri: ["prophet-root-hamza-replaced"], susi: ["prophet-root-hamza-replaced"], scope: "nabi in singular and plural forms, anbiya, and nubuwwa wherever they occur; the singular and sound plural have shaddah on ya, nubuwwa has shaddah on waw, and the final hamza of anbiya remains" },
  { id: "sabiun-sabiin", lines: [460, 461], duri: ["moving-hamza-retained"], susi: ["moving-hamza-retained"], scope: "al-sabiin in al-Baqara and al-Hajj and al-sabiun in al-Maida" },
  { id: "huzuan-kufuan", lines: [460, 461], duri: ["medial-damma-moving-hamza"], susi: ["medial-damma-moving-hamza"], scope: "huzuan wherever it occurs and kufuan in al-Ikhlas, in continuation and at a stop" },
  { id: "mikal", lines: [473], duri: ["mikal-no-second-ya-or-hamza"], susi: ["mikal-no-second-ya-or-hamza"], scope: "the name Mikal in al-Baqara; Hafs has the same reading" },
  { id: "naghfir-lakum", lines: [456, 457], duri: ["initial-nun-fatha-fa-kasra"], susi: ["initial-nun-fatha-fa-kasra"], scope: "naghfir lakum in al-Baqara and al-Araf; Hafs has the same reading" },
  { id: "tassa-aluna-bihi", lines: [587], duri: ["sin-shaddah"], susi: ["sin-shaddah"], scope: "tassa-aluna bihi in al-Nisa; Hafs reads the sin unshaddened" },
  { id: "yusi-baha-aw-dayn", lines: [589], duri: ["sad-kasra"], susi: ["sad-kasra"], scope: "both singular yusi biha aw dayn forms in al-Nisa; Hafs agrees on the first and reads the second with sad-fatha" },
  { id: "fadhanika-burhanan", lines: [593], duri: ["nun-shaddah"], susi: ["nun-shaddah"], scope: "fadhanika burhanan in al-Qasas; Hafs reads nun unshaddened" },
  { id: "mubayyinatin-plural", lines: [595], duri: ["ya-fatha"], susi: ["ya-fatha"], scope: "the three plural mubayyinatin forms named by al-Wafi: two in al-Nur and one in al-Talaq; Hafs reads ya-kasra" },
  { id: "wa-ahalla-lakum", lines: [597], duri: ["hamza-fatha-ha-fatha"], susi: ["hamza-fatha-ha-fatha"], scope: "wa-ahalla lakum ma waraa dhalikum in al-Nisa; Hafs reads initial damma and ha-kasra" },
  { id: "turjau-al-umur", lines: [507], duri: ["ta-damma-jim-fatha"], susi: ["ta-damma-jim-fatha"], scope: "turjau al-umur wherever it occurs; Hafs has the same reading" },
  { id: "la-tudarru-walidatun", lines: [511], duri: ["ra-shaddah-damma"], susi: ["ra-shaddah-damma"], scope: "la tudarru walidatun in al-Baqara; Hafs reads ra-shaddah with fatha" },
  { id: "qadaruhu-both", lines: [513], duri: ["dal-sukun"], susi: ["dal-sukun"], scope: "both occurrences of qadaruhu in ala al-musi and ala al-muqtir in al-Baqara; Hafs reads dal-fatha" },
  { id: "fayudaaifahu-baqara-hadid", lines: [516, 517], duri: ["ayn-unshaddened-preceding-alif-fa-damma"], susi: ["ayn-unshaddened-preceding-alif-fa-damma"], scope: "fayudaaifahu lahu in al-Baqara and al-Hadid; Hafs reads the same stem with fa-fatha" },
  { id: "ghurfatan", lines: [518], duri: ["ghayn-fatha"], susi: ["ghayn-fatha"], scope: "illa man ightarafa ghurfatan in al-Baqara; Hafs reads ghayn-damma" },
  { id: "ana-pronoun", lines: [521], duri: ["connected-short-final-a", "stop-long-final-alif"], susi: ["connected-short-final-a", "stop-long-final-alif"], scope: "ana wherever it occurs: short in continuation before hamza or another sound, and long at a stop; Hafs has the same reading" },
  { id: "ukul-feminine-suffix", lines: [524], duri: ["kaf-sukun"], susi: ["kaf-sukun"], scope: "ukul when suffixed by feminine ha, wherever it occurs; Hafs reads kaf-damma" },
  { id: "ukul-other", lines: [524], duri: ["kaf-damma"], susi: ["kaf-damma"], scope: "ukul when not suffixed by feminine ha, including the definite form and masculine suffix; Hafs has the same reading" },
  { id: "rabwatin-both", lines: [525], duri: ["ra-damma"], susi: ["ra-damma"], scope: "rabwatin in al-Baqara and al-Muminun; Hafs reads ra-fatha" },
  { id: "ridwan", lines: [548], duri: ["ra-kasra"], susi: ["ra-kasra"], scope: "ridwan wherever it occurs, including its suffixed forms; Hafs also reads ra-kasra" },
  { id: "kafalaha-zakariyya", lines: [552, 553], duri: ["fa-unshaddened-zakariyya-hamza-damma"], susi: ["fa-unshaddened-zakariyya-hamza-damma"], scope: "wa-kafalaha Zakariyya in Al Imran; Hafs reads fa-shaddah and the name without final hamza" },
  { id: "bima-kuntum-talamun", lines: [563], duri: ["ta-fatha-ayn-sukun-lam-fatha-unshaddened"], susi: ["ta-fatha-ayn-sukun-lam-fatha-unshaddened"], scope: "bima kuntum talamun al-kitab in Al Imran; Hafs reads ta-damma and a shaddened kasra lam" },
  { id: "wa-la-yamurukum", lines: [216, 217, 454, 455, 564], duri: ["hamza-retained-ra-sukun", "hamza-retained-ra-damma-ikhtilas"], susi: ["hamza-replaced-by-alif-ra-sukun"], scope: "wa-la yamurukum in Al Imran: the source form has raised ra, then the recurring yamurukum reduction and Susi's ordinary sakin-hamza replacement apply; Hafs reads ra-fatha" },
  { id: "la-tamanna-yusuf", lines: [216, 217, 773, 774], duri: ["hamza-retained-nun-ishmam", "hamza-retained-nun-ikhtilas"], susi: ["hamza-replaced-by-alif-nun-ishmam", "hamza-replaced-by-alif-nun-ikhtilas"], scope: "la tamanna ala Yusuf: the two nun performances are both transmitted, with ishmam more widely used according to al-Wafi" },
  { id: "ya-bushraya-yusuf", lines: [775, 776], duri: ["alif-fath", "alif-imala", "alif-taqlil"], susi: ["alif-fath", "alif-imala", "alif-taqlil"], scope: "ya bushraya in Yusuf, with fath preferred; the possessive ya is fatha in continuation and sukun at a stop, whereas Hafs omits it" },
  { id: "nartaa-wa-nalab", lines: [774, 775], duri: ["both-initial-nun-ayn-sukun"], susi: ["both-initial-nun-ayn-sukun"], scope: "nartaa wa-nalab in Yusuf; Hafs reads both with initial ya and ayn-sukun" },
  { id: "khutuwat", lines: [494], duri: ["ta-sukun"], susi: ["ta-sukun"], scope: "khutuwat wherever it occurs" },
  { id: "yahsib-present", lines: [538], duri: ["sin-kasra"], susi: ["sin-kasra"], scope: "present forms of hasiba throughout the Quran, including forms with suffixes or emphatic nun; past-tense forms are excluded" },
  { id: "niimma", lines: [536], duri: ["nun-kasra-ayn-kasra-ikhtilas", "nun-kasra-ayn-sukun"], susi: ["nun-kasra-ayn-kasra-ikhtilas", "nun-kasra-ayn-sukun"], scope: "fa-niimma hiya in al-Baqara and niimma yaizukum in al-Nisa; on the sakin-ayn option mim is shaddened with ghunna" },
  { id: "tatra", lines: [337, 338, 905, 906], duri: ["tanwin-in-continuation"], susi: ["tanwin-in-continuation"], scope: "tatra in al-Muminun; stopping is disputed, with fath preferred over imala in al-Nashr vol. 2 p. 79" },
  { id: "nukaffiru-ankum", lines: [537], duri: ["initial-nun-ra-damma"], susi: ["initial-nun-ra-damma"], scope: "wa-nukaffiru ankum in al-Baqara" },
  { id: "tawrat", lines: [546], duri: ["imala"], susi: ["imala"], scope: "the alif in al-tawrat throughout the Quran, regardless of its grammatical case" },
  { id: "naa-bijanibihi", lines: [312, 313], duri: ["hamza-and-alif-fath"], susi: ["hamza-and-alif-fath"], scope: "naa bijanibihi in al-Isra and Fussilat; the poem's additional Susi inclination is rejected by al-Wafi on this route" },
  { id: "mayt-named-forms", lines: [550, 551], duri: ["ya-sukun-unshaddened"], susi: ["ya-sukun-unshaddened"], scope: "definite masculine al-mayt wherever it occurs and the two indefinite balad mayt forms in al-Araf and Fatir; forms referring to one not yet dead are shaddened for all" },
  { id: "zakariyya", lines: [553], duri: ["final-hamza-after-alif"], susi: ["final-hamza-after-alif"], scope: "Zakariyya wherever it occurs; the preceding madd and hamza are in one word, and the hamza has the case vowel appropriate to the occurrence" },
  { id: "yabshuru-shura", lines: [555, 556], duri: ["ya-fatha-ba-sukun-shin-damma-unshaddened"], susi: ["ya-fatha-ba-sukun-shin-damma-unshaddened"], scope: "the specific dhalika alladhi yabshuru Allahu ibadahu occurrence in al-Shura" },
  { id: "ha-antum", lines: [559, 560, 561, 562], duri: ["ha-alif-second-hamza-tashil"], susi: ["ha-alif-second-hamza-tashil"], scope: "ha antum throughout the Quran; al-Wafi discusses both a demonstrative-ha analysis and a replaced-interrogative-hamza analysis; on the demonstrative analysis use the transmitter's munfasil length" },
  { id: "repeated-interrogations", lines: [196, 197, 198, 789, 790, 791, 792, 793], duri: ["both-interrogative-second-hamza-tashil-with-separating-alif"], susi: ["both-interrogative-second-hamza-tashil-with-separating-alif"], scope: "both questions in all eleven repeated-interrogation passages in nine surahs, including the two al-Isra passages and adjacent-verse passages" },
  { id: "interrogative-before-article-wasl", lines: [192, 193, 194], duri: ["wasl-ibdal-alif-six", "wasl-tashil-no-separator"], susi: ["wasl-ibdal-alif-six", "wasl-tashil-no-separator"], scope: "adh-dhakarayn, alan and allah in their six cited places, and the additional interrogative as-sihr in Yunus" },
  { id: "nara-allah-combinations", lines: [335, 336], duri: ["ra-fath-jalala-tafkhim"], susi: ["ra-fath-jalala-tafkhim", "ra-imala-jalala-tafkhim", "ra-imala-jalala-tarqiq"], scope: "nara Allah and sayara Allah in continuation; the following alif of nara is omitted" },
  { id: "inclined-alif-after-ra-before-sakin", lines: [335, 336], duri: ["ra-fath"], susi: ["ra-fath", "ra-imala"], scope: "in continuation before a following word's sakin, an otherwise inclined final alif after ra is dropped; the two Susi options concern ra, excluding a following tanwin; at a stop restore the alif and its original imala" },
  { id: "raa-before-moving", lines: [646, 647], duri: ["ra-fath-hamza-imala"], susi: ["ra-fath-hamza-imala"], scope: "raʾā before a moving sound and when stopped on; al-Wafi rejects the Susi ra-imala reading on this route" },
  { id: "raa-before-sakin", lines: [648, 649], duri: ["ra-fath-hamza-fath"], susi: ["ra-fath-hamza-fath"], scope: "raʾā before a sakin in continuation; al-Wafi rejects the alternative inclinations attributed by the poem on this route; at a stop apply raa-before-moving" },
  { id: "rauf", lines: [487], duri: ["no-madd-after-hamza"], susi: ["no-madd-after-hamza"], scope: "the lexical form rauf wherever it occurs; qasr here means absence of the madd sound after hamza" },
  { id: "buyut", lines: [503], duri: ["ba-damma"], susi: ["ba-damma"], scope: "buyut wherever it occurs, including definite, indefinite and suffixed forms; Hafs also reads ba-damma" },
  { id: "yunazzil-present", lines: [468, 469, 470], duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"], scope: "present forms of nazzala with a damma on the first letter, including active and passive forms; exceptions are the two al-Hijr forms and the specified al-Anam form" },
  { id: "yunazzil-present-exceptions", lines: [468, 469, 470], duri: ["nun-fatha-zay-shaddah"], susi: ["nun-fatha-zay-shaddah"], scope: "the two forms in al-Hijr and the specific ala an yunazzila ayatan in al-Anam" },
  { id: "munazziluha-and-ghayth", lines: [468, 469, 470], duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"], scope: "munazziluha in al-Maida and yunazzilu al-ghayth in al-Shura and Luqman" },
  { id: "maliki-yawm-al-din", lines: [108, 109], duri: ["maliki-without-alif-after-mim"], susi: ["maliki-without-alif-after-mim"], scope: "the word maliki in al-Fatiha" },
  { id: "istiadhah", lines: [95, 96, 97, 98, 99], duri: ["standard-taawwudh", "valid-expanded-or-shorter-form"], susi: ["standard-taawwudh", "valid-expanded-or-shorter-form"], scope: "at the start of recitation; al-Wafi explains public and private contexts and notes the weakness of reports restricting the wording" },
  { id: "surah-join", lines: [100, 101, 102, 103, 104, 107], duri: ["sakt-without-basmala", "wasl-without-basmala", "basmala-three-forms"], susi: ["sakt-without-basmala", "wasl-without-basmala", "basmala-three-forms"], scope: "forward-order surah joins except joins to Bara'a; sakt is preferred to wasl, and the three basmala forms follow line 107" },
  { id: "surah-start-basmala", lines: [106], duri: ["basmala"], susi: ["basmala"], scope: "beginning a surah except Bara'a; both transmitters recite the basmala even where the supplied edition does not include it in a numbered verse" },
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
  lines: [131, 168, 169, 170],
  transmitters: ["duri", "susi"],
  readings: [
    // Al-Wafi's long/short pair on 131 is four/two vowel counts using
    // Abu Amr's connected-madd measure on 168–170.
    { hamza: "tashil", precedingLength: [4, 2] },
    { hamza: "sakin-ya", precedingLength: [6], junction: ["izhar", "idgham"] },
  ],
  sourceDisagreement: {
    sources: ["al-Wafi on 131", "al-Budur al-Zahira vol. 1 p. 322"],
    detail: "Al-Wafi reports both izhar and idgham as valid transmissions for both transmitters. Al-Budur limits the Shatibiyya route to izhar and attributes idgham to routes in al-Nashr; the route scope of the second alternative is therefore unresolved here.",
  },
} as const;
