/** Context-reviewed Basran verse heads whose written final alif represents
 * the stop replacement of accusative tanwīn, not an original word alif.
 * These are fixed grammatical identities and references, not a rule inferred
 * from the mushaf's printed outcome hints. Al-Wāfī 306–308 gives the general
 * exclusion; al-Budūr al-Zāhirah's inclined-head lists for the four surahs
 * corroborate the scope. The caller must still map them to its own edition. */
export const REVIEWED_IWAD_VERSE_HEADS = [
  { id: "kathiran-tasbih", ref: [20,32,2], grammar: "adverb" },
  { id: "kathiran-dhikr", ref: [20,33,1], grammar: "adverb" },
  { id: "basiran-bina", ref: [20,34,3], grammar: "predicate" },
  { id: "asifan-ghadban", ref: [20,84,5], grammar: "state" },
  { id: "nafan-wala", ref: [20,88,12], grammar: "object" },
  { id: "dhikran-ladunna", ref: [20,97,12], grammar: "object" },
  { id: "wizran-yahmilu", ref: [20,98,7], grammar: "object" },
  { id: "himlan-saa", ref: [20,99,6], grammar: "specification" },
  { id: "zurqan-nahshuru", ref: [20,100,7], grammar: "state" },
  { id: "ashran-labithtum", ref: [20,101,5], grammar: "count" },
  { id: "yawman-labithtum", ref: [20,102,11], grammar: "count" },
  { id: "amtan-wala", ref: [20,104,8], grammar: "object" },
  { id: "qawlan-radiya", ref: [20,106,11], grammar: "object" },
  { id: "hadman-wala", ref: [20,109,10], grammar: "object" },
  { id: "dhikran-yuhdithu", ref: [20,110,13], grammar: "object" },
  { id: "basiran-kuntu", ref: [20,123,7], grammar: "predicate" },
  { id: "jamilan-sabr", ref: [70,5,2], grammar: "adjective" },
  { id: "baidan-yarawnahu", ref: [70,6,2], grammar: "object-complement" },
  { id: "qariban-narahu", ref: [70,7,1], grammar: "object-complement" },
  { id: "hamiman-yasalu", ref: [70,10,3], grammar: "object" },
  { id: "haluan-khuliqa", ref: [70,19,3], grammar: "state" },
  { id: "jazuan-sharr", ref: [70,20,3], grammar: "state" },
  { id: "manuan-khayr", ref: [70,21,3], grammar: "state" },
  { id: "gharqan-naziat", ref: [79,1,1], grammar: "verbal-noun" },
  { id: "nashtan-nashitat", ref: [79,2,1], grammar: "verbal-noun" },
  { id: "sabhan-sabihat", ref: [79,3,1], grammar: "verbal-noun" },
  { id: "sabqan-sabiqat", ref: [79,4,1], grammar: "verbal-noun" },
  { id: "amran-mudabbirat", ref: [79,5,1], grammar: "object" },
  { id: "sabban-ma", ref: [80,25,3], grammar: "verbal-noun" },
  { id: "shaqqan-ard", ref: [80,26,3], grammar: "verbal-noun" },
  { id: "habban-anbatna", ref: [80,27,2], grammar: "object" },
  { id: "qadban-anbatna", ref: [80,28,1], grammar: "object" },
  { id: "nakhlan-anbatna", ref: [80,29,1], grammar: "object" },
  { id: "ghulban-hadaiq", ref: [80,30,1], grammar: "adjective" },
  { id: "abban-anbatna", ref: [80,31,1], grammar: "object" },
] as const;

/** The final written alif of the plural imperative wa-ʿbudū is a spelling
 * alif after wāw, not an alif sound. The sounded wāw is the long vowel. */
export const REVIEWED_PLURAL_WAW_HEAD = {
  id: "wabudu-najm", ref: [53,61,2], classification: "silent-plural-alif",
  source: "al-Wafi 168–170 on the vowels of alif and waw; al-Budur al-Zahira on al-Najm",
} as const;
