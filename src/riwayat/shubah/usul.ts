/** Source-checked subset of Shuʿbah's uṣūl. Durations are in ḥarakāt. */
/** Al-Shāṭibiyyah 95–99 and al-Wāfī. The ordinary formula is first; the
 * commentary also permits expanded and shortened forms. */
export const SHUBAH_ISTIADHA = {
  line: 95, shubah: ["standard", "expanded-or-shortened"], hafs: ["standard", "expanded-or-shortened"],
  note: "Al-Wāfī treats the ordinary formula as the poem's chosen wording while allowing alternatives.",
} as const;

/** Al-Shāṭibiyyah 100–107 and al-Wāfī. Connecting a preceding sūrah to
 * the basmalah and then stopping on the basmalah is excluded. */
export const SHUBAH_BASMALA = {
  betweenSurahs: { line: 100, shubah: ["basmala"], hafs: ["basmala"], exception: "tawba-opening" },
  boundaryMethods: { line: 107, shubah: ["stop-both", "stop-before-basmala", "connect-all"], hafs: ["stop-both", "stop-before-basmala", "connect-all"] },
  anfalToTawba: { line: 105, shubah: ["stop", "sakt", "connect"], hafs: ["stop", "sakt", "connect"], basmala: false },
  startOfTawba: { line: 105, shubah: ["without-basmala"], hafs: ["without-basmala"] },
  otherSurahStart: { line: 106, shubah: ["basmala"], hafs: ["basmala"] },
  withinSurah: { line: 106, shubah: ["include", "omit"], hafs: ["include", "omit"], note: "Al-Wāfī reports that some exclude the middle of Tawba from this choice." },
} as const;

/** Al-Shāṭibiyyah 111–113, al-Wāfī: the attached-pronoun case has a
 * following suffix, rather than a stop or an independent next word. */
export const SHUBAH_MIM_JAM = {
  beforeMoving: { line: 112, readings: ["sukun"], hafs: "sukun" },
  beforeSakin: { line: 113, readings: ["damma-without-silah"], hafs: "damma-without-silah" },
  beforeAttachedPronoun: { line: 111, readings: ["damma-with-waw"], hafs: "damma-with-waw" },
  atStop: { line: 112, readings: ["sukun"], hafs: "sukun" },
} as const;

export function shubahMimJam(context: { readonly stop: boolean; readonly following: "moving" | "sakin" | "attached-pronoun" | "unknown" }):
  (typeof SHUBAH_MIM_JAM)[keyof typeof SHUBAH_MIM_JAM] | undefined {
  if (context.following === "attached-pronoun") return context.stop ? undefined : SHUBAH_MIM_JAM.beforeAttachedPronoun;
  if (context.stop) return SHUBAH_MIM_JAM.atStop;
  if (context.following === "moving") return SHUBAH_MIM_JAM.beforeMoving;
  if (context.following === "sakin") return SHUBAH_MIM_JAM.beforeSakin;
  return undefined;
}

/** General rules whose shared phonological implementation belongs to the core. */
export const SHUBAH_SHARED_PRINCIPLES = {
  largeIdgham: { line: 116, shubah: "no-abu-amr-large-idgham", hafs: "no-abu-amr-large-idgham" },
  crossWordNaql: { line: 226, shubah: "no-warsh-naql", hafs: "no-warsh-naql" },
  stopOnHamza: { line: 235, shubah: "no-hamza-reciter-stop-easing", hafs: "no-hamza-reciter-stop-easing" },
  nunBeforeLamRa: { line: 286, shubah: "merge-without-ghunna", hafs: "merge-without-ghunna" },
  nunBeforeYanmu: { line: 287, shubah: "merge-with-ghunna", hafs: "merge-with-ghunna" },
  nunBeforeYaWawInWord: { line: 288, shubah: "clear", hafs: "clear" },
  nunBeforeThroat: { line: 289, shubah: "clear", hafs: "clear" },
  nunBeforeBa: { line: 290, shubah: "convert-to-mim", hafs: "convert-to-mim" },
  nunBeforeOther: { line: 290, shubah: "conceal-with-ghunna", hafs: "conceal-with-ghunna" },
  feminineHaInclination: { line: 339, shubah: "no-kisai-feminine-ha-inclination", hafs: "no-kisai-feminine-ha-inclination" },
  raSakinAfterIntrinsicKasra: { line: 349, shubah: "light-unless-followed-by-a-heavy-letter-in-the-word", hafs: "light-unless-followed-by-a-heavy-letter-in-the-word", note: "Firq has both options, separately cited at line 351." },
  raAfterEpentheticOrSeparateKasra: { line: 352, shubah: "heavy", hafs: "heavy" },
  raWithKasra: { line: 355, shubah: "light-in-continuation", hafs: "light-in-continuation" },
  raAtStop: { line: 356, shubah: "consider-the-preceding-sound-and-cited-exceptions", hafs: "consider-the-preceding-sound-and-cited-exceptions" },
  ordinaryLam: { line: 359, shubah: "no-warsh-tafkhim-rule", hafs: "no-warsh-tafkhim-rule" },
  divineNameLam: { line: 363, shubah: "light-after-kasra-heavy-after-fatha-or-damma", hafs: "light-after-kasra-heavy-after-fatha-or-damma" },
} as const;

/** Shared rāʾ alternatives, al-Wāfī on 350–351 and 355–357. */
export const SHUBAH_RAA_ALTERNATIVES = {
  firq: { line: 351, surah: 26, ayah: 63, wordIndex: 10, readings: ["heavy", "light"], hafs: ["heavy", "light"], note: "Al-Wāfī accepts both without ranking them." },
  qitrAtStop: { line: 356, surah: 34, ayah: 12, wordIndex: 9, readings: ["light", "heavy"], hafs: ["light", "heavy"], note: "Al-Wāfī prefers light." },
  misrAtStop: { line: 356, locations: [{ surah: 10, ayah: 87, wordIndex: 7 }, { surah: 12, ayah: 21, wordIndex: 4 }, { surah: 12, ayah: 99, wordIndex: 9 }, { surah: 43, ayah: 51, wordIndex: 9 }], readings: ["heavy", "light"], hafs: ["heavy", "light"], note: "Al-Wāfī prefers heavy when stopping on the rāʾ." },
} as const;

export function shubahRaaAlternative(surah: number, ayah: number, wordIndex: number, stop: boolean):
  { readonly line: number; readonly readings: readonly ("heavy" | "light")[] } | undefined {
  const { firq, qitrAtStop, misrAtStop } = SHUBAH_RAA_ALTERNATIVES;
  if (surah === firq.surah && ayah === firq.ayah && wordIndex === firq.wordIndex) return { line: firq.line, readings: firq.readings };
  if (stop && surah === qitrAtStop.surah && ayah === qitrAtStop.ayah && wordIndex === qitrAtStop.wordIndex) return { line: qitrAtStop.line, readings: qitrAtStop.readings };
  if (stop && misrAtStop.locations.some((location) => location.surah === surah && location.ayah === ayah && location.wordIndex === wordIndex)) return { line: misrAtStop.line, readings: misrAtStop.readings };
  return undefined;
}

export const SHUBAH_MADD = {
  natural: { line: 168, durations: [2] },
  muttasil: { line: 168, durations: [4] },
  munfasil: { line: 169, durations: [4] },
  badal: { line: 171, durations: [2] },
  lazim: { line: 176, durations: [6] },
  arid: { line: 176, durations: [6, 4, 2], note: "Al-Wāfī identifies six and four as the better-established choices and also permits two." },
  openingAyn: { line: 177, durations: [6, 4], note: "The poem prefers six." },
  linAtStop: { line: 180, durations: [6, 4, 2], note: "The shortest choice is qaṣr, without prolongation; it applies whether the final consonant is hamzah or another letter." },
  linBeforeHamzaConnected: { line: 179, readings: ["unextended"], note: "Al-Wāfī gives no extra madd in continuation to readers other than Warsh." },
} as const;

/** Al-Wāfī on 177–178, and al-Budūr at the opening of Āl ʿImrān.
 * The linking fatḥa belongs to the final mīm before the divine name. */
export const SHUBAH_AL_IMRAN_OPENING = {
  line: 177,
  surah: 3,
  ayah: 1,
  nextAyah: 2,
  continued: { mimFinalVowel: "fatha", mimMadd: [6, 2], divineNameLam: "heavy" },
  stopped: { mimFinalVowel: null, mimMadd: [6] },
} as const;

/** Sakt is specified only for continuation; ordinary stopping is separate. */
export const HAFS_SAKT_WITHOUT_SHUBAH = [
  { surah: 18, ayah: 1, line: 830 },
  { surah: 36, ayah: 52, line: 831 },
  { surah: 75, ayah: 27, line: 831 },
  { surah: 83, ayah: 14, line: 831 },
] as const;

/** Adjacent qaṭʿ hamzahs in two words, as opposed to hamzat al-waṣl.
 * Al-Shāṭibiyyah 202–207 (same vowels), 209–212 (different vowels), and
 * al-Wāfī on those lines assign the changes to readers other than ʿĀṣim. */
export const SHUBAH_CROSS_WORD_HAMZAS = {
  equalVowels: { line: 202, readings: ["realize-both"] },
  unequalVowels: { line: 209, readings: ["realize-both"] },
  stopBetween: { line: 202, readings: ["realize-both"] },
} as const;

/** General qaṭʿ hamzahs in one word. Interrogative hamzah with the
 * article's waṣl and the three-hamzah amantum sites are separate below and
 * in the farsh table. Al-Wāfī on 183–184 and 195–201. */
export const SHUBAH_IN_WORD_HAMZAS = {
  line: 183,
  secondFatha: ["realize-both-without-separating-alif"],
  secondKasra: ["realize-both-without-separating-alif"],
  secondDamma: ["realize-both-without-separating-alif"],
} as const;

/** Al-Wāfī on lines 559–562 treats hāʾ in hā-antum as an attention
 * particle for the Kufans. Its alif and the following realized hamzah form
 * munfaṣil, even when printed together; ʿĀṣim reads four counts. */
export const SHUBAH_HA_ANTUM = {
  line: 560,
  ha: "attention-particle",
  hamza: "realized",
  madd: "munfasil",
  durations: [4],
} as const;

/** Al-Shāṭibiyyah 225: the second hamzah is sākin in the same word.
 * The caller supplies the resolved vowel of the first hamzah. A waṣl
 * hamzah is absent in connected speech, so it cannot cause replacement. */
export function shubahSecondSakinHamza(context: {
  readonly first: "qat" | "wasl";
  readonly startsFresh: boolean;
  readonly firstVowel: "fatha" | "kasra" | "damma" | null;
}): { readonly line: 225; readonly reading: "keep-hamza" | "replace-alif" | "replace-ya" | "replace-waw"; readonly length?: 2 } | undefined {
  if (context.first === "wasl" && !context.startsFresh) return { line: 225, reading: "keep-hamza" };
  if (!context.firstVowel) return undefined;
  return { line: 225, reading: context.firstVowel === "fatha" ? "replace-alif" : context.firstVowel === "kasra" ? "replace-ya" : "replace-waw", length: 2 };
}

/** The six interrogative hamzah + article sites: line 192 and al-Wāfī.
 * The extended replacement is preferred over easing the connecting hamzah. */
export const SHUBAH_INTERROGATIVE_ARTICLE = {
  line: 192,
  readings: ["replace-with-alif-six", "ease-without-separating-alif"],
  locations: [
    { surah: 6, ayah: 143, wordIndex: 9 }, { surah: 6, ayah: 144, wordIndex: 7 },
    { surah: 10, ayah: 51, wordIndex: 6 }, { surah: 10, ayah: 59, wordIndex: 13 },
    { surah: 10, ayah: 91, wordIndex: 0 }, { surah: 27, ayah: 59, wordIndex: 8 },
  ],
} as const;

/** Al-Shāṭibiyyah 495–497 and al-Wāfī: ʿĀṣim breaks the meeting of
 * ordinary final sukūn or tanwīn with a following waṣl-initial word whose
 * starting vowel is ḍamma by kasra. Lexical and grammatical exceptions
 * (such as a plural pronoun) must be resolved by the caller first. */
export function shubahFirstSakinBeforeDammWasl(context: {
  readonly continues: boolean;
  readonly first: "ordinary-consonant" | "tanwin" | "exception-or-unknown";
  readonly nextBeginsWithWasl: boolean;
  readonly nextInitialVowel: "fatha" | "kasra" | "damma" | null;
}): { readonly line: 495; readonly vowel: "kasra" } | undefined {
  if (!context.continues || context.first === "exception-or-unknown" ||
      !context.nextBeginsWithWasl || context.nextInitialVowel !== "damma") return undefined;
  return { line: 495, vowel: "kasra" };
}
