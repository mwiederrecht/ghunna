import type { ResidualReference } from "./reviewed-alignments.js";

/** Qunbul–Hafs lexical pairs in al-Baqara. Edition-specific references use
 * zero-based word indices; the editions do not have the same verse divisions.
 * Reading identities are from al-Shatibiyyah and al-Wafi, not the prints. */
export const REVIEWED_QUNBUL_HAFS = [
  { surah: 2, qunbul: { ayah: 47, word: 9 }, hafs: { ayah: 48, word: 9 }, entry: "la-tuqbalu-shafaa", lines: [453] },
  { surah: 2, qunbul: { ayah: 73, word: 36 }, hafs: { ayah: 74, word: 36 }, entry: "amma-yamalun-baqara", lines: [462] },
  { surah: 2, qunbul: { ayah: 82, word: 6 }, hafs: { ayah: 83, word: 6 }, entry: "wa-ma-yabuduna-illa-allah", lines: [463] },
  { surah: 2, qunbul: { ayah: 84, word: 48 }, hafs: { ayah: 85, word: 48 }, entry: "amma-yamalun-baqara-second", lines: [462] },
  { surah: 2, qunbul: { ayah: 139, word: 1 }, hafs: { ayah: 140, word: 1 }, entry: "am-yaquluna-ibrahim", lines: [487] },
  { surah: 2, qunbul: { ayah: 258, word: 52 }, hafs: { ayah: 259, word: 52 }, entry: "nunshiruha", lines: [522] },
  { surah: 2, qunbul: { ayah: 270, word: 12 }, hafs: { ayah: 271, word: 12 }, entry: "wa-nukaffiru-ankum", lines: [537] },
] as const;

/** Al Imran gaps, paired in source order, with separate edition references. */
export const REVIEWED_QUNBUL_HAFS_AL_IMRAN = [
  { surah: 3, qunbul: { ayah: 48, word: 0 }, hafs: { ayah: 48, word: 0 }, entry: "wanualimuhu-annikhluqu", lines: [557] },
  { surah: 3, qunbul: { ayah: 56, word: 5 }, hafs: { ayah: 57, word: 5 }, entry: "tayran-nuwaffihim", lines: [558] },
  { surah: 3, qunbul: { ayah: 72, word: 11 }, hafs: { ayah: 73, word: 11 }, entry: "a-an-yuta", lines: [186, 187, 188] },
  { surah: 3, qunbul: { ayah: 82, word: 3 }, hafs: { ayah: 83, word: 3 }, entry: "ilayhi-turjaun-tabghun", lines: [564, 565] },
  { surah: 3, qunbul: { ayah: 82, word: 13 }, hafs: { ayah: 83, word: 13 }, entry: "ilayhi-turjaun-tabghun", lines: [564, 565] },
  { surah: 3, qunbul: { ayah: 115, word: 1 }, hafs: { ayah: 115, word: 1 }, entry: "tafalu-tukfaruhu", lines: [566] },
  { surah: 3, qunbul: { ayah: 115, word: 5 }, hafs: { ayah: 115, word: 5 }, entry: "tafalu-tukfaruhu", lines: [566] },
  { surah: 3, qunbul: { ayah: 156, word: 34 }, hafs: { ayah: 156, word: 34 }, entry: "bima-yamaluna-al-imran", lines: [573] },
  { surah: 3, qunbul: { ayah: 157, word: 13 }, hafs: { ayah: 157, word: 13 }, entry: "mimma-tajmaun", lines: [575] },
  { surah: 3, qunbul: { ayah: 180, word: 28 }, hafs: { ayah: 180, word: 28 }, entry: "bima-yamaluna-khabir", lines: [579] },
  { surah: 3, qunbul: { ayah: 187, word: 7 }, hafs: { ayah: 187, word: 7 }, entry: "li-yubayyinunnahu", lines: [583, 584] },
  { surah: 3, qunbul: { ayah: 187, word: 10 }, hafs: { ayah: 187, word: 10 }, entry: "li-yubayyinunnahu", lines: [583, 584] },
  { surah: 3, qunbul: { ayah: 188, word: 1 }, hafs: { ayah: 188, word: 1 }, entry: "yahsabanna-yafrahun", lines: [583, 584] },
  { surah: 3, qunbul: { ayah: 188, word: 13 }, hafs: { ayah: 188, word: 13 }, entry: "yahsabanna-yafrahun", lines: [583, 584] },
] as const;

export const REVIEWED_QUNBUL_HAFS_NISA = [
  { surah: 4, qunbul: { ayah: 76, word: 46 }, hafs: { ayah: 77, word: 46 }, entry: "la-yuzlamuna-fatila", lines: [602] },
  { surah: 4, qunbul: { ayah: 151, word: 11 }, hafs: { ayah: 152, word: 11 }, entry: "ulika-nutihim", lines: [611, 612] },
] as const;

export const REVIEWED_QUNBUL_HAFS_NISA_WEAK = [
  { surah: 4, qunbul: { ayah: 81, word: 2 }, hafs: { ayah: 82, word: 2 }, entry: "quran", lines: [502] },
] as const;

export const REVIEWED_QUNBUL_HAFS_MAIDA_WEAK = [
  { surah: 5, qunbul: { ayah: 55, word: 0 }, hafs: { ayah: 53, word: 0 }, entry: "yaqulu-yartadda-kuffara", lines: [621, 622] },
  { surah: 5, qunbul: { ayah: 103, word: 16 }, hafs: { ayah: 101, word: 16 }, entry: "quran", lines: [502] },
] as const;

export const REVIEWED_QUNBUL_HAFS_ANAM = [
  { surah: 6, qunbul: { ayah: 33, word: 12 }, hafs: { ayah: 32, word: 12 }, entry: "afala-yaqilun-named", lines: [636, 637] },
  { surah: 6, qunbul: { ayah: 64, word: 11 }, hafs: { ayah: 63, word: 11 }, entry: "khufya-anjaytana-yunjikum", lines: [644, 645] },
  { surah: 6, qunbul: { ayah: 92, word: 25 }, hafs: { ayah: 91, word: 25 }, entry: "yajalunahu-yubdunaha-yukhfuna", lines: [654] },
  { surah: 6, qunbul: { ayah: 92, word: 27 }, hafs: { ayah: 91, word: 27 }, entry: "yajalunahu-yubdunaha-yukhfuna", lines: [654] },
  { surah: 6, qunbul: { ayah: 92, word: 28 }, hafs: { ayah: 91, word: 28 }, entry: "yajalunahu-yubdunaha-yukhfuna", lines: [654] },
  { surah: 6, qunbul: { ayah: 129, word: 1 }, hafs: { ayah: 128, word: 1 }, entry: "nahshuruhum-named", lines: [667] },
  { surah: 6, qunbul: { ayah: 146, word: 13 }, hafs: { ayah: 145, word: 13 }, entry: "yakun-maytatun-hisad-maaz", lines: [675, 676] },
] as const;

export const REVIEWED_QUNBUL_HAFS_ANAM_WEAK = [
  { surah: 6, qunbul: { ayah: 20, word: 13 }, hafs: { ayah: 19, word: 13 }, entry: "quran", lines: [502] },
  { surah: 6, qunbul: { ayah: 86, word: 0 }, hafs: { ayah: 85, word: 0 }, entry: "wakafalaha-zakariya", lines: [552, 553] },
] as const;

/** In these al-Araf pairs both transmitters have the same cited readings. */
export const REVIEWED_QUNBUL_HAFS_ARAF = [
  { surah: 7, qunbul: { ayah: 56, word: 4 }, hafs: { ayah: 57, word: 4 }, entry: "shamsa-qamara-nujuma-nushuran", lines: [687, 689] },
  { surah: 7, qunbul: { ayah: 169, word: 39 }, hafs: { ayah: 169, word: 39 }, entry: "afala-yaqilun-named", lines: [636, 637] },
  { surah: 7, qunbul: { ayah: 186, word: 6 }, hafs: { ayah: 186, word: 6 }, entry: "taqulu-yulhidun-nadharuhum", lines: [708, 709] },
] as const;

export const REVIEWED_QUNBUL_HAFS_ARAF_WEAK = [
  { surah: 7, qunbul: { ayah: 144, word: 6 }, hafs: { ayah: 144, word: 6 }, entry: "risalati-araf", lines: [698, 699] },
  { surah: 7, qunbul: { ayah: 204, word: 2 }, hafs: { ayah: 204, word: 2 }, entry: "quran", lines: [502] },
] as const;

export const REVIEWED_QUNBUL_HAFS_ANFAL = [
  { surah: 8, qunbul: { ayah: 60, word: 1 }, hafs: { ayah: 59, word: 1 }, entry: "la-tahsabanna-sabaqu-mujizin", lines: [720] },
  { surah: 8, qunbul: { ayah: 66, word: 14 }, hafs: { ayah: 65, word: 14 }, entry: "takun-mia-duf-anfal-rum", lines: [722, 723] },
  { surah: 8, qunbul: { ayah: 67, word: 9 }, hafs: { ayah: 66, word: 9 }, entry: "takun-mia-duf-anfal-rum", lines: [722, 723] },
] as const;

export const REVIEWED_QUNBUL_HAFS_TAWBA = [
  { surah: 9, qunbul: { ayah: 66, word: 7 }, hafs: { ayah: 66, word: 7 }, entry: "in-yufa-tuadhdhab-taifatun", lines: [730, 731] },
  { surah: 9, qunbul: { ayah: 66, word: 11 }, hafs: { ayah: 66, word: 11 }, entry: "in-yufa-tuadhdhab-taifatun", lines: [730, 731] },
  { surah: 9, qunbul: { ayah: 118, word: 16 }, hafs: { ayah: 117, word: 16 }, entry: "tazighu-qulub-yarawn", lines: [737] },
] as const;

export const REVIEWED_QUNBUL_HAFS_TAWBA_WEAK = [
  { surah: 9, qunbul: { ayah: 112, word: 22 }, hafs: { ayah: 111, word: 22 }, entry: "quran", lines: [502] },
] as const;

/** The cited reading adds min; it has no corresponding Hafs word. */
export const REVIEWED_QUNBUL_HAFS_TAWBA_MIN = {
  surah: 9, qunbul: { ayah: 101, word: 17 }, entry: "min-tahtiha-sabiqun", lines: [733, 734],
} as const;

export const REVIEWED_QUNBUL_HAFS_YUNUS_HUD = [
  { surah: 10, qunbul: { ayah: 45, word: 1 }, hafs: { ayah: 45, word: 1 }, entry: "nahshuruhum-named", lines: [667] },
  { surah: 11, qunbul: { ayah: 121, word: 15 }, hafs: { ayah: 123, word: 15 }, entry: "ghafilin-amma-yamalun", lines: [769] },
] as const;

export const REVIEWED_QUNBUL_HAFS_YUNUS_WEAK = [
  { surah: 10, qunbul: { ayah: 15, word: 11 }, hafs: { ayah: 15, word: 11 }, entry: "quran", lines: [502] },
  { surah: 10, qunbul: { ayah: 37, word: 3 }, hafs: { ayah: 37, word: 3 }, entry: "quran", lines: [502] },
  { surah: 10, qunbul: { ayah: 61, word: 8 }, hafs: { ayah: 61, word: 8 }, entry: "quran", lines: [502] },
] as const;

export const REVIEWED_QUNBUL_HAFS_YUSUF = [
  { surah: 12, qunbul: { ayah: 12, word: 3 }, hafs: { ayah: 12, word: 3 }, entry: "ghayabat-nartai-nalab", lines: [773, 774, 775, 776] },
  { surah: 12, qunbul: { ayah: 12, word: 4 }, hafs: { ayah: 12, word: 4 }, entry: "ghayabat-nartai-nalab", lines: [773, 774, 775, 776] },
  { surah: 12, qunbul: { ayah: 56, word: 8 }, hafs: { ayah: 56, word: 8 }, entry: "naktal-nashau-hifzan", lines: [780] },
  { surah: 12, qunbul: { ayah: 62, word: 1 }, hafs: { ayah: 62, word: 1 }, entry: "lifityatihi-innaka-yusuf", lines: [781] },
  { surah: 12, qunbul: { ayah: 109, word: 6 }, hafs: { ayah: 109, word: 6 }, entry: "yuha-ilayhim-ilayhi", lines: [783] },
  { surah: 12, qunbul: { ayah: 109, word: 28 }, hafs: { ayah: 109, word: 28 }, entry: "afala-yaqilun-named", lines: [636, 637] },
] as const;
export const REVIEWED_QUNBUL_HAFS_YUSUF_WEAK = [
  { surah: 12, qunbul: { ayah: 2, word: 2 }, hafs: { ayah: 2, word: 2 }, entry: "quran", lines: [502] },
  { surah: 12, qunbul: { ayah: 3, word: 9 }, hafs: { ayah: 3, word: 9 }, entry: "quran", lines: [502] },
  { surah: 12, qunbul: { ayah: 90, word: 1 }, hafs: { ayah: 90, word: 1 }, entry: "lifityatihi-innaka-yusuf", lines: [781] },
] as const;
export const REVIEWED_BAZZI_HAFS_BISUI_ILLA = {
  surah: 12, bazzi: { ayah: 53, word: 6 }, hafs: { ayah: 53, word: 6 },
  entry: "bi-s-sui-illa", lines: [202, 203, 204, 205],
} as const;

export const REVIEWED_QUNBUL_HAFS_RAD = [
  { surah: 13, qunbul: { ayah: 4, word: 12 }, hafs: { ayah: 4, word: 12 }, entry: "tusqa-nufaddilu", lines: [788] },
  { surah: 13, qunbul: { ayah: 19, word: 12 }, hafs: { ayah: 17, word: 12 }, entry: "tuqiduna-saddu", lines: [795] },
] as const;
export const REVIEWED_QUNBUL_HAFS_RAD_HAMZAS = [
  { surah: 13, qunbul: { ayah: 5, word: 4 }, hafs: { ayah: 5, word: 4 } },
  { surah: 13, qunbul: { ayah: 5, word: 7 }, hafs: { ayah: 5, word: 7 } },
].map(site => ({ ...site, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793] }));
export const REVIEWED_QUNBUL_HAFS_RAD_WEAK = [
  { surah: 13, qunbul: { ayah: 32, word: 2 }, hafs: { ayah: 31, word: 2 }, entry: "quran", lines: [502] },
] as const;

export const REVIEWED_QUNBUL_HAFS_HIJR_NAHL = [
  { surah: 15, qunbul: { ayah: 8, word: 1 }, hafs: { ayah: 8, word: 1 }, entry: "rubbama-sukirat-tanazzal", lines: [802, 803] },
  { surah: 16, qunbul: { ayah: 20, word: 1 }, hafs: { ayah: 20, word: 1 }, entry: "yunbitu-taduna", lines: [808] },
  { surah: 16, qunbul: { ayah: 43, word: 6 }, hafs: { ayah: 43, word: 6 }, entry: "yuha-ilayhim-ilayhi", lines: [783] },
] as const;
export const REVIEWED_QUNBUL_HAFS_HIJR_NAHL_WEAK = [
  { surah: 15, qunbul: { ayah: 1, word: 4 }, hafs: { ayah: 1, word: 4 }, entry: "quran", lines: [502] },
  { surah: 15, qunbul: { ayah: 87, word: 5 }, hafs: { ayah: 87, word: 5 }, entry: "quran", lines: [502] },
  { surah: 15, qunbul: { ayah: 91, word: 2 }, hafs: { ayah: 91, word: 2 }, entry: "quran", lines: [502] },
  { surah: 16, qunbul: { ayah: 98, word: 2 }, hafs: { ayah: 98, word: 2 }, entry: "quran", lines: [502] },
] as const;
export const REVIEWED_QUNBUL_HAFS_JAA_ALA = {
  surah: 15, qunbul: { ayah: 61, word: 2 }, hafs: { ayah: 61, word: 2 }, entry: "jaa-ala", lines: [206, 207],
} as const;

export const REVIEWED_QUNBUL_HAFS_ISRA = [
  { surah: 17, qunbul: { ayah: 38, word: 3 }, hafs: { ayah: 38, word: 3 }, entry: "sayyiatan", lines: [821] },
  { surah: 17, qunbul: { ayah: 44, word: 0 }, hafs: { ayah: 44, word: 0 }, entry: "yaquluna-yusabbihu-rajlik", lines: [822, 823, 824] },
  ...([[68, 2], [68, 7], [69, 3], [69, 7], [69, 12]] as const).map(([ayah, word]) => ({ surah: 17, qunbul: { ayah, word }, hafs: { ayah, word }, entry: "nakhsifa-nursila-nuidakum", lines: [825] })),
] as const;
export const REVIEWED_QUNBUL_HAFS_ISRA_HAMZAS = ([[49, 1], [49, 5], [98, 6], [98, 10]] as const).map(([ayah, word]) => ({
  surah: 17, qunbul: { ayah, word }, hafs: { ayah, word }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793],
}));
export const REVIEWED_QUNBUL_HAFS_ISRA_WEAK = [
  { surah: 17, qunbul: { ayah: 31, word: 11 }, hafs: { ayah: 31, word: 11 }, entry: "khitaan", lines: [819] },
  { surah: 17, qunbul: { ayah: 93, word: 18 }, hafs: { ayah: 93, word: 18 }, entry: "qala-subhana-rabbi", lines: [829] },
  ...([[9, 2], [41, 4], [45, 2], [46, 13], [60, 18], [78, 7], [78, 10], [82, 2], [88, 10], [89, 5], [106, 0]] as const).map(([ayah, word]) => ({ surah: 17, qunbul: { ayah, word }, hafs: { ayah, word }, entry: "quran", lines: [502] })),
] as const;

export const REVIEWED_QUNBUL_HAFS_KAHF_TAHA = [
  { surah: 18, qunbul: { ayah: 35, word: 10 }, hafs: { ayah: 36, word: 10 }, entry: "thumurin-minhuma-lakinna", lines: [838, 839] },
  { surah: 18, qunbul: { ayah: 46, word: 1 }, hafs: { ayah: 47, word: 1 }, entry: "tusayyaru-jibalu-yaqulu", lines: [841, 842] },
  { surah: 18, qunbul: { ayah: 91, word: 2 }, hafs: { ayah: 95, word: 2 }, entry: "makkanani-sudafayn-atuni", lines: [854, 855, 856, 857] },
  { surah: 20, qunbul: { ayah: 132, word: 7 }, hafs: { ayah: 133, word: 7 }, entry: "tarda-yatihim", lines: [885, 886] },
] as const;
export const REVIEWED_QUNBUL_HAFS_MARYAM_HAMZA = [
  { surah: 19, qunbul: { ayah: 66, word: 2 }, hafs: { ayah: 66, word: 2 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201] },
] as const;
export const REVIEWED_QUNBUL_HAFS_KAHF_TAHA_WEAK = [
  { surah: 18, qunbul: { ayah: 53, word: 4 }, hafs: { ayah: 54, word: 4 }, entry: "quran", lines: [502] },
  { surah: 18, qunbul: { ayah: 94, word: 10 }, hafs: { ayah: 98, word: 10 }, entry: "dakkan-araf-kahf", lines: [697] },
  { surah: 19, qunbul: { ayah: 1, word: 5 }, hafs: { ayah: 2, word: 4 }, entry: "wakafalaha-zakariya", lines: [552, 553] },
  { surah: 19, qunbul: { ayah: 6, word: 0 }, hafs: { ayah: 7, word: 0 }, entry: "wakafalaha-zakariya", lines: [552, 553] },
  { surah: 20, qunbul: { ayah: 1, word: 4 }, hafs: { ayah: 2, word: 3 }, entry: "quran", lines: [502] },
  { surah: 20, qunbul: { ayah: 109, word: 7 }, hafs: { ayah: 112, word: 7 }, entry: "fala-yakhaf-waannaka", lines: [884] },
  { surah: 20, qunbul: { ayah: 110, word: 2 }, hafs: { ayah: 113, word: 2 }, entry: "quran", lines: [502] },
  { surah: 20, qunbul: { ayah: 111, word: 6 }, hafs: { ayah: 114, word: 6 }, entry: "quran", lines: [502] },
] as const;

export const REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA = [
  { surah: 21, qunbul: { ayah: 7, word: 5 }, hafs: { ayah: 7, word: 5 }, entry: "yuha-ilayhim-ilayhi", lines: [783] },
  { surah: 21, qunbul: { ayah: 25, word: 7 }, hafs: { ayah: 25, word: 7 }, entry: "yuha-ilayhim-ilayhi", lines: [783] },
  { surah: 21, qunbul: { ayah: 79, word: 4 }, hafs: { ayah: 80, word: 4 }, entry: "judhadhan-yuhsinakum", lines: [890] },
  { surah: 22, qunbul: { ayah: 45, word: 13 }, hafs: { ayah: 47, word: 13 }, entry: "ahlaknaha-yaddun", lines: [900] },
  { surah: 22, qunbul: { ayah: 60, word: 7 }, hafs: { ayah: 62, word: 7 }, entry: "muajjizin-taduna", lines: [901, 902] },
  { surah: 24, qunbul: { ayah: 35, word: 16 }, hafs: { ayah: 35, word: 16 }, entry: "durriyyun-yusabbihu-tawaqqadu", lines: [915, 916] },
  { surah: 25, qunbul: { ayah: 19, word: 5 }, hafs: { ayah: 19, word: 5 }, entry: "yakulu-yajalu-yahshuruhum", lines: [920, 921] },
  { surah: 25, qunbul: { ayah: 25, word: 4 }, hafs: { ayah: 25, word: 4 }, entry: "nunazzilu-malaikata", lines: [922] },
  { surah: 25, qunbul: { ayah: 48, word: 4 }, hafs: { ayah: 48, word: 4 }, entry: "shamsa-qamara-nujuma-nushuran", lines: [687, 689] },
] as const;
export const REVIEWED_QUNBUL_HAFS_MUMINUN_HAMZAS = [
  { surah: 23, qunbul: { ayah: 83, word: 1 }, hafs: { ayah: 82, word: 1 } },
  { surah: 23, qunbul: { ayah: 83, word: 6 }, hafs: { ayah: 82, word: 6 } },
].map(site => ({ ...site, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793] }));
export const REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_JOIN = [
  { surah: 26, qunbul: { ayah: 3, word: 6 }, hafs: { ayah: 4, word: 6 }, entry: "kasr-fath", lines: [209, 210, 211, 212] },
] as const;
export const REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_WEAK = [
  { surah: 21, qunbul: { ayah: 4, word: 0 }, hafs: { ayah: 4, word: 0 }, entry: "qul-rabbi-anbiya", lines: [887] },
  { surah: 21, qunbul: { ayah: 30, word: 0 }, hafs: { ayah: 30, word: 0 }, entry: "alam-yara-anbiya", lines: [887] },
  { surah: 21, qunbul: { ayah: 88, word: 0 }, hafs: { ayah: 89, word: 0 }, entry: "wakafalaha-zakariya", lines: [552, 553] },
  { surah: 25, qunbul: { ayah: 30, word: 7 }, hafs: { ayah: 30, word: 7 }, entry: "quran", lines: [502] },
  { surah: 25, qunbul: { ayah: 32, word: 6 }, hafs: { ayah: 32, word: 6 }, entry: "quran", lines: [502] },
] as const;
export const REVIEWED_QUNBUL_HAFS_ANBIYA_JOIN_WEAK = [
  { surah: 21, qunbul: { ayah: 98, word: 3 }, hafs: { ayah: 99, word: 3 }, entry: "kasr-fath", lines: [209, 210, 211, 212] },
] as const;

export const REVIEWED_QUNBUL_HAFS_NAML_RUM = [
  { surah: 27, qunbul: { ayah: 21, word: 6 }, hafs: { ayah: 21, word: 6 }, entry: "bishihabi-layatiyannani-makutha", lines: [932] },
  { surah: 27, qunbul: { ayah: 25, word: 11 }, hafs: { ayah: 25, word: 11 }, entry: "yukhfuna-yulinuna-atamiddunani", lines: [937] },
  { surah: 27, qunbul: { ayah: 25, word: 13 }, hafs: { ayah: 25, word: 13 }, entry: "yukhfuna-yulinuna-atamiddunani", lines: [937] },
  { surah: 27, qunbul: { ayah: 61, word: 11 }, hafs: { ayah: 59, word: 11 }, entry: "inna-nasa-inna-dammarnahum-tushrikun", lines: [940] },
  { surah: 27, qunbul: { ayah: 65, word: 9 }, hafs: { ayah: 63, word: 9 }, entry: "shamsa-qamara-nujuma-nushuran", lines: [687, 689] },
  { surah: 27, qunbul: { ayah: 82, word: 5 }, hafs: { ayah: 80, word: 5 }, entry: "la-yasmau-summ-mithqala", lines: [888, 889] },
  { surah: 27, qunbul: { ayah: 90, word: 17 }, hafs: { ayah: 88, word: 17 }, entry: "atuhu-yafalun", lines: [943] },
  { surah: 27, qunbul: { ayah: 95, word: 10 }, hafs: { ayah: 93, word: 10 }, entry: "ghafilin-amma-yamalun", lines: [769] },
  { surah: 29, qunbul: { ayah: 42, word: 4 }, hafs: { ayah: 42, word: 4 }, entry: "taduna-ayatun", lines: [954] },
  { surah: 29, qunbul: { ayah: 55, word: 8 }, hafs: { ayah: 55, word: 8 }, entry: "naqulu-turjaun-lanubawwianna", lines: [955, 956] },
  { surah: 30, qunbul: { ayah: 51, word: 5 }, hafs: { ayah: 52, word: 5 }, entry: "la-yasmau-summ-mithqala", lines: [888, 889] },
  { surah: 30, qunbul: { ayah: 56, word: 2 }, hafs: { ayah: 57, word: 2 }, entry: "la-tanfau-hudan-rahmatan", lines: [960] },
] as const;
export const REVIEWED_QUNBUL_HAFS_NAML_HAMZA = [
  { surah: 27, qunbul: { ayah: 69, word: 3 }, hafs: { ayah: 67, word: 3 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793] },
] as const;
export const REVIEWED_QUNBUL_HAFS_NAML_RUM_WEAK = [
  ...([[27,1,3,1,3], [27,6,2,6,2], [27,78,2,76,2], [27,94,2,92,2], [28,85,4,85,4], [30,57,5,58,5]] as const).map(([surah, qa, qw, ha, hw]) => ({ surah, qunbul: { ayah: qa, word: qw }, hafs: { ayah: ha, word: hw }, entry: "quran", lines: [502] })),
  { surah: 27, qunbul: { ayah: 89, word: 16 }, hafs: { ayah: 87, word: 16 }, entry: "atuhu-yafalun", lines: [943] },
  { surah: 28, qunbul: { ayah: 37, word: 0 }, hafs: { ayah: 37, word: 0 }, entry: "yusaddiqni-qala-musa", lines: [948] },
  { surah: 29, qunbul: { ayah: 19, word: 11 }, hafs: { ayah: 20, word: 11 }, entry: "yaraw-nashaata", lines: [952] },
  { surah: 30, qunbul: { ayah: 38, word: 1 }, hafs: { ayah: 39, word: 1 }, entry: "ataytum-no-alif", lines: [512] },
  { surah: 30, qunbul: { ayah: 49, word: 2 }, hafs: { ayah: 50, word: 2 }, entry: "yarbu-athari", lines: [959] },
] as const;
export const REVIEWED_QUNBUL_HAFS_NAML_ILAH = ([[62,20,60,20], [63,14,61,14], [64,10,62,10], [65,13,63,13], [66,10,64,10]] as const).map(([qa, qw, ha, hw]) => ({
  surah: 27, qunbul: { ayah: qa, word: qw }, hafs: { ayah: ha, word: hw }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201],
}));
export const REVIEWED_QUNBUL_HAFS_RUM_NUDHIQ = {
  surah: 30, qunbul: { ayah: 40, word: 9 }, hafs: { ayah: 41, word: 9 }, entry: "liyudhiqahum-rum", lines: [958],
} as const;

export const REVIEWED_QUNBUL_HAFS_LUQMAN_SABA = [
  { surah: 31, qunbul: { ayah: 19, word: 14 }, hafs: { ayah: 20, word: 14 }, entry: "nimatan-bahru-khalaqahu", lines: [962, 963] },
  { surah: 31, qunbul: { ayah: 29, word: 7 }, hafs: { ayah: 30, word: 7 }, entry: "muajjizin-taduna", lines: [901, 902] },
  { surah: 33, qunbul: { ayah: 30, word: 7 }, hafs: { ayah: 30, word: 7 }, entry: "iswa-nudaif-aladhaba", lines: [971, 972] },
  { surah: 33, qunbul: { ayah: 36, word: 11 }, hafs: { ayah: 36, word: 11 }, entry: "qirna-takuna-khatim-sadata", lines: [973, 974] },
  { surah: 33, qunbul: { ayah: 68, word: 7 }, hafs: { ayah: 68, word: 7 }, entry: "qirna-takuna-khatim-sadata", lines: [973, 974] },
  { surah: 34, qunbul: { ayah: 17, word: 5 }, hafs: { ayah: 17, word: 5 }, entry: "masakinihim-yujza", lines: [978, 979] },
  { surah: 34, qunbul: { ayah: 40, word: 1 }, hafs: { ayah: 40, word: 1 }, entry: "nahshuruhum-named", lines: [667] },
  { surah: 34, qunbul: { ayah: 40, word: 4 }, hafs: { ayah: 40, word: 4 }, entry: "nahshuruhum-named", lines: [667] },
] as const;
export const REVIEWED_QUNBUL_HAFS_SAJDA_HAMZAS = [
  { surah: 32, qunbul: { ayah: 9, word: 1 }, hafs: { ayah: 10, word: 1 } },
  { surah: 32, qunbul: { ayah: 9, word: 5 }, hafs: { ayah: 10, word: 5 } },
].map(site => ({ ...site, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793] }));
export const REVIEWED_QUNBUL_HAFS_SABA_YASIN_WEAK = [
  { surah: 34, qunbul: { ayah: 31, word: 6 }, hafs: { ayah: 31, word: 6 }, entry: "quran", lines: [502] },
  { surah: 36, qunbul: { ayah: 1, word: 1 }, hafs: { ayah: 2, word: 0 }, entry: "quran", lines: [502] },
  { surah: 36, qunbul: { ayah: 68, word: 10 }, hafs: { ayah: 69, word: 10 }, entry: "quran", lines: [502] },
] as const;
/** The equivalent words in Ya Sin have different whitespace segmentation. */
export const YASIN_SPLIT_QUESTION = {
  surah: 36, target: [{ ayah: 21, word: 0 }, { ayah: 21, word: 1 }], hafs: [{ ayah: 22, word: 0 }],
  phrase: "wa-ma liya la abudu", lines: [419],
  question: "Resolve the two-to-one span before attributing its sound and possessive-ya reading.",
} as const;

export const REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF = [
  { surah: 38, qunbul: { ayah: 52, word: 2 }, hafs: { ayah: 53, word: 2 }, entry: "yuaduna-sad-qaf", lines: [1002] },
  { surah: 40, qunbul: { ayah: 52, word: 2 }, hafs: { ayah: 52, word: 2 }, entry: "la-tanfau-hudan-rahmatan", lines: [960] },
  { surah: 40, qunbul: { ayah: 58, word: 12 }, hafs: { ayah: 58, word: 12 }, entry: "fattaliu-udkhulu-yatadhakkarun", lines: [1012, 1013, 1014] },
  { surah: 42, qunbul: { ayah: 23, word: 11 }, hafs: { ayah: 25, word: 11 }, entry: "kadhalika-yuha-yafalun", lines: [1018] },
  { surah: 43, qunbul: { ayah: 18, word: 4 }, hafs: { ayah: 19, word: 4 }, entry: "yanshau-inda-ashahidu", lines: [1021, 1022] },
  { surah: 43, qunbul: { ayah: 71, word: 8 }, hafs: { ayah: 71, word: 8 }, entry: "tashtahi-yurjaun-qilahu", lines: [1027, 1028] },
  { surah: 43, qunbul: { ayah: 85, word: 12 }, hafs: { ayah: 85, word: 12 }, entry: "tashtahi-yurjaun-qilahu", lines: [1027, 1028] },
] as const;
export const REVIEWED_QUNBUL_HAFS_SAFFAT_HAMZAS = ([[16,0], [16,5], [53,0], [53,5]] as const).map(([ayah, word]) => ({
  surah: 37, qunbul: { ayah, word }, hafs: { ayah, word }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793],
}));
export const REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF_WEAK = [
  ...([[38,1,1,1,1], [39,26,5,27,5], [39,27,0,28,0], [41,2,3,3,3], [41,25,6,26,6], [41,43,2,44,2], [42,5,3,7,3], [43,2,2,3,2], [43,30,4,31,4]] as const).map(([surah, qa, qw, ha, hw]) => ({ surah, qunbul: { ayah: qa, word: qw }, hafs: { ayah: ha, word: hw }, entry: "quran", lines: [502] })),
] as const;
export const REVIEWED_QUNBUL_HAFS_SAFFAT_SAD_HAMZA_WEAK = [
  { surah: 37, qunbul: { ayah: 52, word: 1 }, hafs: { ayah: 52, word: 1 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201] },
  { surah: 38, qunbul: { ayah: 7, word: 0 }, hafs: { ayah: 8, word: 0 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201] },
] as const;
export const SAFFAT_SPLIT_QUESTION = {
  surah: 37, target: [{ ayah: 17, word: 0 }, { ayah: 17, word: 1 }], hafs: [{ ayah: 17, word: 0 }],
  entry: "zinati-kawakibi-yasmaun", lines: [995, 996], question: "The conjunction and abau-na are split in both transmitter prints and joined in Hafs; verify the span and the sourced waw reading.",
} as const;
export const GHAFIR_SPLIT_QUESTION = {
  surah: 40, target: [{ ayah: 26, word: 12 }], hafs: [{ ayah: 26, word: 12 }, { ayah: 26, word: 13 }],
  entry: "wa-an-yazhar-ghafir", lines: [1010, 1011], question: "The transmitted wa-an differs from Hafs aw an and the editions segment the phrase differently.",
} as const;

export const REVIEWED_QUNBUL_HAFS_AHQAF_QAF = [
  { surah: 46, qunbul: { ayah: 15, word: 2 }, hafs: { ayah: 16, word: 2 }, entry: "yutaqabbalu-ahsanu-yutajawazu", lines: [1034] },
  { surah: 46, qunbul: { ayah: 15, word: 7 }, hafs: { ayah: 16, word: 7 }, entry: "yutaqabbalu-ahsanu-yutajawazu", lines: [1034] },
  { surah: 46, qunbul: { ayah: 24, word: 7 }, hafs: { ayah: 25, word: 7 }, entry: "la-tara-masakinahum", lines: [1036] },
  ...([0, 3, 4, 5] as const).map(word => ({ surah: 48, qunbul: { ayah: 9, word }, hafs: { ayah: 9, word }, entry: "liyuminu-wayuazziru", lines: [1041] })),
  { surah: 48, qunbul: { ayah: 10, word: 22 }, hafs: { ayah: 10, word: 22 }, entry: "liyuminu-wayuazziru", lines: [1041] },
  { surah: 49, qunbul: { ayah: 18, word: 9 }, hafs: { ayah: 18, word: 9 }, entry: "yamaluna-naqulu-idbari", lines: [1044] },
  { surah: 50, qunbul: { ayah: 32, word: 2 }, hafs: { ayah: 32, word: 2 }, entry: "yuaduna-sad-qaf", lines: [1002] },
] as const;
export const REVIEWED_QUNBUL_HAFS_QAF_WAQIA_HAMZAS = [
  { surah: 50, qunbul: { ayah: 3, word: 0 }, hafs: { ayah: 3, word: 0 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201] },
  { surah: 56, qunbul: { ayah: 50, word: 5 }, hafs: { ayah: 47, word: 7 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201] },
] as const;
export const REVIEWED_QUNBUL_HAFS_AHQAF_HASHR_WEAK = [
  { surah: 46, qunbul: { ayah: 14, word: 3 }, hafs: { ayah: 15, word: 3 }, entry: "sa-atu-husnan", lines: [1033] },
  { surah: 46, qunbul: { ayah: 19, word: 6 }, hafs: { ayah: 20, word: 6 }, entry: "aadhhabtum", lines: [186, 187, 188] },
  { surah: 47, qunbul: { ayah: 16, word: 10 }, hafs: { ayah: 15, word: 10 }, entry: "qatalu-asin", lines: [1038, 1039] },
  { surah: 53, qunbul: { ayah: 20, word: 0 }, hafs: { ayah: 20, word: 0 }, entry: "tumarunahu-manaata-diaza", lines: [1050, 1051] },
  { surah: 53, qunbul: { ayah: 46, word: 2 }, hafs: { ayah: 47, word: 2 }, entry: "yaraw-nashaata", lines: [952] },
  { surah: 56, qunbul: { ayah: 65, word: 2 }, hafs: { ayah: 62, word: 2 }, entry: "yaraw-nashaata", lines: [952] },
  ...([[46,28,7,29,7], [47,25,2,24,2], [50,1,1,1,1], [50,45,9,45,9], [54,17,2,17,2], [54,22,2,22,2], [54,32,2,32,2], [54,40,2,40,2], [55,1,2,2,1], [56,80,1,77,1], [59,21,3,21,3]] as const).map(([surah,qa,qw,ha,hw]) => ({ surah, qunbul: { ayah: qa, word: qw }, hafs: { ayah: ha, word: hw }, entry: "quran", lines: [502] })),
] as const;
export const REVIEWED_QUNBUL_HAFS_QAMAR_HAMZA_WEAK = [
  { surah: 54, qunbul: { ayah: 25, word: 0 }, hafs: { ayah: 25, word: 0 }, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201] },
] as const;
export const REVIEWED_QUNBUL_HAFS_QAMAR_JAA_ALA = {
  surah: 54, qunbul: { ayah: 41, word: 2 }, hafs: { ayah: 41, word: 2 }, entry: "jaa-ala", lines: [206, 207],
} as const;
export const REVIEWED_BAZZI_HAFS_TUNDHIRA = {
  surah: 46, bazzi: { ayah: 11, word: 11 }, hafs: { ayah: 12, word: 11 }, entry: "li-tundhira-ahqaf", lines: [992],
} as const;

export const REVIEWED_QUNBUL_HAFS_SAFF_ALAQ = [
  { surah: 69, qunbul: { ayah: 41, word: 6 }, hafs: { ayah: 41, word: 6 }, entry: "yuminuna-yadhdhakkarun-taruju", lines: [1080] },
  { surah: 69, qunbul: { ayah: 42, word: 5 }, hafs: { ayah: 42, word: 5 }, entry: "yuminuna-yadhdhakkarun-taruju", lines: [1080] },
  { surah: 72, qunbul: { ayah: 17, word: 7 }, hafs: { ayah: 17, word: 7 }, entry: "anna-masajida-naslukh-qala", lines: [1085, 1086] },
  { surah: 74, qunbul: { ayah: 33, word: 1 }, hafs: { ayah: 33, word: 1 }, entry: "rijza-idha-dabara", lines: [1090, 1091] },
  { surah: 75, qunbul: { ayah: 19, word: 2 }, hafs: { ayah: 20, word: 2 }, entry: "bariqa-yuhibbuna-tumna", lines: [1092] },
  { surah: 75, qunbul: { ayah: 20, word: 0 }, hafs: { ayah: 21, word: 0 }, entry: "bariqa-yuhibbuna-tumna", lines: [1092] },
  { surah: 75, qunbul: { ayah: 36, word: 5 }, hafs: { ayah: 37, word: 5 }, entry: "bariqa-yuhibbuna-tumna", lines: [1092] },
  { surah: 76, qunbul: { ayah: 30, word: 1 }, hafs: { ayah: 30, word: 1 }, entry: "aliyahum-khudrin-istabraqu", lines: [1096, 1097, 1098] },
  { surah: 81, qunbul: { ayah: 24, word: 4 }, hafs: { ayah: 24, word: 4 }, entry: "bizanin-addalaka-yawmu", lines: [1104], note: "Both Ibn Kathir JSON prints have an extra dad before the source's za; see PRINT_SLIPS." },
  { surah: 88, qunbul: { ayah: 11, word: 1 }, hafs: { ayah: 11, word: 1 }, entry: "tuthiruna-yusmau-laghiya", lines: [1108, 1109, 1110] },
] as const;
export const REVIEWED_QUNBUL_HAFS_NAZIAT_HAMZAS = [
  { surah: 79, qunbul: { ayah: 10, word: 1 }, hafs: { ayah: 10, word: 1 } },
  { surah: 79, qunbul: { ayah: 11, word: 0 }, hafs: { ayah: 11, word: 0 } },
].map(site => ({ ...site, entry: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], pairedLines: [789, 790, 791, 792, 793] }));
export const REVIEWED_QUNBUL_HAFS_SAFF_ALAQ_WEAK = [
  { surah: 61, qunbul: { ayah: 14, word: 4 }, hafs: { ayah: 14, word: 4 }, entry: "ansaran-lillah-tunjikum", lines: [1071] },
  { surah: 61, qunbul: { ayah: 14, word: 5 }, hafs: { ayah: 14, word: 5 }, entry: "ansaran-lillah-tunjikum", lines: [1071] },
  { surah: 72, qunbul: { ayah: 20, word: 0 }, hafs: { ayah: 20, word: 0 }, entry: "anna-masajida-naslukh-qala", lines: [1085, 1086] },
  { surah: 74, qunbul: { ayah: 33, word: 2 }, hafs: { ayah: 33, word: 2 }, entry: "rijza-idha-dabara", lines: [1090, 1091] },
  ...([[72,1,11,1,11], [73,3,4,4,4], [73,20,29,20,29], [75,16,9,17,3], [75,17,3,18,3], [76,23,4,23,4], [84,21,3,21,3], [85,21,2,21,2]] as const).map(([surah,qa,qw,ha,hw]) => ({ surah, qunbul: { ayah: qa, word: qw }, hafs: { ayah: ha, word: hw }, entry: "quran", lines: [502] })),
] as const;
export const REVIEWED_QUNBUL_HAFS_MULK_ALAQ_WEAK = [
  { surah: 67, qunbul: { ayah: 17, word: 0 }, hafs: { ayah: 16, word: 0 }, entry: "aamantum-araf-and-nushur-aamintum", lines: [189, 190, 191] },
  { surah: 96, qunbul: { ayah: 7, word: 1 }, hafs: { ayah: 7, word: 1 }, entry: "raahu-istaghna", lines: [1115] },
] as const;

export const REVIEWED_QUNBUL_HAFS_ARAF_HAMZA = {
  surah: 7, qunbul: { ayah: 122, word: 2 }, hafs: { ayah: 123, word: 2 },
  entry: "aamantum-araf-and-nushur-aamintum", lines: [189, 190, 191],
} as const;

/** One-to-two segmentation is not subtracted as a one-word explanation. */
export const ARAF_SPLIT_QUESTION = {
  surah: 7, target: [{ ayah: 97, word: 0 }, { ayah: 97, word: 1 }],
  hafs: [{ ayah: 98, word: 0 }], entry: "aw-amina-ahlulqura", lines: [692],
  question: "Both transmitter prints split the conjunction and amina; Hafs prints one word. Resolve the span and each edition's connected reading.",
} as const;

/** The three weak matches are the written final hamza of Zakariyya. */
export const REVIEWED_QUNBUL_HAFS_ZAKARIYYA = [
  [37, 8], [37, 12], [38, 2],
].map(([ayah, word]) => ({ surah: 3, qunbul: { ayah: ayah!, word: word! },
  hafs: { ayah: ayah!, word: word! }, entry: "wakafalaha-zakariya", lines: [552, 553] }));


/** The source names Ibn Kathir and Hafs among those who retain the ya of
 * Ibrahim. These weak pairs use a full ya in Qunbul and the KFGQPC small
 * high ya spelling in Hafs; a match does not certify unrelated diacritics. */
export const REVIEWED_QUNBUL_HAFS_IBRAHIM = [
  [123, 2], [124, 9], [124, 13], [125, 2], [126, 2], [129, 4],
  [131, 2], [132, 19], [134, 9], [135, 9], [139, 3],
  [257, 5], [257, 14], [257, 24], [259, 2],
].map(([ayah, word]) => ({ surah: 2, qunbul: { ayah: ayah!, word: word! },
  hafs: { ayah: ayah! + 1, word: word! }, entry: "ibrahim", lines: [480, 481, 482, 483, 484] }));

/** Three additional weak pairs: plural-mim sila, Quran naql and the
 * short initial vowel in ataytum. */
export const REVIEWED_QUNBUL_HAFS_BAQARA_WEAK = [
  { surah: 2, qunbul: { ayah: 71, word: 3 }, hafs: { ayah: 72, word: 3 }, entry: "mim-jam-moving", lines: [111], note: "The written hamza seat also differs; see wt-s1 encoding notes on the small-alif hamza seat at Hafs 2:72." },
  { surah: 2, qunbul: { ayah: 184, word: 5 }, hafs: { ayah: 185, word: 5 }, entry: "quran", lines: [502] },
  { surah: 2, qunbul: { ayah: 231, word: 54 }, hafs: { ayah: 233, word: 54 }, entry: "ataytum-no-alif", lines: [512] },
] as const;

/** Remove only cited pairs; reject a missing or stale ledger reference. */
function remainingSharedHafs(rows: readonly ResidualReference[]): ResidualReference[] {
  const reviewed = new Set<number>();
  for (const site of [...REVIEWED_QUNBUL_HAFS, ...REVIEWED_QUNBUL_HAFS_AL_IMRAN, ...REVIEWED_QUNBUL_HAFS_NISA, ...REVIEWED_QUNBUL_HAFS_ANAM, ...REVIEWED_QUNBUL_HAFS_ARAF, ...REVIEWED_QUNBUL_HAFS_ANFAL, ...REVIEWED_QUNBUL_HAFS_TAWBA, ...REVIEWED_QUNBUL_HAFS_YUNUS_HUD, ...REVIEWED_QUNBUL_HAFS_YUSUF, ...REVIEWED_QUNBUL_HAFS_RAD, ...REVIEWED_QUNBUL_HAFS_RAD_HAMZAS, ...REVIEWED_QUNBUL_HAFS_HIJR_NAHL, ...REVIEWED_QUNBUL_HAFS_ISRA, ...REVIEWED_QUNBUL_HAFS_ISRA_HAMZAS, ...REVIEWED_QUNBUL_HAFS_KAHF_TAHA, ...REVIEWED_QUNBUL_HAFS_MARYAM_HAMZA, ...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA, ...REVIEWED_QUNBUL_HAFS_MUMINUN_HAMZAS, ...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_JOIN, ...REVIEWED_QUNBUL_HAFS_NAML_RUM, ...REVIEWED_QUNBUL_HAFS_NAML_HAMZA, ...REVIEWED_QUNBUL_HAFS_LUQMAN_SABA, ...REVIEWED_QUNBUL_HAFS_SAJDA_HAMZAS, ...REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF, ...REVIEWED_QUNBUL_HAFS_SAFFAT_HAMZAS, ...REVIEWED_QUNBUL_HAFS_AHQAF_QAF, ...REVIEWED_QUNBUL_HAFS_QAF_WAQIA_HAMZAS, ...REVIEWED_QUNBUL_HAFS_SAFF_ALAQ, ...REVIEWED_QUNBUL_HAFS_NAZIAT_HAMZAS]) {
    for (const [side, ref] of [["target", site.qunbul], ["source", site.hafs]] as const) {
      const found = rows.flatMap((row, i) => row.surah === site.surah && row.strength === `${side}-only` &&
        row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
      if (found.length !== 1 || reviewed.has(found[0]!)) throw new Error(`Missing or duplicate ${side} at ${site.surah}:${ref.ayah}:${ref.word}`);
      reviewed.add(found[0]!);
    }
  }
  for (const site of [...REVIEWED_QUNBUL_HAFS_IBRAHIM, ...REVIEWED_QUNBUL_HAFS_BAQARA_WEAK, ...REVIEWED_QUNBUL_HAFS_ZAKARIYYA, ...REVIEWED_QUNBUL_HAFS_NISA_WEAK, ...REVIEWED_QUNBUL_HAFS_MAIDA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANAM_WEAK, ...REVIEWED_QUNBUL_HAFS_ARAF_WEAK, ...REVIEWED_QUNBUL_HAFS_TAWBA_WEAK, ...REVIEWED_QUNBUL_HAFS_YUNUS_WEAK, ...REVIEWED_QUNBUL_HAFS_YUSUF_WEAK, ...REVIEWED_QUNBUL_HAFS_RAD_WEAK, ...REVIEWED_QUNBUL_HAFS_HIJR_NAHL_WEAK, ...REVIEWED_QUNBUL_HAFS_ISRA_WEAK, ...REVIEWED_QUNBUL_HAFS_KAHF_TAHA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANBIYA_SHUARA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANBIYA_JOIN_WEAK, ...REVIEWED_QUNBUL_HAFS_NAML_RUM_WEAK, ...REVIEWED_QUNBUL_HAFS_NAML_ILAH, ...REVIEWED_QUNBUL_HAFS_SABA_YASIN_WEAK, ...REVIEWED_QUNBUL_HAFS_SAFFAT_ZUKHRUF_WEAK, ...REVIEWED_QUNBUL_HAFS_SAFFAT_SAD_HAMZA_WEAK, ...REVIEWED_QUNBUL_HAFS_AHQAF_HASHR_WEAK, ...REVIEWED_QUNBUL_HAFS_QAMAR_HAMZA_WEAK, ...REVIEWED_QUNBUL_HAFS_SAFF_ALAQ_WEAK]) {
    const found = rows.flatMap((row, i) => row.surah === site.surah && row.strength === "weak-skeleton" &&
      row.target?.ayah === site.qunbul.ayah && row.target.word === site.qunbul.word &&
      row.source?.ayah === site.hafs.ayah && row.source.word === site.hafs.word ? [i] : []);
    if (found.length !== 1 || reviewed.has(found[0]!)) throw new Error(`Missing or duplicate reviewed weak pair at ${site.qunbul.ayah}:${site.qunbul.word}`);
    reviewed.add(found[0]!);
  }
  const extra = REVIEWED_QUNBUL_HAFS_TAWBA_MIN;
  const min = rows.flatMap((row, i) => row.surah === extra.surah && row.strength === "target-only" &&
    row.target?.ayah === extra.qunbul.ayah && row.target.word === extra.qunbul.word ? [i] : []);
  if (min.length !== 1 || reviewed.has(min[0]!)) throw new Error("Missing or duplicate Tawba extra min");
  reviewed.add(min[0]!);
  return rows.filter((_, i) => !reviewed.has(i));
}

export function remainingQunbulHafs(rows: readonly ResidualReference[]): ResidualReference[] {
  const remaining = remainingSharedHafs(rows);
  const s = REVIEWED_QUNBUL_HAFS_ARAF_HAMZA;
  const found = remaining.flatMap((row, i) => row.surah === s.surah && row.strength === "weak-skeleton" &&
    row.target?.ayah === s.qunbul.ayah && row.target.word === s.qunbul.word &&
    row.source?.ayah === s.hafs.ayah && row.source.word === s.hafs.word ? [i] : []);
  if (found.length !== 1) throw new Error("Missing or duplicate Qunbul–Hafs Araf hamza");
  const reviewed = new Set(found);
  for (const special of [REVIEWED_QUNBUL_HAFS_JAA_ALA, REVIEWED_QUNBUL_HAFS_QAMAR_JAA_ALA]) {
  for (const [side, ref] of [["target", special.qunbul], ["source", special.hafs]] as const) {
    const matches = remaining.flatMap((row, i) => row.surah === special.surah && row.strength === `${side}-only` &&
      row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
    if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error("Missing or duplicate jaa ala word");
    reviewed.add(matches[0]!);
  }
  }
  for (const site of REVIEWED_QUNBUL_HAFS_MULK_ALAQ_WEAK) {
    const matches = remaining.flatMap((row, i) => row.surah === site.surah && row.strength === "weak-skeleton" &&
      row.target?.ayah === site.qunbul.ayah && row.target.word === site.qunbul.word &&
      row.source?.ayah === site.hafs.ayah && row.source.word === site.hafs.word ? [i] : []);
    if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error("Missing or duplicate Qunbul Mulk or Alaq weak pair");
    reviewed.add(matches[0]!);
  }
  const rum = REVIEWED_QUNBUL_HAFS_RUM_NUDHIQ;
  for (const [side, ref] of [["target", rum.qunbul], ["source", rum.hafs]] as const) {
    const matches = remaining.flatMap((row, i) => row.surah === rum.surah && row.strength === `${side}-only` &&
      row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
    if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error("Missing or duplicate Qunbul rum nudhiq");
    reviewed.add(matches[0]!);
  }
  return remaining.filter((_, i) => !reviewed.has(i));
}

/** Bazzi and Qunbul have the same coordinates and source readings at the
 * reviewed Hafs pairs above. One additional Bazzi weak pair is the first
 * hamza of haulai in al-Baqara, connected before in (lines 202–208). */
export const REVIEWED_BAZZI_HAFS_HAULAI = {
  surah: 2, bazzi: { ayah: 30, word: 11 }, hafs: { ayah: 31, word: 11 },
  entry: "same-kasr", lines: [202, 203, 204, 205, 206, 207, 208],
} as const;

/** First words of independently source-identified two-hamza joins. The
 * source reading is connected and needs the following word. */
export const REVIEWED_BAZZI_HAFS_HAMZAS = [
  { surah: 4, bazzi: { ayah: 5, word: 2 }, hafs: { ayah: 5, word: 2 }, entry: "same-fath", strength: "weak-skeleton" },
  { surah: 4, bazzi: { ayah: 22, word: 6 }, hafs: { ayah: 22, word: 6 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 4, bazzi: { ayah: 24, word: 2 }, hafs: { ayah: 24, word: 2 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 4, bazzi: { ayah: 43, word: 26 }, hafs: { ayah: 43, word: 26 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 5, bazzi: { ayah: 7, word: 28 }, hafs: { ayah: 6, word: 28 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 6, bazzi: { ayah: 62, word: 9 }, hafs: { ayah: 61, word: 9 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 7, bazzi: { ayah: 32, word: 4 }, hafs: { ayah: 34, word: 4 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 7, bazzi: { ayah: 46, word: 3 }, hafs: { ayah: 47, word: 3 }, entry: "same-fath", strength: "weak-skeleton" },
  { surah: 10, bazzi: { ayah: 49, word: 15 }, hafs: { ayah: 49, word: 15 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 40, word: 2 }, hafs: { ayah: 40, word: 2 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 57, word: 1 }, hafs: { ayah: 58, word: 1 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 65, word: 1 }, hafs: { ayah: 66, word: 1 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 70, word: 6 }, hafs: { ayah: 71, word: 6 }, entry: "same-kasr", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 75, word: 6 }, hafs: { ayah: 76, word: 6 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 81, word: 1 }, hafs: { ayah: 82, word: 1 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 94, word: 1 }, hafs: { ayah: 94, word: 1 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 11, bazzi: { ayah: 101, word: 17 }, hafs: { ayah: 101, word: 17 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 15, bazzi: { ayah: 61, word: 1 }, hafs: { ayah: 61, word: 1 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 15, bazzi: { ayah: 67, word: 0 }, hafs: { ayah: 67, word: 0 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 16, bazzi: { ayah: 61, word: 16 }, hafs: { ayah: 61, word: 16 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 17, bazzi: { ayah: 102, word: 5 }, hafs: { ayah: 102, word: 5 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 22, bazzi: { ayah: 63, word: 15 }, hafs: { ayah: 65, word: 15 }, entry: "same-fath", strength: "weak-skeleton" },
  { surah: 23, bazzi: { ayah: 27, word: 8 }, hafs: { ayah: 27, word: 8 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 23, bazzi: { ayah: 100, word: 2 }, hafs: { ayah: 99, word: 2 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 24, bazzi: { ayah: 33, word: 31 }, hafs: { ayah: 33, word: 31 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 25, bazzi: { ayah: 57, word: 8 }, hafs: { ayah: 57, word: 8 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 26, bazzi: { ayah: 187, word: 4 }, hafs: { ayah: 187, word: 4 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 32, bazzi: { ayah: 4, word: 3 }, hafs: { ayah: 5, word: 3 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 33, bazzi: { ayah: 24, word: 7 }, hafs: { ayah: 24, word: 7 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 33, bazzi: { ayah: 32, word: 5 }, hafs: { ayah: 32, word: 5 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 33, bazzi: { ayah: 55, word: 10 }, hafs: { ayah: 55, word: 10 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 34, bazzi: { ayah: 9, word: 21 }, hafs: { ayah: 9, word: 21 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 34, bazzi: { ayah: 40, word: 6 }, hafs: { ayah: 40, word: 6 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 35, bazzi: { ayah: 45, word: 18 }, hafs: { ayah: 45, word: 18 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 38, bazzi: { ayah: 14, word: 2 }, hafs: { ayah: 15, word: 2 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 40, bazzi: { ayah: 77, word: 24 }, hafs: { ayah: 78, word: 24 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 43, bazzi: { ayah: 84, word: 3 }, hafs: { ayah: 84, word: 3 }, entry: "same-kasr", strength: "weak-skeleton" },
  { surah: 46, bazzi: { ayah: 31, word: 13 }, hafs: { ayah: 32, word: 13 }, entry: "same-damm", strength: "gap-pair" },
  { surah: 47, bazzi: { ayah: 19, word: 8 }, hafs: { ayah: 18, word: 8 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 54, bazzi: { ayah: 41, word: 1 }, hafs: { ayah: 41, word: 1 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 57, bazzi: { ayah: 13, word: 41 }, hafs: { ayah: 14, word: 14 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 63, bazzi: { ayah: 11, word: 5 }, hafs: { ayah: 11, word: 5 }, entry: "same-fath", strength: "gap-pair" },
  { surah: 80, bazzi: { ayah: 22, word: 2 }, hafs: { ayah: 22, word: 2 }, entry: "same-fath", strength: "gap-pair" },
].map(site => ({ ...site, lines: [202, 203, 204, 205, 206, 207, 208] }));

export function remainingBazziHafs(rows: readonly ResidualReference[]): ResidualReference[] {
  const remaining = remainingSharedHafs(rows);
  const s = REVIEWED_BAZZI_HAFS_HAULAI;
  const found = remaining.flatMap((row, i) => row.surah === s.surah && row.strength === "weak-skeleton" &&
    row.target?.ayah === s.bazzi.ayah && row.target.word === s.bazzi.word &&
    row.source?.ayah === s.hafs.ayah && row.source.word === s.hafs.word ? [i] : []);
  if (found.length !== 1) throw new Error("Missing or duplicate Bazzi–Hafs haulai weak pair");
  const reviewed = new Set(found);
  for (const site of REVIEWED_BAZZI_HAFS_HAMZAS) {
    const sides = site.strength === "gap-pair" ? ["target", "source"] as const : ["paired"] as const;
    for (const side of sides) {
      const matches = remaining.flatMap((row, i) => row.surah === site.surah &&
        (side === "paired"
          ? row.strength === "weak-skeleton" && row.target?.ayah === site.bazzi.ayah && row.target.word === site.bazzi.word && row.source?.ayah === site.hafs.ayah && row.source.word === site.hafs.word
          : row.strength === `${side}-only` && row[side]?.ayah === (side === "target" ? site.bazzi.ayah : site.hafs.ayah) && row[side]?.word === (side === "target" ? site.bazzi.word : site.hafs.word)) ? [i] : []);
      if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error(`Missing or duplicate ${side} at ${site.surah}:${site.bazzi.ayah}:${site.bazzi.word}`);
      reviewed.add(matches[0]!);
    }
  }
  const tundhira = REVIEWED_BAZZI_HAFS_TUNDHIRA;
  for (const [side, ref] of [["target", tundhira.bazzi], ["source", tundhira.hafs]] as const) {
    const matches = remaining.flatMap((row, i) => row.surah === tundhira.surah && row.strength === `${side}-only` &&
      row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
    if (matches.length !== 1 || reviewed.has(matches[0]!)) throw new Error("Missing or duplicate Bazzi tundhira");
    reviewed.add(matches[0]!);
  }
  const special = REVIEWED_BAZZI_HAFS_BISUI_ILLA;
  const matched = remaining.flatMap((row, i) => row.surah === special.surah && row.strength === "weak-skeleton" &&
    row.target?.ayah === special.bazzi.ayah && row.target.word === special.bazzi.word &&
    row.source?.ayah === special.hafs.ayah && row.source.word === special.hafs.word ? [i] : []);
  if (matched.length !== 1 || reviewed.has(matched[0]!)) throw new Error("Missing or duplicate bi-s-sui illa");
  reviewed.add(matched[0]!);
  return remaining.filter((_, i) => !reviewed.has(i));
}
