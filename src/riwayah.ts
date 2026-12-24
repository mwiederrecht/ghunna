/**
 * Riwāyah/ṭarīq parameter sets. Ḥafṣ ʿan ʿĀṣim via al-Shāṭibiyyah is the
 * shipped default (ASSUMPTIONS A-001). The seven others need a KFGQPC text that
 * the caller supplies: docs/riwayat/README.md.
 */

export interface SaktSite {
  surah: number;
  ayah: number;
  /** sakt occurs after this word index (0-based) of the verse. */
  afterWord: number;
}

/** The four transmitted sakt sites of Ḥafṣ/Shāṭibiyyah (ASSUMPTIONS A-006). */
export const HAFS_SAKT_SITES: readonly SaktSite[] = [
  { surah: 18, ayah: 1, afterWord: 14 }, // عِوَجَا ۜ (verse-final; blocks nothing in-verse)
  { surah: 36, ayah: 52, afterWord: 5 }, // مَرْقَدِنَا ۜ هَٰذَا
  { surah: 75, ayah: 27, afterWord: 1 }, // مَنْ ۜ رَاقٍ
  { surah: 83, ayah: 14, afterWord: 1 }, // بَلْ ۜ رَانَ
];

export interface RiwayahParams {
  id: string;
  name: { arabic: string; english: string };
  /** madd lengths in counts (ḥarakāt) */
  maddMunfasil: number;
  /** Allowed durations, in preferred order, when the road offers a choice. */
  maddMunfasilOptions?: readonly number[];
  maddMuttasil: number;
  /** A final hamzah may offer a longer muttaṣil reading at a full stop. */
  maddMuttasilStop?: 4 | 6;
  maddMuttasilStopOptions?: readonly (4 | 6)[];
  maddLazim: number;
  saktSites: readonly SaktSite[];
  /** Vowel used by an ordinary sākin before a connecting hamzah: always
   * kasrah, the vowel of the start, or kasrah but in qul and aw (495–497). */
  waslSakinVowel?: "kasra" | "follow-start" | "qul-aw-damma";
  /** Qālūn's optional connection of plural mīm before a vowelled letter. */
  mimJam?: "sukun" | "sila";
  /** Qālūn's anā before a following hamzah with kasrah. */
  anaKasra?: "ithbat" | "hadhf";
  /** Two Qālūn readings of bi-s-sūʾi illā. */
  suiIlla?: "ibdal-idgham" | "tashil";
  /** Hā antum, Ghayth on Āl ʿImrān 66 and 119: never longer than munfaṣil. */
  haAntum?: 2 | 4;
  /** Al-Wāfī on 1017, in connection before inna. */
  rabbiFussilat?: "fath" | "sukun";
  /** The two added yāʾs of al-dāʿi idhā daʿāni share a reading (436). */
  daaiDaani?: "hadhf" | "ithbat";
  /** Qālūn at al-talāq and al-tanād in Ghāfir (435). */
  talaqTanad?: "hadhf" | "ithbat";
  /** Qālūn's shortened vowel or sukūn in niʿimmā (536), taʿaddū (612),
   * yahiddī (748) and yakhiṣṣimūn (988). */
  nimma?: "ikhtilas" | "sukun";
  taaddu?: "ikhtilas" | "sukun";
  yahiddi?: "ikhtilas" | "sukun";
  yakhissimun?: "ikhtilas" | "sukun";
  /** Qālūn's two hāʾ readings in yaʾtihi muʾminan. */
  yatihiHa?: "qasr" | "sila";
  /** Qālūn's two stop readings of ātāniya in al-Naml. */
  ataniStop?: "ithbat" | "hadhf";
  /** Qālūn's two readings of li-ahaba in Maryam. */
  liAhaba?: "hamza" | "ya";
  /** Qālūn's separating alif in a-ushhidū (43:18). */
  ashhaduFasl?: "fasl" | "no-fasl";
  /** Input encoding. Omitted means Tanzil, preserving existing parameter sets. */
  inputProfile?: "tanzil" | "kfgqpc";
  /** Warsh līn-mahmūz choice in ḥarakāt. */
  maddLinMahmuz?: 4 | 6;
  /** Līn before a non-hamzah stop: qaṣr means no added extension. */
  maddLinStop?: "qasr" | 4 | 6;
  /** Warsh badal choice in ḥarakāt. */
  maddBadal?: 2 | 4 | 6;
  /** Dhawāt al-yāʾ reading. */
  dhawatAlYa?: "fath" | "taqlil";
  /** Optional fatḥ or taqlīl in al-tawrāh. */
  tawrah?: "fath" | "taqlil";
  /** Qālūn's hāʾ and yāʾ opening Maryam (741); the sources disagree. */
  haYaMaryam?: "fath" | "taqlil";
  /** Apply al-Qāḍī's pairing practice (default true). False exposes the
   * individual readings without asserting that every pairing is transmitted. */
  stricterTahrirat?: boolean;
  /** Treatment of the final nūn in nūn wa-l-qalam. */
  noonQalam?: "idgham" | "izhar";
  /** Treatment of the final nūn in yā-sīn before wa-l-qurʾān. */
  noonYasin?: "idgham" | "izhar";
  /** Qālūn's two transmitted readings at yalhath dhālika. */
  yalhath?: "izhar" | "idgham";
  /** Qālūn's two transmitted readings at irkab maʿanā. */
  irkab?: "izhar" | "idgham";
  /** The great merger: full sukūn, with ishmām, or rawm instead of merging
   * (Shāṭibiyyah 155). Rawm and ishmām apply where the vowel allows them. */
  greatMergerVowel?: "sukun" | "ishmam" | "rawm";
  /** The lām of the Name after an inclined vowel, narā llāha (335–336). */
  jalalahAfterImala?: "tafkhim" | "tarqiq";
  /** The words of the great merger with two ways (127–148). */
  greatMergerNamed?: "idgham" | "izhar";
  /** The final dāl of the opening ṣād before dhikr in Maryam (282). */
  saadDhikr?: "izhar" | "idgham";
  /** Two transmitted ways of merging qāf into kāf in nakhluqkum. */
  nakhluqkum?: "complete" | "partial";
  /** Treatment of the second open hamzah in one word. */
  doubleHamzaFath?: "ibdal" | "tashil";
  /** Matching vowels across words. Defaults to ibdāl (206–207). */
  doubleHamzaWords?: "ibdal" | "tashil";
  /** Length before a changed cross-word hamzah, where both are transmitted. */
  maddBeforeChangedHamza?: 2 | 4;
  /** Special third reading in hāʾulāʾi in at 2:30 (Madani count). */
  haulaiIn?: "ibdal" | "tashil" | "ibdal-ya";
  /** Special readings of al-bighāʾi in aradna (24:33). */
  bighaiIn?: "tashil" | "ibdal-ya" | "ibdal-2" | "ibdal-6";
  /** Length when an originally sākin consonant after the changed hamzah
   * acquires a temporary vowel in the specified cross-word contexts. */
  sameHamzaMovingSakin?: 2 | 6;
  /** Ḍammah then kasrah across two words. */
  differentHamzaDammKasr?: "tashil" | "ibdal";
  /** Treatment of the second hamzah in jāʾa āli. */
  jaaAlHamza?: "tashil" | "ibdal-2" | "ibdal-6";
  /** Length before the softened hamzah of al-lāʾī in continuation. */
  allaiWasl?: 2 | 6 | "ibdal-6" | "tashil-4" | "tashil-2";
  /** Stop on al-lāʾī: replacement, or softening with rawm. */
  allaiStop?: "ibdal-6" | "rawm-tashil-2" | "rawm-tashil-4" | "rawm-tashil-6";
  /** Al-Bazzī's sākin yāʾ of al-lāʾī before yaʾisna (131). */
  allaiYaisna?: "izhar" | "idgham";
  /** Al-Bazzī's hamzah of la-aʿnatakum (509). */
  laanatakum?: "tashil" | "tahqiq";
  /** Ibn Kathīr's lām without alif, or al-Bazzī's second way with it, in
   * wa-la-adrākum and la-uqsimu (744). */
  laQasam?: "hadhf" | "ithbat";
  /** Al-Bazzī's yaʾyasu and its forms: an alif, or the hamzah (782). */
  yayas?: "ibdal" | "tahqiq";
  /** Qunbul's hamzah in al-sūq and sūqihi (938). */
  suqHamza?: "hamz" | "hamz-waw";
  /** Qunbul's raʾāhu in al-ʿAlaq (1115). */
  raahuAlaq?: "qasr" | "madd";
  /** Al-Bazzī's possessive yāʾ in wa-liya dīn (415). */
  waliyaDin?: "sukun" | "fath";
  /** Al-Bazzī's stop on fīma, mimma, ʿamma, lima and bima (386). */
  interrogativeMaStop?: "ha" | "no-ha";
  /** Ibn Kathīr's stop on yunādi in Qāf (1045). */
  yunadiStop?: "ithbat" | "hadhf";
  /** Qunbul's stop on bi-l-wādi in al-Fajr (427). */
  wadiStop?: "ithbat" | "hadhf";
  /** The sākin yāʾ before the doubled nūn of the two duals (177, 593). */
  doubledNunLin?: 2 | 4 | 6;
  /** The second hamzah in interrogative araʾayta and its inflections. */
  araayta?: "ibdal" | "tashil";
  /** Stop on singular araʾayta: general tashīl or the al-Dānī ibdāl transmission. */
  araaytaStop?: "tashil" | "ibdal-dani";
  /** Treatment of the hamzah in ha-antum. */
  haantum?: "ibdal" | "tashil";
  /** Interrogative hamzah followed by the connecting hamzah of an article. */
  interrogativeWasl?: "ibdal" | "tashil";
  /** Ibdāl length in interrogative āl-āna; four follows the obligatory-badal analysis. */
  alanIbdalLength?: 2 | 4 | 6;
  /** The second alif of interrogative āl-āna: exception or ordinary badal. */
  alanBadal?: "qasr-only" | "three-lengths";
  /** The first madd of ʿādan al-ūlā: two transmitted badal policies. */
  ulaBadal?: "qasr-only" | "three-lengths";
  /** Qālūn's three fresh-start readings at ʿādan al-ūlā. */
  ulaStart?: "original" | "wasl-naql" | "lam-naql";
  /** Starting an article whose lām has received naql. */
  startOnNaqlArticle?: "hamzat-wasl" | "lam";
  /** Special treatment of the wāw of sawʾāt. */
  sawatLin?: "qasr" | "tawassut";
  /** Length of the currently supported stop-induced madd cases. */
  maddArid?: 2 | 4 | 6;
  /** Length of ʿayn in the opening letters of Maryam and al-Shūrā. */
  fawatihAyn?: 4 | 6;
  /** Length of opening mīm when its final consonant receives naql before aḥasiba. */
  openingMimNaql?: 2 | 6;
  /** Optional fatḥ/taqlīl at al-jār and jabbārīn. */
  jarJabbar?: "fath" | "taqlil";
  /** The transmitted exception arākahum in al-Anfāl. */
  arakahum?: "fath" | "taqlil";
  /** Boundary between consecutive sūrahs; before Barāʾah basmalah is unavailable. */
  surahBoundary?: "basmalah" | "sakt" | "wasl";
  /** The distinct an-Anfāl → Barāʾah boundary has no basmalah. */
  beforeBaraa?: "waqf" | "sakt" | "wasl";
  /** Lām separated by alif from ṣād or ṭāʾ. */
  lamAlifSeparated?: "taghliz" | "tarqiq";
  /** Originally open lām after ṣād, ṭāʾ or ẓāʾ when made sākin at a stop. */
  lamStop?: "taghliz" | "tarqiq";
  /** Two transmitted readings of the possessive yāʾ in maḥyāya. */
  mahyaya?: "sukun" | "fath";
  /** Joining the hāʾ of māliyah to halaka. */
  maliyahHa?: "idgham" | "sakt";
  /** Joining kitābiyah to innī; coupled to the māliyah hāʾ choice. */
  kitabiyahHa?: "sukun" | "naql";
  /** Six optional tanwīn-fatḥ rāʾ words such as dhikran. */
  raTanwinFath?: "tafkhim" | "tarqiq";
  /** The two transmissions in ḥayrān. */
  raHayran?: "tafkhim" | "tarqiq";
  /** The two stop readings on Miṣr. */
  raMisrStop?: "tafkhim" | "tarqiq";
  /** The two stop weights in al-qiṭr. */
  raQitrStop?: "tafkhim" | "tarqiq";
  /** Stop weight of a rāʾ whose following yāʾ is dropped, as in nudhur, yasr and fa-sri. */
  raZaidahStop?: "tafkhim" | "tarqiq";
  /** The two weights of the sākin rāʾ in firq. */
  raFirq?: "tafkhim" | "tarqiq";
  /** The two transmissions in taʾmannā, Yūsuf 12:11. */
  taamanna?: "ishmam" | "ikhtilas";
  /** Stop method for the currently supported original-vowel endings. */
  stopVowel?: "sukun" | "rawm" | "ishmam";
  /** Ḥafṣ's two stop readings of salāsila (Shāṭibiyyah 1093–1095). */
  salsilaStop?: "qasr" | "madd";
  /** Stop realization of feminine words written with an open tāʾ. */
  feminineOpenTaStop?: "ta" | "ha";
  /** Al-Dūrī's hāʾ in yarḍahu (164). */
  yardahuHa?: "sukun" | "sila";
  /** Al-Dūrī in bāriʾkum, yaʾmurkum, yanṣurkum and yushʿirkum (454–455). */
  barikum?: "sukun" | "ikhtilas";
  /** The added yāʾ of akramani and ahānani in connection (428). */
  akramani?: "hadhf" | "ithbat";
  /** Al-Sūsī's added yāʾ in fa-bashshir ʿibādi (439). */
  bashshirIbad?: "hadhf" | "fath";
  /** Abū ʿAmr's separating alif before a second hamzah with ḍammah (200). */
  dammaHamzaFasl?: "no-fasl" | "fasl";
  /** Al-lāʾī with a sākin yāʾ for the hamzah, or with the hamzah softened (965). */
  allai?: "ibdal" | "tashil";
  /** That yāʾ before yaʾisna: kept apart or merged (131). */
  laiYaisna?: "izhar" | "idgham";
  /** Abū ʿAmr's yā bushrāya in Yūsuf (775–776). */
  bushraya?: "fath" | "imala" | "taqlil";
  /** Al-Dūrī's sākin rāʾ before lām (279–280). */
  raLam?: "idgham" | "izhar";
  /** Al-Sūsī's rāʾ whose inclined alif drops before a sākin (335). */
  raBeforeSakin?: "imala" | "fath";
  /** Stop on mā or on the lām in māli hādhā and its like (381). */
  maLiStop?: "ma" | "lam";
  /** Stop on the whole of waykaʾanna or on its kāf (384). */
  waykaannaStop?: "whole" | "kaf";
  /** Fa-ammā man ṭaghā for Abū ʿAmr (79:37), a verse head in one count only. */
  manTagha?: "fath" | "taqlil";
  /** The two stop readings of tatrā (337–338) and of kiltā. */
  tatraStop?: "fath" | "imala";
  kiltaStop?: "fath" | "taqlil";
  /** Two transmitted approaches to rawm/ishmām on pronominal hāʾ. */
  stopHaKinayah?: "restricted" | "allow-all";
  /** Shuʿbah's two readings of innahā / annahā in al-Anʿām 109 (658). */
  annaha?: "kasr" | "fath";
  /** Shuʿbah's bayʾasin or baʾīsin in al-Aʿrāf 165 (704, 705). */
  bais?: "bayas" | "bais";
  /** Shuʿbah's ladnī in al-Kahf 76: still dāl with rounded lips, or a
   * shortened ḍammah (847; al-Nashr II, 313–314). */
  ladunni?: "ishmam" | "ikhtilas";
  /** Shuʿbah's qāla ʾtūnī with a connecting hamzah, or ātūnī (856). */
  atuni?: "wasl" | "qat";
  /** Shuʿbah's al-munshiʾāt or al-munshaʾāt in al-Raḥmān 24 (1053, 1054). */
  munshaat?: "kasr" | "fath";
  /** Shuʿbah's unshuzū or inshizū, twice in al-Mujādilah 11 (1066). */
  unshuzu?: "damm" | "kasr";
}

export const HAFS_SHATIBIYYAH: RiwayahParams = {
  id: "hafs-shatibiyyah",
  name: { arabic: "حفص عن عاصم من طريق الشاطبية", english: "Ḥafṣ ʿan ʿĀṣim (al-Shāṭibiyyah)" },
  maddMunfasil: 4,
  maddMuttasil: 4,
  maddLazim: 6,
  saktSites: HAFS_SAKT_SITES,
};

/** Rules, options and limits: docs/riwayat/warsh.md.
 * Status, the same for all seven recitations: docs/riwayat/README.md. */
export const WARSH_AZRAQ: RiwayahParams = {
  id: "warsh-azraq-shatibiyyah",
  name: { arabic: "ورش عن نافع من طريق الأزرق من الشاطبية", english: "Warsh ʿan Nāfiʿ, al-Azraq (al-Shāṭibiyyah)" },
  maddMunfasil: 6, maddMuttasil: 6, maddLazim: 6, saktSites: [], inputProfile: "kfgqpc", maddLinMahmuz: 4, maddBadal: 4, dhawatAlYa: "taqlil", noonQalam: "idgham", doubleHamzaFath: "ibdal", sawatLin: "qasr", maddArid: 6, fawatihAyn: 6, jarJabbar: "taqlil", surahBoundary: "sakt",
};

/** Rules, options and limits: docs/riwayat/qalun.md; status: docs/riwayat/README.md. */
export const QALUN: RiwayahParams = {
  id: "qalun-abu-nashit-shatibiyyah",
  name: { arabic: "قالون عن نافع من طريق أبي نشيط من الشاطبية", english: "Qālūn ʿan Nāfiʿ, Abū Nashīṭ (al-Shāṭibiyyah)" },
  // Shāṭibiyyah 111, 168–170: mīm and munfaṣil have alternatives.
  maddMunfasil: 2, maddMunfasilOptions: [2, 4], maddMuttasil: 4, maddMuttasilStopOptions: [6, 4], maddLazim: 6,
  // 176 and 180–181: long and middle are the two known ways at a stop.
  maddArid: 6, maddLinStop: 6,
  saktSites: [], inputProfile: "kfgqpc", waslSakinVowel: "follow-start", mimJam: "sukun", anaKasra: "ithbat", tawrah: "fath", surahBoundary: "basmalah", yalhath: "izhar", irkab: "izhar", feminineOpenTaStop: "ta",
};


/** Rules, options and limits: docs/riwayat/shubah.md; status: docs/riwayat/README.md. */
export const SHUBAH: RiwayahParams = {
  id: "shubah-shatibiyyah",
  name: { arabic: "شعبة عن عاصم من طريق الشاطبية", english: "Shuʿbah ʿan ʿĀṣim (al-Shāṭibiyyah)" },
  maddMunfasil: 4, maddMuttasil: 4, maddMuttasilStopOptions: [6, 4], maddLazim: 6, saktSites: [], inputProfile: "kfgqpc",
  // 176 and 180–181, for all readers: long and middle first at a stop, then short.
  maddArid: 6, maddLinStop: 6,
  noonYasin: "idgham", noonQalam: "idgham", surahBoundary: "basmalah", feminineOpenTaStop: "ta",
};

/** Ibn Kathīr through al-Bazzī and Qunbul. What each option can be, and which
 * way comes first, is in src/riwayat/ibn-kathir/options.ts. Rules and limits:
 * docs/riwayat/ibn-kathir.md; status: docs/riwayat/README.md. */
const IBN_KATHIR: Omit<RiwayahParams, "id" | "name"> = {
  // Shāṭibiyyah 111, 158–159, 168–170, 176, 378, 495–498.
  maddMunfasil: 2, maddMuttasil: 4, maddMuttasilStopOptions: [4, 6], maddLazim: 6, maddArid: 6, saktSites: [], inputProfile: "kfgqpc",
  waslSakinVowel: "follow-start", mimJam: "sila", feminineOpenTaStop: "ha", surahBoundary: "basmalah", noonYasin: "izhar", noonQalam: "izhar", yalhath: "izhar",
};
export const BAZZI: RiwayahParams = { id: "bazzi-shatibiyyah", name: { arabic: "البزي عن ابن كثير من الشاطبية", english: "al-Bazzī ʿan Ibn Kathīr (al-Shāṭibiyyah)" }, ...IBN_KATHIR, irkab: "izhar" };
export const QUNBUL: RiwayahParams = { id: "qunbul-shatibiyyah", name: { arabic: "قنبل عن ابن كثير من الشاطبية", english: "Qunbul ʿan Ibn Kathīr (al-Shāṭibiyyah)" }, ...IBN_KATHIR, irkab: "idgham" };

/** Al-Dūrī joins at the pace of two or four counts (168–170). Rules, options and
 * limits: docs/riwayat/abu-amr.md; status: docs/riwayat/README.md. */
export const DURI_ABU_AMR: RiwayahParams = {
  id: "duri-abu-amr-shatibiyyah",
  name: { arabic: "الدوري عن أبي عمرو من طريق الشاطبية", english: "al-Dūrī ʿan Abī ʿAmr (al-Shāṭibiyyah)" },
  maddMunfasil: 2, maddMunfasilOptions: [2, 4], maddMuttasil: 4, maddMuttasilStopOptions: [6, 4], maddLazim: 6,
  // 176 and 180–181: long and middle are the two known ways at a stop.
  maddArid: 6, maddLinStop: 6,
  saktSites: [], inputProfile: "kfgqpc", waslSakinVowel: "qul-aw-damma", mimJam: "sukun", saadDhikr: "idgham", noonYasin: "izhar", noonQalam: "izhar",
  surahBoundary: "sakt", feminineOpenTaStop: "ha",
};

/** Al-Sūsī has the great merger and two counts only. */
const { maddMunfasilOptions: _alDuriHasTwo, ...SHARED_BY_BOTH } = DURI_ABU_AMR;
export const SUSI: RiwayahParams = {
  ...SHARED_BY_BOTH,
  id: "susi-abu-amr-shatibiyyah",
  name: { arabic: "السوسي عن أبي عمرو من طريق الشاطبية", english: "al-Sūsī ʿan Abī ʿAmr (al-Shāṭibiyyah)" },
};
