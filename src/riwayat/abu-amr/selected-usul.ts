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
  { id: "yudkhalun-nisa-maryam-ghafir-fatir", lines: [606, 607], duri: ["initial-ya-damma-kha-fatha"], susi: ["initial-ya-damma-kha-fatha"], scope: "fa-ulaika yudkhaluna al-janna in al-Nisa, Maryam and the first named al-Ghafir site, and jannatu adnin yudkhalunaha in Fatir; Hafs reads active ya-fatha and kha-damma in these four" },
  { id: "yassalaha-nisa", lines: [608], duri: ["ya-fatha-sad-shaddah-alif-lam-fatha"], susi: ["ya-fatha-sad-shaddah-alif-lam-fatha"], scope: "an yassalaha baynahuma in al-Nisa; Hafs reads yusliha without that alif and with sad sakin and lam kasra" },
  { id: "nuzzila-unzila-nisa", lines: [610], duri: ["nun-damma-zay-kasra-hamza-damma-zay-kasra"], susi: ["nun-damma-zay-kasra-hamza-damma-zay-kasra"], scope: "alladhi nuzzila ala rasulihi wa-alladhi unzila min qablu in al-Nisa; Hafs reads both active with initial and zay fatha" },
  { id: "waqad-nuzzila-nisa", lines: [610], duri: ["nun-damma-zay-kasra"], susi: ["nun-damma-zay-kasra"], scope: "wa-qad nuzzila alaykum in al-Nisa; Hafs reads nazzala with initial and zay fatha" },
  { id: "al-darak-al-asfal", lines: [611], duri: ["ra-fatha"], susi: ["ra-fatha"], scope: "al-darak al-asfal in al-Nisa; Hafs reads ra-sukun" },
  { id: "in-saddukum-maida", lines: [614], duri: ["hamza-kasra"], susi: ["hamza-kasra"], scope: "in saddukum in al-Maida; Hafs reads hamza-fatha" },
  { id: "arjulikum-maida", lines: [615], duri: ["lam-kasra"], susi: ["lam-kasra"], scope: "wa-arjulikum ila al-kabayn in al-Maida; Hafs reads lam-fatha" },
  { id: "wal-juruhu-maida", lines: [619], duri: ["ha-damma"], susi: ["ha-damma"], scope: "wal-juruhu qisas in al-Maida; Hafs reads ha-fatha" },
  { id: "wa-yaqula-alladhina", lines: [621, 622], duri: ["initial-waw-lam-fatha"], susi: ["initial-waw-lam-fatha"], scope: "wa-yaqula alladhina amanu in al-Maida; Hafs retains waw and reads lam-damma" },
  { id: "wal-kuffari-maida", lines: [622], duri: ["ra-kasra"], susi: ["ra-kasra"], scope: "wa-l-kuffari in al-Maida after min qablikum; Hafs reads ra-fatha" },
  { id: "alla-takunu-fitna", lines: [624], duri: ["nun-damma"], susi: ["nun-damma"], scope: "wa-hasibu alla takunu fitnatun in al-Maida; Hafs reads nun-fatha" },
  { id: "fa-jazau-mithli", lines: [625], duri: ["jazau-without-tanwin-mithli-kasra"], susi: ["jazau-without-tanwin-mithli-kasra"], scope: "fa-jazau mithli ma qatala in al-Maida; Hafs reads jazau with tanwin and mithlu with damma" },
  { id: "ustuhikka-alayhim", lines: [627], duri: ["passive-ta-damma-ha-kasra"], susi: ["passive-ta-damma-ha-kasra"], scope: "alladhina ustuhikka alayhim in al-Maida; Hafs reads active ta-fatha and ha-fatha, and the initial wasl vowel at a fresh start follows that difference" },
  { id: "lam-takun-fitnatahum", lines: [632, 633], duri: ["ta-feminine-fitnatahum-ta-fatha"], susi: ["ta-feminine-fitnatahum-ta-fatha"], scope: "thumma lam takun fitnatahum in al-Anam; Hafs reads the same feminine verb and fitnatuhum with ta-damma" },
  { id: "wa-la-nukadhdhibu-wa-nakunu", lines: [634], duri: ["both-final-vowels-damma"], susi: ["both-final-vowels-damma"], scope: "wa-la nukadhdhibu bi-ayati rabbina wa-nakunu in al-Anam; Hafs reads both final vowels fatha" },
  { id: "afala-yaqilun-yusuf", lines: [636, 637], duri: ["initial-ya"], susi: ["initial-ya"], scope: "afala yaqilun before hatta idha istayasa al-rusul in Yusuf; Hafs reads initial ta" },
  { id: "narfa-darajati", lines: [651], duri: ["ta-kasra-without-tanwin"], susi: ["ta-kasra-without-tanwin"], scope: "narfa darajati man nashau in al-Anam and Yusuf; Hafs reads ta with kasra tanwin" },
  { id: "iqtadih", lines: [652, 653], duri: ["ha-sukun-retained"], susi: ["ha-sukun-retained"], scope: "fa-bi-hudahum iqtadih in al-Anam: the ha is retained with sukun in continuation and at a stop, as for Hafs" },
  { id: "laqad-taqattaa-baynukum", lines: [655], duri: ["nun-damma"], susi: ["nun-damma"], scope: "laqad taqattaa baynukum in al-Anam; Hafs reads nun-fatha" },
  { id: "wa-jailu-al-layli", lines: [655, 656], duri: ["jim-alif-ayn-kasra-lam-damma-next-lam-kasra"], susi: ["jim-alif-ayn-kasra-lam-damma-next-lam-kasra"], scope: "wa-jailu al-layli in al-Anam; Hafs reads wa-jaala al-layla, with no alif and both final lams fatha" },
  { id: "fa-mustaqirrun", lines: [656], duri: ["qaf-kasra"], susi: ["qaf-kasra"], scope: "fa-mustaqirrun wa-mustawda in al-Anam; Hafs reads qaf-fatha" },
  { id: "wa-tammat-kalimatu-rabbika", lines: [661], duri: ["plural-alif"], susi: ["plural-alif"], scope: "wa-tammat kalimatu rabbika in al-Anam; Hafs reads singular kalimatu" },
  { id: "munzalun-anam", lines: [662], duri: ["nun-sukun-zay-unshaddened"], susi: ["nun-sukun-zay-unshaddened"], scope: "annahu munzalun min rabbika in al-Anam; Hafs reads nun-fatha and zay-shaddah" },
  { id: "hurrima-alaykum", lines: [662], duri: ["ha-damma-ra-kasra"], susi: ["ha-damma-ra-kasra"], scope: "ma hurrima alaykum in al-Anam; Hafs reads active ha-fatha and ra-fatha" },
  { id: "wa-qad-fussila", lines: [662, 663], duri: ["fa-damma-sad-kasra"], susi: ["fa-damma-sad-kasra"], scope: "wa-qad fussila lakum in al-Anam; Hafs reads active fa-fatha and sad-fatha" },
  { id: "layadilluna-liyadillu", lines: [663], duri: ["ya-fatha"], susi: ["ya-fatha"], scope: "la-yadilluna bi-ahwaihim in al-Anam and li-yadillu an sabilika in Yunus; Hafs reads initial ya-damma" },
  { id: "nahshuruhum-and-naqulu", lines: [667], duri: ["nun-first-person"], susi: ["nun-first-person"], scope: "the four specified verbs: second nahshuruhum in al-Anam and Yunus, and nahshuruhum then naqulu in Saba; Hafs reads initial ya in these four, while the earlier al-Anam and Yunus examples keep nun for all" },
  { id: "al-maaz", lines: [676], duri: ["ayn-fatha"], susi: ["ayn-fatha"], scope: "wa-mina al-maaz in al-Anam; Hafs reads ayn-sukun" },
  { id: "tadhakkarun", lines: [677, 681], duri: ["dhal-shaddah"], susi: ["dhal-shaddah"], scope: "tadhakkarun with one written initial ta wherever the source pattern occurs, including the separately named al-Araf example; Hafs reads dhal unshaddened" },
  { id: "dinan-qayyiman", lines: [679], duri: ["qaf-fatha-ya-kasra-shaddah"], susi: ["qaf-fatha-ya-kasra-shaddah"], scope: "dinan qayyiman in al-Anam; Hafs reads qaf-kasra, ya-fatha and no shaddah" },
  { id: "nushuran-three", lines: [688, 689], duri: ["nun-damma-shin-damma"], susi: ["nun-damma-shin-damma"], scope: "nushuran bayna yaday rahmatihi in al-Araf, al-Furqan and al-Naml; Hafs reads bushran with ba-damma and shin-sukun" },
  { id: "ublighukum-three", lines: [690, 691], duri: ["ba-sukun-lam-unshaddened"], susi: ["ba-sukun-lam-unshaddened"], scope: "ublighukum risalati rabbi in the two al-Araf cases and ublighukum ma ursiltu bihi in al-Ahqaf; Hafs reads ba-fatha and lam-shaddah" },
  { id: "a-innakum-latatuna-araf", lines: [196, 197, 198, 691], duri: ["interrogative-second-hamza-tashil-with-separator"], susi: ["interrogative-second-hamza-tashil-with-separator"], scope: "a-innakum latatuna al-rijal in al-Araf; Hafs reads a statement with one hamza" },
  { id: "a-inna-lana-ajran-araf", lines: [196, 197, 198, 692], duri: ["interrogative-second-hamza-tashil-with-separator"], susi: ["interrogative-second-hamza-tashil-with-separator"], scope: "a-inna lana la-ajran in al-Araf; Hafs reads a statement with one hamza; the al-Shuara occurrence is interrogative for all" },
  { id: "talaqqaf-three", lines: [694], duri: ["lam-fatha-qaf-shaddah"], susi: ["lam-fatha-qaf-shaddah"], scope: "talaqqaf in al-Araf, al-Shuara and Ta Ha; Hafs reads lam-sukun and qaf without shaddah" },
  { id: "la-tuftahu-abwab", lines: [684, 685], duri: ["ta-feminine-fa-sukun-ta-unshaddened"], susi: ["ta-feminine-fa-sukun-ta-unshaddened"], scope: "la tuftaḥu lahum abwabu al-sama in al-Araf; Hafs also uses feminine ta but reads fa-fatha and the following ta shaddah" },
  { id: "rushdan-kahf-third", lines: [698, 699], duri: ["ra-fatha-shin-fatha"], susi: ["ra-fatha-shin-fatha"], scope: "mimma ullimta rushdan, the third named form in al-Kahf; Hafs reads ra-damma and shin-sukun, while the earlier two rashadan forms have ra-fatha and shin-fatha for all" },
  { id: "khatayakum-khatayahum", lines: [702, 703], duri: ["khataya-plural"], susi: ["khataya-plural"], scope: "khatayakum in al-Araf and khatayahum in Nuh; Hafs reads khatiatikum and khatiatihim" },
  { id: "maadhiratun-araf", lines: [703], duri: ["ta-damma"], susi: ["ta-damma"], scope: "qalu maadhiratun ila rabbikum in al-Araf; Hafs reads ta-fatha" },
  { id: "dhurriyyati-araf-tur", lines: [706, 707], duri: ["plural-alif-ta-kasra"], susi: ["plural-alif-ta-kasra"], scope: "dhurriyyatihim in al-Araf and both named al-Tur forms; Hafs reads all three singular, with fatha in the al-Araf and second al-Tur occurrences and damma in the first al-Tur occurrence" },
  { id: "id-yaghshakumu-al-nuasu", lines: [715], duri: ["ya-fatha-ghayn-sukun-shin-fatha-alif-nuasu-sin-damma"], susi: ["ya-fatha-ghayn-sukun-shin-fatha-alif-nuasu-sin-damma"], scope: "idh yaghshakumu al-nuasu in al-Anfal; Hafs reads yughashshikumu al-nuasa with ya-damma, ghayn-fatha, shin-shaddah and kasra followed by ya, and sin-fatha" },
  { id: "muwahhinun-kayda", lines: [717], duri: ["waw-fatha-ha-shaddah-tanwin-kayd-dal-fatha"], susi: ["waw-fatha-ha-shaddah-tanwin-kayd-dal-fatha"], scope: "muwahhinun kayda al-kafirin in al-Anfal; Hafs reads muhin-u without tanwin and kaydi with dal-kasra" },
  { id: "wa-inna-allaha-maal-muminin", lines: [718], duri: ["hamza-kasra"], susi: ["hamza-kasra"], scope: "wa-inna Allaha maa al-muminin after muwhin kayd in al-Anfal; Hafs reads hamza-fatha" },
  { id: "al-idwati-both", lines: [718], duri: ["ayn-kasra"], susi: ["ayn-kasra"], scope: "al-idwati al-dunya and al-idwati al-quswa in al-Anfal; Hafs reads ayn-damma in both" },
  { id: "la-tahsabanna-sabaqu", lines: [538, 720], duri: ["initial-ta-sin-kasra"], susi: ["initial-ta-sin-kasra"], scope: "wa-la tahsibanna alladhina kafaru sabaqu in al-Anfal; Hafs reads initial ya and sin-fatha" },
  { id: "yakun-takun-miatun", lines: [722], duri: ["second-ya-third-ta"], susi: ["second-ya-third-ta"], scope: "the second and third in yakun minkum miatun in al-Anfal; Hafs reads ya in both" },
  { id: "dufan-anfal", lines: [722, 723], duri: ["dad-damma"], susi: ["dad-damma"], scope: "anna fikum dufan in al-Anfal; Hafs reads dad-fatha" },
  { id: "takuna-lahu-asra", lines: [723], duri: ["initial-ta-feminine"], susi: ["initial-ta-feminine"], scope: "an takuna lahu asra in al-Anfal; Hafs reads initial ya" },
  { id: "min-al-usara", lines: [723], duri: ["hamza-damma-sin-fatha-alif"], susi: ["hamza-damma-sin-fatha-alif"], scope: "min al-usara in al-Anfal; Hafs reads al-asra with hamza-fatha and sin-sukun" },
  { id: "yamuru-masjid-allah", lines: [725], duri: ["singular-masjid"], susi: ["singular-masjid"], scope: "an yamuru masjid Allah, the first named form in al-Tawba; Hafs reads plural masajid, as do all in the second named occurrence" },
  { id: "uzayru-ibn", lines: [726], duri: ["ra-damma-no-tanwin"], susi: ["ra-damma-no-tanwin"], scope: "uzayru ibn Allah in al-Tawba; Hafs reads tanwin on ra, with kasra at the next wasl junction" },
  { id: "yudahun", lines: [727], duri: ["ha-damma-no-hamza"], susi: ["ha-damma-no-hamza"], scope: "yudahun qawla alladhina in al-Tawba; Hafs reads ha-kasra followed by damma-hamza" },
  { id: "yadillu-bihi", lines: [728], duri: ["ya-fatha-dad-kasra"], susi: ["ya-fatha-dad-kasra"], scope: "yadillu bihi alladhina kafaru in al-Tawba; Hafs reads ya-damma and dad-fatha" },
  { id: "yufa-tuadhdhab-taifatun", lines: [730, 731], duri: ["ya-damma-fa-fatha-ta-feminine-dhal-fatha-taifatun-damma"], susi: ["ya-damma-fa-fatha-ta-feminine-dhal-fatha-taifatun-damma"], scope: "in yufa an taifatin tuadhdhab taifatun in al-Tawba; Hafs reads nafu nuadhdhib taifatan" },
  { id: "dairat-al-sui", lines: [732], duri: ["sin-damma"], susi: ["sin-damma"], scope: "alayhim dairatu al-sui in al-Tawba and the second named al-Fath occurrence; Hafs reads sin-fatha. The two zanna al-saw forms in al-Fath have sin-fatha for all" },
  { id: "salawatika-two", lines: [733], duri: ["plural-with-alif"], susi: ["plural-with-alif"], scope: "inna salawatika sakanun in al-Tawba, with ta-kasra, and a-salawatuka tamuruka in Hud, with ta-damma; Hafs reads the singular in both" },
  { id: "turjiu-murjaun", lines: [733, 734], duri: ["moving-hamza"], susi: ["moving-hamza"], scope: "turjiu man tashau in al-Ahzab and murjauna in al-Tawba; Hafs reads a ya in the first and no hamza in the second. Susi retains this moving hamza" },
  { id: "tuqattaa-qulubuhum", lines: [736], duri: ["initial-ta-damma"], susi: ["initial-ta-damma"], scope: "illa an tuqattaa qulubuhum in al-Tawba; Hafs reads initial ta-fatha" },
  { id: "tazigh-qulubu", lines: [737], duri: ["initial-ta-feminine"], susi: ["initial-ta-feminine"], scope: "min badi ma kada tazighu qulubun in al-Tawba; Hafs reads initial ya" },
  { id: "rusul-plural-pronoun", lines: [616], duri: ["sin-sukun"], susi: ["sin-sukun"], scope: "rusul when suffixed by a plural pronoun: rusuluna, rusulukum and rusuluhum wherever they occur; unsuffixed rusul and rusuluhu keep sin-damma, as does Hafs throughout" },
  { id: "subulana", lines: [616], duri: ["ba-sukun"], susi: ["ba-sukun"], scope: "subulana in Ibrahim and al-Ankabut; Hafs reads ba-damma" },
  { id: "suht", lines: [617], duri: ["ha-damma"], susi: ["ha-damma"], scope: "al-suht wherever it occurs; Hafs reads ha-sukun" },
  { id: "udhun", lines: [617], duri: ["dhal-damma"], susi: ["dhal-damma"], scope: "udhun in its singular and dual forms, definite, indefinite or suffixed; Hafs also reads dhal-damma" },
  { id: "nukran-kahf-talaq", lines: [618, 619], duri: ["kaf-sukun"], susi: ["kaf-sukun"], scope: "nukran in al-Kahf and al-Talaq; Hafs also reads kaf-sukun; nukur in al-Qamar is distinct and has kaf-damma" },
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
