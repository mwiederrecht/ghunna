/** Reviewed lexical correspondences, independent of the provisional skeletal
 * matcher. Indices are zero-based among recognized words in each verse.
 * They refer to the supplied editions and are not a general alignment rule. */
export interface ReviewedAlignment {
  farshId: string;
  lines: readonly number[];
  duri: readonly [number, number, number];
  susi: readonly [number, number, number];
  hafs: readonly [number, number, number];
  analysis: "nun-vs-ya" | "ya-vs-nun" | "ya-vs-ta" | "ta-vs-ya" | "ta-vs-nun" | "nun-vs-ba" | "khataya-vs-khatiatikum" | "feminine-vs-pronoun" | "interrogative-encoding" | "yaqdi-vs-yaquss" | "anjaytana-vs-anjana" | "two-hamzas-omission" | "wara-two-hamzas-omission" | "yuha-vs-nuhi" | "nunshir-vs-nunshiz" | "atbana-vs-ittabaat" | "witaan-vs-watan" | "zha-vs-dad" | "tha-vs-ba";
  beforeOffset?: number;
  afterOffset?: number;
  explanation: string;
}

const personChange = (farshId: string, ayah: number, index: number): ReviewedAlignment => ({
  farshId, lines: [825], duri: [17, ayah, index], susi: [17, ayah, index], hafs: [17, ayah, index], analysis: "nun-vs-ya",
  explanation: "Abu Amr has first-person-plural nun where Hafs has third-person ya; the remaining word skeleton and neighboring anchors agree.",
});

const otherVariant = (farshId: string, ayah: number, index: number, line: number, analysis: ReviewedAlignment["analysis"], explanation: string): ReviewedAlignment => ({
  farshId, lines: [line], duri: [17, ayah, index], susi: [17, ayah, index], hafs: [17, ayah, index], analysis, explanation,
});
const earlyVariant = (farshId: string, lines: readonly number[], duri: readonly [number, number, number], hafs: readonly [number, number, number], analysis: ReviewedAlignment["analysis"]): ReviewedAlignment => ({
  farshId, lines, duri, susi: duri, hafs, analysis, explanation: "The poem and al-Wafi specify the variant; adjacent words anchor the edition-specific correspondence.",
});

/** Source-named variants; each keeps its poem line and analysis. */
export const REVIEWED_ALIGNMENTS: readonly ReviewedAlignment[] = [
  earlyVariant("yawma-nanfukhu-ta-ha", [883], [20,100,1], [20,102,1], "nun-vs-ya"),
  earlyVariant("li-yuhsinakum-anbiya", [890], [21,79,4], [21,80,4], "ya-vs-ta"),
  earlyVariant("fa-kaayyin-ahlaktuha-hajj", [900], [22,43,3], [22,45,3], "ta-vs-nun"),
  earlyVariant("nahshuruhum-furqan", [920,921], [25,17,1], [25,17,1], "nun-vs-ya"),
  earlyVariant("fama-yastatiuna-furqan", [921], [25,19,5], [25,19,5], "ya-vs-ta"),
  earlyVariant("nushuran-furqan", [688,689], [25,48,4], [25,48,4], "nun-vs-ba"),
  earlyVariant("yukhfuna-naml", [937], [27,25,11], [27,25,11], "ya-vs-ta"),
  earlyVariant("yulinuna-naml", [937], [27,25,13], [27,25,13], "ya-vs-ta"),
  earlyVariant("qalilan-ma-yadhdhakkarun-naml", [677,941], [27,64,15], [27,62,15], "ya-vs-ta"),
  earlyVariant("nushuran-naml", [688,689], [27,65,9], [27,63,9], "nun-vs-ba"),
  earlyVariant("bima-yafalun-naml", [943], [27,90,17], [27,88,17], "ya-vs-ta"),
  earlyVariant("amma-yamaluna-naml", [769], [27,95,10], [27,93,10], "ya-vs-ta"),
  earlyVariant("afala-yaqilun-qasas", [950], [28,60,14], [28,60,14], "ya-vs-ta"),
  earlyVariant("naqulu-dhuqu-ankabut", [955], [29,55,8], [29,55,8], "nun-vs-ya"),
  earlyVariant("thumma-ilayhi-yurjaun-rum", [955], [30,10,7], [30,11,7], "ya-vs-ta"),
  earlyVariant("la-tanfau-rum", [960], [30,57,2], [30,57,2], "ta-vs-ya"),
  earlyVariant("bima-yamalun-khabiran-ahzab", [964], [33,2,10], [33,2,10], "ya-vs-ta"),
  earlyVariant("bima-yamalun-basiran-ahzab", [964], [33,9,19], [33,9,19], "ya-vs-ta"),
  earlyVariant("an-takuna-lahum-ahzab", [973], [33,36,11], [33,36,11], "ta-vs-ya"),
  earlyVariant("la-tahillu-laka-ahzab", [973,974], [33,52,1], [33,52,1], "ta-vs-ya"),
  earlyVariant("lanan-kathiran-ahzab", [974], [33,68,7], [33,68,7], "tha-vs-ba"),
  earlyVariant("hal-yujza-al-kafuru-saba", [979], [34,17,5], [34,17,5], "ya-vs-nun"),
  earlyVariant("nahshuruhum-saba", [667], [34,40,1], [34,40,1], "nun-vs-ya"),
  earlyVariant("naqulu-lil-malaika-saba", [667], [34,40,4], [34,40,4], "nun-vs-ya"),
  earlyVariant("kadhalika-yujza-kullu-fatir", [984], [35,36,15], [35,36,15], "ya-vs-nun"),
  earlyVariant("la-tanfau-ghafir", [960], [40,52,2], [40,52,2], "ta-vs-ya"),
  earlyVariant("qalilan-ma-yatadhakkarun-ghafir", [1014], [40,58,12], [40,58,12], "ya-vs-ta"),
  earlyVariant("wa-yalamu-ma-yafalun-shura", [1018], [42,23,11], [42,25,11], "ya-vs-ta"),
  earlyVariant("kal-muhli-taghli-dukhan", [1029], [44,43,1], [44,45,1], "ta-vs-ya"),
  earlyVariant("yutaqabbalu-ahqaf", [1034], [46,15,2], [46,16,2], "ya-vs-nun"),
  earlyVariant("yutajawazu-ahqaf", [1034], [46,15,7], [46,16,7], "ya-vs-nun"),
  earlyVariant("la-tara-illa-masakinahum-ahqaf", [1036], [46,24,7], [46,25,7], "ta-vs-ya"),
  earlyVariant("li-yuminu-fath", [1041], [48,9,0], [48,9,0], "ya-vs-ta"),
  { ...earlyVariant("yuazziruhu-fath", [1041], [48,9,3], [48,9,3], "ya-vs-ta"), afterOffset: 3 },
  { ...earlyVariant("yuwaqqiruhu-fath", [1041], [48,9,4], [48,9,4], "ya-vs-ta"), beforeOffset: 2, afterOffset: 2 },
  { ...earlyVariant("yusabbihuhu-fath", [1041], [48,9,5], [48,9,5], "ya-vs-ta"), beforeOffset: 3 },
  earlyVariant("bima-yamaluna-basiran-fath", [1043], [48,24,17], [48,24,17], "ya-vs-ta"),
  earlyVariant("jaa-ajaluhum-yunus", [202,203,204,205,208], [10,49,15], [10,49,15], "two-hamzas-omission"),
  earlyVariant("jaa-amruna-hud-first", [202,203,204,205,208], [11,40,2], [11,40,2], "two-hamzas-omission"),
  earlyVariant("jaa-amruna-hud-second", [202,203,204,205,208], [11,57,1], [11,58,1], "two-hamzas-omission"),
  earlyVariant("jaa-amruna-hud-third", [202,203,204,205,208], [11,65,1], [11,66,1], "two-hamzas-omission"),
  earlyVariant("waraa-ishaqqa-hud", [202,203,204,205,208], [11,70,6], [11,71,6], "wara-two-hamzas-omission"),
  earlyVariant("jaa-amru-rabbik-hud", [202,203,204,205,208], [11,75,6], [11,76,6], "two-hamzas-omission"),
  earlyVariant("jaa-amruna-hud-fourth", [202,203,204,205,208], [11,81,1], [11,82,1], "two-hamzas-omission"),
  earlyVariant("jaa-amruna-hud-fifth", [202,203,204,205,208], [11,94,1], [11,94,1], "two-hamzas-omission"),
  earlyVariant("jaa-amru-rabbik-hud-last", [202,203,204,205,208], [11,101,17], [11,101,17], "two-hamzas-omission"),
  earlyVariant("jaa-ala-lut-hijr", [202,203,204,205,208], [15,61,1], [15,61,1], "two-hamzas-omission"),
  earlyVariant("jaa-ahlu-madina-hijr", [202,203,204,205,208], [15,67,0], [15,67,0], "two-hamzas-omission"),
  earlyVariant("jaa-ajaluhum-nahl", [202,203,204,205,208], [16,61,16], [16,61,16], "two-hamzas-omission"),
  earlyVariant("la-tahsabanna-sabaqu", [538,720], [8,60,1], [8,59,1], "ta-vs-ya"),
  earlyVariant("takun-minkum-miatun", [722,723], [8,67,9], [8,66,9], "ta-vs-ya"),
  earlyVariant("takuna-lahu-asra", [723], [8,68,4], [8,67,4], "ta-vs-ya"),
  earlyVariant("yufa-tawba", [730,731], [9,66,7], [9,66,7], "ya-vs-nun"),
  earlyVariant("tuadhdhab-taifatun", [730,731], [9,66,11], [9,66,11], "ta-vs-nun"),
  earlyVariant("tazigh-qulubu", [737], [9,118,16], [9,117,16], "ta-vs-ya"),
  earlyVariant("nahshuruhum-yunus-second", [667], [10,45,1], [10,45,1], "nun-vs-ya"),
  earlyVariant("amma-yamaluna-hud", [769], [11,122,15], [11,123,15], "ya-vs-ta"),
  { ...earlyVariant("nartaa-yusuf", [774], [12,12,3], [12,12,3], "nun-vs-ya"), afterOffset: 2 },
  { ...earlyVariant("nalab-yusuf", [774], [12,12,4], [12,12,4], "nun-vs-ya"), beforeOffset: 2 },
  earlyVariant("yuha-ilayhim-yusuf", [783], [12,109,6], [12,109,6], "yuha-vs-nuhi"),
  earlyVariant("afala-yaqilun-yusuf", [636,637], [12,109,28], [12,109,28], "ya-vs-ta"),
  earlyVariant("tusqa-bimain", [788], [13,4,12], [13,4,12], "ta-vs-ya"),
  earlyVariant("tuqiduna-rad", [795], [13,19,12], [13,17,12], "ta-vs-ya"),
  earlyVariant("taduna-nahl", [808], [16,20,1], [16,20,1], "ta-vs-ya"),
  earlyVariant("yuha-ilayhim-nahl", [783], [16,43,6], [16,43,6], "yuha-vs-nuhi"),
  { ...earlyVariant("tatafayyau-zilaluhu", [811], [16,48,8], [16,48,8], "ta-vs-ya"), susi: [16,48,9] },
  earlyVariant("layajziyanna-sabaru", [813,814], [16,96,7], [16,96,7], "ya-vs-nun"),
  earlyVariant("atbanahum-tur", [1047], [52,19,2], [52,21,2], "atbana-vs-ittabaat"),
  earlyVariant("naslukhu-jinn", [1086], [72,17,7], [72,17,7], "nun-vs-ya"),
  earlyVariant("witaan-muzzammil", [1088], [73,6,5], [73,6,5], "witaan-vs-watan"),
  earlyVariant("yuhibbuna-qiyama", [1092], [75,19,2], [75,20,2], "ya-vs-ta"),
  earlyVariant("yadharuna-qiyama", [1092], [75,20,0], [75,21,0], "ya-vs-ta"),
  earlyVariant("yashauna-insan", [1097], [76,30,1], [76,30,1], "ya-vs-ta"),
  earlyVariant("zhanin-takwir", [1104], [81,24,4], [81,24,4], "zha-vs-dad"),
  earlyVariant("yuthiruna-ala", [1108], [87,16,1], [87,16,1], "ya-vs-ta"),
  earlyVariant("yusmau-ghashiya", [1108,1109], [88,11,1], [88,11,1], "ya-vs-ta"),
  earlyVariant("yukrimuna-yatim-fajr", [1111], [89,19,3], [89,17,3], "ya-vs-ta"),
  earlyVariant("yahudduna-fajr", [1111], [89,20,1], [89,18,1], "ya-vs-ta"),
  earlyVariant("yakuluna-fajr", [1111], [89,21,0], [89,19,0], "ya-vs-ta"),
  earlyVariant("yuhibbuna-mal-fajr", [1111], [89,22,0], [89,20,0], "ya-vs-ta"),
  earlyVariant("tumna-qiyama", [1092], [75,36,5], [75,37,5], "ta-vs-ya"),
  earlyVariant("jaa-ahad-nisa", [202,203,204,205,208], [4,43,26], [4,43,26], "two-hamzas-omission"),
  earlyVariant("lam-yakun-baynakum", [602], [4,72,8], [4,73,8], "ya-vs-ta"),
  earlyVariant("fasawfa-yutihi", [216,217,606,607], [4,113,23], [4,114,23], "ya-vs-nun"),
  earlyVariant("sawfa-nutihim", [216,217,611,612], [4,151,11], [4,152,11], "nun-vs-ya"),
  earlyVariant("jaa-ahad-maida", [202,203,204,205,208], [5,7,28], [5,6,28], "two-hamzas-omission"),
  earlyVariant("jaa-ajaluhum", [202,203,204,205,208], [7,32,4], [7,34,4], "two-hamzas-omission"),
  earlyVariant("nushuran-araf", [688,689], [7,56,4], [7,57,4], "nun-vs-ba"),
  earlyVariant("khatayakum-araf", [702,703], [7,161,17], [7,161,17], "khataya-vs-khatiatikum"),
  earlyVariant("afala-yaqilun-araf", [636,637], [7,169,39], [7,169,39], "ya-vs-ta"),
  earlyVariant("an-yaqulu-yawm", [708,709], [7,172,18], [7,172,18], "ya-vs-ta"),
  earlyVariant("aw-yaqulu-innama", [708,709], [7,173,1], [7,173,1], "ya-vs-ta"),
  personChange("nakhsifa-bikum", 68, 2),
  personChange("nursila-alaykum-hasiban", 68, 7),
  personChange("nuidakum-fihi", 69, 3),
  personChange("fanursila-alaykum-qasifan", 69, 7),
  personChange("fanughriqakum", 69, 12),
  otherVariant("alla-yattakhidhu", 2, 8, 816, "ya-vs-ta", "Abu Amr reads the third person and Hafs the second person."),
  otherVariant("sayyiatan-isra", 38, 3, 821, "feminine-vs-pronoun", "Abu Amr reads the feminine accusative noun and Hafs a masculine pronoun suffix."),
  otherVariant("kama-taquluna-isra", 42, 6, 823, "ta-vs-ya", "Abu Amr reads the second person and Hafs the third person."),
  otherVariant("a-idha-isra-first", 49, 1, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  otherVariant("a-inna-isra-first", 49, 5, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  otherVariant("a-idha-isra-second", 98, 6, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  otherVariant("a-inna-isra-second", 98, 10, 789, "interrogative-encoding", "Both read a question; Abu Amr inserts an alif and eases the second hamza."),
  { farshId: "yaqdi-al-haqq", lines: [641, 642, 643], duri: [6, 58, 17], susi: [6, 58, 17], hafs: [6, 57, 17], analysis: "yaqdi-vs-yaquss", explanation: "Abu Amr reads the yaqdi form and Hafs yaquss; the printed Abu Amr form omits its final ya, including at a stop following the script (al-Wafi on 641–643)." },
  { farshId: "lainn-anjaytana", lines: [644, 645], duri: [6, 64, 11], susi: [6, 64, 11], hafs: [6, 63, 11], analysis: "anjaytana-vs-anjana", explanation: "Abu Amr reads the addressed anjaytana and Hafs the anjana form; the adjacent words anchor the correspondence." },
  { farshId: "yajalunahu-qaratis", lines: [654], duri: [6, 92, 25], susi: [6, 92, 25], hafs: [6, 91, 25], analysis: "ya-vs-ta", explanation: "Abu Amr reads the third person and Hafs the second person." },
  { farshId: "yubdunaha-qaratis", lines: [654], duri: [6, 92, 27], susi: [6, 92, 27], hafs: [6, 91, 27], analysis: "ya-vs-ta", afterOffset: 2, explanation: "Abu Amr reads the third person and Hafs the second person; the following verb is also a variant." },
  { farshId: "wa-yukhfuna-kathiran", lines: [654], duri: [6, 92, 28], susi: [6, 92, 28], hafs: [6, 91, 28], analysis: "ya-vs-ta", beforeOffset: 2, explanation: "Abu Amr reads the third person and Hafs the second person; the preceding verb is also a variant." },
  { farshId: "afala-yaqilun-anam", lines: [636, 637], duri: [6, 33, 12], susi: [6, 33, 12], hafs: [6, 32, 12], analysis: "ya-vs-ta", explanation: "Abu Amr reads the third person and Hafs the second person." },
  { farshId: "yawma-nahshuruhum-anam", lines: [667], duri: [6, 129, 1], susi: [6, 129, 1], hafs: [6, 128, 1], analysis: "nun-vs-ya", explanation: "Abu Amr reads the first person plural and Hafs the third person." },
  { farshId: "jaa-ahadakum", lines: [202, 203, 204, 205, 208], duri: [6, 62, 9], susi: [6, 62, 9], hafs: [6, 61, 9], analysis: "two-hamzas-omission", explanation: "In continuation Abu Amr drops the first of the two adjacent fatha hamzas; a stop restores it." },
  earlyVariant("tuqbalu-shafaatun", [453], [2,47,9], [2,48,9], "ta-vs-ya"),
  earlyVariant("am-yaquluna", [487], [2,139,1], [2,140,1], "ya-vs-ta"),
  earlyVariant("amma-yamaluna-baqara", [489], [2,148,16], [2,149,16], "ya-vs-ta"),
  earlyVariant("kayfa-nunshiruha", [522], [2,258,52], [2,259,52], "nunshir-vs-nunshiz"),
  earlyVariant("wa-nukaffiru-ankum", [537], [2,270,12], [2,271,12], "nun-vs-ya"),
  earlyVariant("wa-nuallimuhu", [557], [3,48,0], [3,48,0], "nun-vs-ya"),
  earlyVariant("fa-nuwaffihim-ujurahum", [558], [3,56,5], [3,57,5], "nun-vs-ya"),
  earlyVariant("wa-ilayhi-turjaun", [564,565], [3,82,13], [3,83,13], "ta-vs-ya"),
  earlyVariant("wa-ma-tafalu-min-khayr", [566], [3,115,1], [3,115,1], "ta-vs-ya"),
  earlyVariant("fa-lan-tukfaruh", [566], [3,115,5], [3,115,5], "ta-vs-ya"),
  earlyVariant("khayrun-mimma-tajmaun", [575], [3,157,13], [3,157,13], "ta-vs-ya"),
  earlyVariant("wa-allah-bima-yamalun-khabir", [579], [3,180,28], [3,180,28], "ya-vs-ta"),
  earlyVariant("layubayyinunnahu-linnas", [583,584], [3,187,7], [3,187,7], "ya-vs-ta"),
  earlyVariant("wa-la-yaktumunahu", [583,584], [3,187,10], [3,187,10], "ya-vs-ta"),
  earlyVariant("la-yahsabanna-yafrahun", [538,583,584], [3,188,1], [3,188,1], "ya-vs-ta"),
  earlyVariant("fa-la-yahsabannahum", [538,583,584], [3,188,13], [3,188,13], "ya-vs-ta"),
];

export interface ReviewedWeakAlignment {
  farshId: string;
  lines: readonly number[];
  duri: readonly [number, number, number];
  susi: readonly [number, number, number];
  hafs: readonly [number, number, number];
  analysis: "wasl-encoding" | "interrogative-tashil" | "interrogative-damma" | "zakariyya-hamza" | "risala-number" | "article-interrogative" | "as-sihr-interrogative" | "two-hamzas-omission" | "moving-hamza-retained" | "sakin-hamza-ibdal" | "huzuwan-hamza" | "rauf-short" | "final-alif-wasl" | "tayf-vs-taif";
  explanation: string;
}

/** Ḥafṣ counts the basmala as its first Fātiḥa verse in the supplied
 * edition. The two Abu Amr files start their numbered verses at al-hamdu;
 * the poem nevertheless requires basmala at the start of the surah. These
 * are explained source-only words, not synthetic word matches. */
export const EXPLAINED_HAFS_ONLY = [0, 1, 2, 3].map(index => ({
  hafs: [1, 1, index] as const, lines: [106] as const, sourceId: "surah-start-basmala",
  explanation: "The Hafs edition numbers this basmala word; the Abu Amr editions omit it from their numbered text, although both recite the basmala when starting the surah.",
}));

/** Weak skeletal pairs require sound-level review even if their normalized
 * spellings agree. These six are source-identified, not general heuristics. */
export const REVIEWED_WEAK_ALIGNMENTS: readonly ReviewedWeakAlignment[] = [
  { farshId: "sufahaa-amwalakum", lines: [202,203,204,205,208], duri: [4,5,2], susi: [4,5,2], hafs: [4,5,2], analysis: "two-hamzas-omission", explanation: "Abu Amr drops the first of two fatha hamzas in continuation." },
  { farshId: "nisaa-illa-nisa-first", lines: [202,203,204,205,208], duri: [4,22,6], susi: [4,22,6], hafs: [4,22,6], analysis: "two-hamzas-omission", explanation: "Abu Amr drops the first of two kasra hamzas in continuation." },
  { farshId: "nisaa-illa-nisa-second", lines: [202,203,204,205,208], duri: [4,24,2], susi: [4,24,2], hafs: [4,24,2], analysis: "two-hamzas-omission", explanation: "Abu Amr drops the first of two kasra hamzas in continuation." },
  { farshId: "huzuwan-dinakum", lines: [460,461], duri: [5,59,8], susi: [5,59,8], hafs: [5,57,8], analysis: "huzuwan-hamza", explanation: "Abu Amr retains the moving hamza; Hafs reads waw in its place." },
  { farshId: "huzuwan-ittakhadhuha", lines: [460,461], duri: [5,60,5], susi: [5,60,5], hafs: [5,58,5], analysis: "huzuwan-hamza", explanation: "Abu Amr retains the moving hamza; Hafs reads waw in its place." },
  { farshId: "tubriu-al-akmah", lines: [216,217], duri: [5,112,38], susi: [5,112,38], hafs: [5,110,38], analysis: "moving-hamza-retained", explanation: "The moving hamza is retained by all three." },
  { farshId: "tilqaa-ashab", lines: [202,203,204,205,208], duri: [7,46,3], susi: [7,46,3], hafs: [7,47,3], analysis: "two-hamzas-omission", explanation: "Abu Amr drops the first of two fatha hamzas in continuation." },
  { farshId: "tayf-araf", lines: [712], duri: [7,201,5], susi: [7,201,5], hafs: [7,201,5], analysis: "tayf-vs-taif", explanation: "Abu Amr reads tayf with a sakin ya; Hafs reads taif with alif and a moving hamza." },
  { farshId: "quria-al-quran", lines: [216,217], duri: [7,204,1], susi: [7,204,1], hafs: [7,204,1], analysis: "moving-hamza-retained", explanation: "The hamza is moving and retained by all three." },
  { farshId: "istuhzia-anam", lines: [495, 496, 497], duri: [6, 11, 1], susi: [6, 11, 1], hafs: [6, 10, 1], analysis: "wasl-encoding", explanation: "The differing initial alif encoding represents omitted waṣl in continuation." },
  { farshId: "a-innakum-latashhadun", lines: [196, 197, 198], duri: [6, 20, 18], susi: [6, 20, 18], hafs: [6, 19, 18], analysis: "interrogative-tashil", explanation: "Abu Amr eases the second hamza with an inserted separator; Hafs pronounces both without the separator." },
  { farshId: "zakariyya-anam", lines: [553], duri: [6, 86, 0], susi: [6, 86, 0], hafs: [6, 85, 0], analysis: "zakariyya-hamza", explanation: "Abu Amr retains a final hamza; Hafs reads the name without it." },
  { farshId: "risalatihi-anam", lines: [664, 665], duri: [6, 125, 17], susi: [6, 125, 17], hafs: [6, 124, 17], analysis: "risala-number", explanation: "Abu Amr reads the plural with kasra; Hafs reads the singular with fatha." },
  { farshId: "adh-dhakarayn-anam-first", lines: [192, 193, 194], duri: [6, 144, 9], susi: [6, 144, 9], hafs: [6, 143, 9], analysis: "article-interrogative", explanation: "Both have the two source-named ways, ibdal with six or tashil without a separator." },
  { farshId: "haulai-illa-isra", lines: [202, 203, 204, 205, 208], duri: [17, 102, 5], susi: [17, 102, 5], hafs: [17, 102, 5], analysis: "two-hamzas-omission", explanation: "In continuation Abu Amr drops the first of the adjacent kasra hamzas; a stop restores it." },
  { farshId: "as-sihr-yunus", lines: [192, 193, 194], duri: [10, 81, 7], susi: [10, 81, 7], hafs: [10, 81, 7], analysis: "as-sihr-interrogative", explanation: "Abu Amr reads an interrogation with ibdal or tashil of article waṣl; Hafs reads a statement." },
  { farshId: "yastahziu-bihim", lines: [216,217], duri: [2,14,1], susi: [2,14,1], hafs: [2,15,1], analysis: "moving-hamza-retained", explanation: "The hamza is moving and is retained in all three readings." },
  { farshId: "haulai-in-baqara", lines: [202,203,204,205,208], duri: [2,30,11], susi: [2,30,11], hafs: [2,31,11], analysis: "two-hamzas-omission", explanation: "Abu Amr drops the first of the adjacent kasra hamzas in continuation." },
  { farshId: "huzuwan-attakhidhuna", lines: [460,461], duri: [2,66,12], susi: [2,66,12], hafs: [2,67,12], analysis: "huzuwan-hamza", explanation: "Abu Amr retains the moving hamza; Hafs reads waw in its place." },
  { farshId: "faddaraatum-baqara", lines: [216,217], duri: [2,71,3], susi: [2,71,3], hafs: [2,72,3], analysis: "sakin-hamza-ibdal", explanation: "Susi replaces the sakin hamza with alif; Duri and Hafs retain it." },
  { farshId: "rauf-bil-nas-baqara", lines: [487], duri: [2,142,43], susi: [2,142,43], hafs: [2,143,43], analysis: "rauf-short", explanation: "Abu Amr omits the madd after hamza; Hafs retains it." },
  { farshId: "rauf-bil-ibad-baqara", lines: [487], duri: [2,205,9], susi: [2,205,9], hafs: [2,207,9], analysis: "rauf-short", explanation: "Abu Amr omits the madd after hamza; Hafs retains it." },
  { farshId: "huzuwan-ayat-allah", lines: [460,461], duri: [2,229,24], susi: [2,229,24], hafs: [2,231,24], analysis: "huzuwan-hamza", explanation: "Abu Amr retains the moving hamza; Hafs reads waw in its place." },
  { farshId: "a-unabbiukum-khayr", lines: [200,201], duri: [3,15,1], susi: [3,15,1], hafs: [3,15,1], analysis: "interrogative-damma", explanation: "Abu Amr eases the second hamza with or without a separator; Hafs pronounces both without a separator." },
  { farshId: "rauf-bil-ibad-imran", lines: [487], duri: [3,30,24], susi: [3,30,24], hafs: [3,30,24], analysis: "rauf-short", explanation: "Abu Amr omits the madd after hamza; Hafs retains it." },
  { farshId: "zakariyya-kafalaha", lines: [553], duri: [3,37,8], susi: [3,37,8], hafs: [3,37,8], analysis: "zakariyya-hamza", explanation: "Abu Amr retains a final hamza; Hafs reads the name without it." },
  { farshId: "zakariyya-al-mihrab", lines: [553], duri: [3,37,12], susi: [3,37,12], hafs: [3,37,12], analysis: "zakariyya-hamza", explanation: "Abu Amr retains a final hamza; Hafs reads the name without it." },
  { farshId: "zakariyya-daa-rabbahu", lines: [553], duri: [3,38,2], susi: [3,38,2], hafs: [3,38,2], analysis: "zakariyya-hamza", explanation: "Abu Amr retains a final hamza; Hafs reads the name without it." },
  { farshId: "wa-ubriu-al-akmah", lines: [216,217], duri: [3,48,28], susi: [3,48,28], hafs: [3,49,23], analysis: "moving-hamza-retained", explanation: "The hamza is moving and is retained in all three readings." },
  { farshId: "tubawwiu-al-muminin", lines: [216,217], duri: [3,121,4], susi: [3,121,4], hafs: [3,121,4], analysis: "moving-hamza-retained", explanation: "The hamza is moving and is retained in all three readings." },
  { farshId: "la-ila-allah", lines: [335,336], duri: [3,158,4], susi: [3,158,4], hafs: [3,158,4], analysis: "final-alif-wasl", explanation: "The final alif is elided before the following article in continuation." },
];
