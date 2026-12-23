/** Selected farsh entries; deliberately not an exhaustive inventory. Verse
 * references are edition-specific and are not interchangeable across the
 * Basran and Kufan verse-counting traditions. */
export interface FarshEntry {
  id: string;
  lines: readonly number[];
  reference: { duri: readonly [number, number]; susi: readonly [number, number]; hafs: readonly [number, number] };
  /** Ordinal for repeated related words in the cited verse. */
  occurrence: number;
  reading: { duri: readonly string[]; susi: readonly string[]; hafs: readonly string[] };
}
export const SELECTED_FARSH: readonly FarshEntry[] = [
  { id: "yalitkum", lines: [223], reference: { duri: [49, 14], susi: [49, 14], hafs: [49, 14] }, occurrence: 1, reading: { duri: ["insert-sakin-hamza"], susi: ["insert-hamza-then-replace-by-alif"], hafs: ["no-inserted-hamza"] } },
  { id: "wa-ma-yukhadiun", lines: [445], reference: { duri: [2, 8], susi: [2, 8], hafs: [2, 9] }, occurrence: 2, reading: { duri: ["yukhadiun"], susi: ["yukhadiun"], hafs: ["yakhdaun"] } },
  { id: "bima-kanu-yukadhibun", lines: [446], reference: { duri: [2, 9], susi: [2, 9], hafs: [2, 10] }, occurrence: 1, reading: { duri: ["yukadhibun"], susi: ["yukadhibun"], hafs: ["yakdhibun"] } },
  { id: "tuqbalu-shafaatun", lines: [453], reference: { duri: [2, 47], susi: [2, 47], hafs: [2, 48] }, occurrence: 1, reading: { duri: ["ta-feminine"], susi: ["ta-feminine"], hafs: ["ya-masculine"] } },
  { id: "waadna-musa-baqara", lines: [453], reference: { duri: [2, 50], susi: [2, 50], hafs: [2, 51] }, occurrence: 1, reading: { duri: ["waadna-without-alif"], susi: ["waadna-without-alif"], hafs: ["waadna-with-alif"] } },
  { id: "waadna-musa-araf", lines: [453], reference: { duri: [7, 142], susi: [7, 142], hafs: [7, 142] }, occurrence: 1, reading: { duri: ["waadna-without-alif"], susi: ["waadna-without-alif"], hafs: ["waadna-with-alif"] } },
  { id: "waadnakum-ta-ha", lines: [453], reference: { duri: [20, 78], susi: [20, 78], hafs: [20, 80] }, occurrence: 1, reading: { duri: ["waadnakum-without-alif"], susi: ["waadnakum-without-alif"], hafs: ["waadnakum-with-alif"] } },
  { id: "tazzaharuna-baqara", lines: [465], reference: { duri: [2, 84], susi: [2, 84], hafs: [2, 85] }, occurrence: 1, reading: { duri: ["zha-shaddah"], susi: ["zha-shaddah"], hafs: ["zha-unshaddened"] } },
  { id: "tazzahara-tahrim", lines: [465], reference: { duri: [66, 4], susi: [66, 4], hafs: [66, 4] }, occurrence: 1, reading: { duri: ["zha-shaddah"], susi: ["zha-shaddah"], hafs: ["zha-unshaddened"] } },
  { id: "tafdohum", lines: [466], reference: { duri: [2, 84], susi: [2, 84], hafs: [2, 85] }, occurrence: 1, reading: { duri: ["ta-fatha-fa-sukun-no-alif"], susi: ["ta-fatha-fa-sukun-no-alif"], hafs: ["ta-damma-fa-fatha-alif"] } },
  { id: "aw-nansaha", lines: [216, 217, 475], reference: { duri: [2, 105], susi: [2, 105], hafs: [2, 106] }, occurrence: 1, reading: { duri: ["nun-fatha-sin-fatha-sakin-hamza"], susi: ["nun-fatha-sin-fatha-sakin-hamza"], hafs: ["nun-damma-sin-kasra-no-hamza"] } },
  { id: "am-yaquluna", lines: [487], reference: { duri: [2, 139], susi: [2, 139], hafs: [2, 140] }, occurrence: 1, reading: { duri: ["initial-ya-third-person"], susi: ["initial-ya-third-person"], hafs: ["initial-ta-second-person"] } },
  { id: "laysa-al-birr", lines: [499], reference: { duri: [2, 176], susi: [2, 176], hafs: [2, 177] }, occurrence: 1, reading: { duri: ["ra-damma"], susi: ["ra-damma"], hafs: ["ra-fatha"] } },
  { id: "la-rafath", lines: [505], reference: { duri: [2, 196], susi: [2, 196], hafs: [2, 197] }, occurrence: 1, reading: { duri: ["rafath-raised-with-tanwin"], susi: ["rafath-raised-with-tanwin"], hafs: ["rafath-fatha-without-tanwin"] } },
  { id: "la-fusuq", lines: [505], reference: { duri: [2, 196], susi: [2, 196], hafs: [2, 197] }, occurrence: 1, reading: { duri: ["fusuq-raised-with-tanwin"], susi: ["fusuq-raised-with-tanwin"], hafs: ["fusuq-fatha-without-tanwin"] } },
  { id: "qul-al-afw", lines: [509], reference: { duri: [2, 218], susi: [2, 218], hafs: [2, 219] }, occurrence: 1, reading: { duri: ["waw-damma"], susi: ["waw-damma"], hafs: ["waw-fatha"] } },
  { id: "la-baya-baqara", lines: [519, 520], reference: { duri: [2, 252], susi: [2, 252], hafs: [2, 254] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "la-khullata-baqara", lines: [519, 520], reference: { duri: [2, 252], susi: [2, 252], hafs: [2, 254] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "la-shafaata-baqara", lines: [519, 520], reference: { duri: [2, 252], susi: [2, 252], hafs: [2, 254] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "la-baya-ibrahim", lines: [519, 520], reference: { duri: [14, 33], susi: [14, 33], hafs: [14, 31] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "la-khilala-ibrahim", lines: [519, 520], reference: { duri: [14, 33], susi: [14, 33], hafs: [14, 31] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "la-laghwa-tur", lines: [519, 520], reference: { duri: [52, 21], susi: [52, 21], hafs: [52, 23] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "la-tathima-tur", lines: [519, 520], reference: { duri: [52, 21], susi: [52, 21], hafs: [52, 23] }, occurrence: 1, reading: { duri: ["fatha-without-tanwin"], susi: ["fatha-without-tanwin"], hafs: ["damma-with-tanwin"] } },
  { id: "faniimma-hiya", lines: [536], reference: { duri: [2, 270], susi: [2, 270], hafs: [2, 271] }, occurrence: 1, reading: { duri: ["ayn-kasra-ikhtilas", "ayn-sukun"], susi: ["ayn-kasra-ikhtilas", "ayn-sukun"], hafs: ["ayn-full-kasra"] } },
  { id: "niimma-yaizukum", lines: [536], reference: { duri: [4, 57], susi: [4, 57], hafs: [4, 58] }, occurrence: 1, reading: { duri: ["ayn-kasra-ikhtilas", "ayn-sukun"], susi: ["ayn-kasra-ikhtilas", "ayn-sukun"], hafs: ["ayn-full-kasra"] } },
  { id: "wa-nukaffiru-ankum", lines: [537], reference: { duri: [2, 270], susi: [2, 270], hafs: [2, 271] }, occurrence: 1, reading: { duri: ["initial-nun-ra-damma"], susi: ["initial-nun-ra-damma"], hafs: ["initial-ya-ra-damma"] } },
  { id: "wa-an-tasaddaqu", lines: [540], reference: { duri: [2, 279], susi: [2, 279], hafs: [2, 280] }, occurrence: 1, reading: { duri: ["sad-shaddah"], susi: ["sad-shaddah"], hafs: ["sad-unshaddened"] } },
  { id: "turjauna-fihi", lines: [540], reference: { duri: [2, 280], susi: [2, 280], hafs: [2, 281] }, occurrence: 1, reading: { duri: ["ta-fatha-jim-kasra"], susi: ["ta-fatha-jim-kasra"], hafs: ["ta-damma-jim-fatha"] } },
  { id: "fatudhakkira-ihdahuma", lines: [541], reference: { duri: [2, 281], susi: [2, 281], hafs: [2, 282] }, occurrence: 1, reading: { duri: ["dhal-sukun-kaf-unshaddened"], susi: ["dhal-sukun-kaf-unshaddened"], hafs: ["dhal-fatha-kaf-shaddah"] } },
  { id: "tijaratun-hadiratun", lines: [542], reference: { duri: [2, 281], susi: [2, 281], hafs: [2, 282] }, occurrence: 1, reading: { duri: ["tijara-raised-with-tanwin"], susi: ["tijara-raised-with-tanwin"], hafs: ["tijara-accusative-with-tanwin"] } },
  { id: "hadiratun-tudirunaha", lines: [542], reference: { duri: [2, 281], susi: [2, 281], hafs: [2, 282] }, occurrence: 1, reading: { duri: ["hadira-raised-with-tanwin"], susi: ["hadira-raised-with-tanwin"], hafs: ["hadira-accusative-with-tanwin"] } },
  { id: "faruhunun-maqbuda", lines: [543, 544], reference: { duri: [2, 282], susi: [2, 282], hafs: [2, 283] }, occurrence: 1, reading: { duri: ["ra-damma-ha-damma-without-alif"], susi: ["ra-damma-ha-damma-without-alif"], hafs: ["ra-kasra-ha-fatha-with-alif"] } },
  { id: "fayaghfir-liman-yasha", lines: [279, 280, 543, 544], reference: { duri: [2, 283], susi: [2, 283], hafs: [2, 284] }, occurrence: 1, reading: { duri: ["ra-sukun-idgham-when-connected", "ra-sukun-izhar-when-connected"], susi: ["ra-sukun-idgham-when-connected"], hafs: ["ra-damma"] } },
  { id: "wayuadhdhib-man-yasha-baqara", lines: [281, 282, 283, 284, 285, 543, 544], reference: { duri: [2, 283], susi: [2, 283], hafs: [2, 284] }, occurrence: 1, reading: { duri: ["ba-sukun-idgham-when-connected"], susi: ["ba-sukun-idgham-when-connected"], hafs: ["ba-damma"] } },
  { id: "anhu-man-amila", lines: [641, 642, 643], reference: { duri: [6, 55], susi: [6, 55], hafs: [6, 54] }, occurrence: 1, reading: { duri: ["initial-hamza-kasra"], susi: ["initial-hamza-kasra"], hafs: ["initial-hamza-fatha"] } },
  { id: "fa-anhu-ghafur", lines: [641, 642, 643], reference: { duri: [6, 55], susi: [6, 55], hafs: [6, 54] }, occurrence: 2, reading: { duri: ["initial-hamza-kasra"], susi: ["initial-hamza-kasra"], hafs: ["initial-hamza-fatha"] } },
  { id: "yaqdi-al-haqq", lines: [641, 642, 643], reference: { duri: [6, 58], susi: [6, 58], hafs: [6, 57] }, occurrence: 1, reading: { duri: ["yaqdi"], susi: ["yaqdi"], hafs: ["yaquss"] } },
  { id: "lainn-anjaytana", lines: [644, 645], reference: { duri: [6, 64], susi: [6, 64], hafs: [6, 63] }, occurrence: 1, reading: { duri: ["anjaytana"], susi: ["anjaytana"], hafs: ["anjana"] } },
  { id: "qul-allah-yunjikum", lines: [644, 645], reference: { duri: [6, 65], susi: [6, 65], hafs: [6, 64] }, occurrence: 1, reading: { duri: ["nun-sukun-jim-unshaddened"], susi: ["nun-sukun-jim-unshaddened"], hafs: ["nun-fatha-jim-shaddah"] } },
  { id: "yajalunahu-qaratis", lines: [654], reference: { duri: [6, 92], susi: [6, 92], hafs: [6, 91] }, occurrence: 1, reading: { duri: ["initial-ya-third-person"], susi: ["initial-ya-third-person"], hafs: ["initial-ta-second-person"] } },
  { id: "yubdunaha-qaratis", lines: [654], reference: { duri: [6, 92], susi: [6, 92], hafs: [6, 91] }, occurrence: 1, reading: { duri: ["initial-ya-third-person"], susi: ["initial-ya-third-person"], hafs: ["initial-ta-second-person"] } },
  { id: "wa-yukhfuna-kathiran", lines: [654], reference: { duri: [6, 92], susi: [6, 92], hafs: [6, 91] }, occurrence: 1, reading: { duri: ["initial-ya-third-person"], susi: ["initial-ya-third-person"], hafs: ["initial-ta-second-person"] } },
  { id: "alla-yattakhidhu", lines: [816], reference: { duri: [17, 2], susi: [17, 2], hafs: [17, 2] }, occurrence: 1, reading: { duri: ["initial-ya-third-person"], susi: ["initial-ya-third-person"], hafs: ["initial-ta-second-person"] } },
  { id: "sayyiatan-isra", lines: [821], reference: { duri: [17, 38], susi: [17, 38], hafs: [17, 38] }, occurrence: 1, reading: { duri: ["hamza-fatha-feminine-ta-accusative-tanwin"], susi: ["hamza-fatha-feminine-ta-accusative-tanwin"], hafs: ["hamza-damma-masculine-pronoun-ha-damma-no-tanwin"] } },
  { id: "kama-taquluna-isra", lines: [823], reference: { duri: [17, 42], susi: [17, 42], hafs: [17, 42] }, occurrence: 1, reading: { duri: ["initial-ta-second-person"], susi: ["initial-ta-second-person"], hafs: ["initial-ya-third-person"] } },
  { id: "a-idha-isra-first", lines: [196, 197, 198, 789, 793], reference: { duri: [17, 49], susi: [17, 49], hafs: [17, 49] }, occurrence: 1, reading: { duri: ["interrogative-with-separator-and-second-hamza-tashil"], susi: ["interrogative-with-separator-and-second-hamza-tashil"], hafs: ["interrogative-two-pronounced-hamzas-without-separator"] } },
  { id: "a-inna-isra-first", lines: [196, 197, 198, 789, 793], reference: { duri: [17, 49], susi: [17, 49], hafs: [17, 49] }, occurrence: 1, reading: { duri: ["interrogative-with-separator-and-second-hamza-tashil"], susi: ["interrogative-with-separator-and-second-hamza-tashil"], hafs: ["interrogative-two-pronounced-hamzas-without-separator"] } },
  { id: "a-idha-isra-second", lines: [196, 197, 198, 789, 793], reference: { duri: [17, 98], susi: [17, 98], hafs: [17, 98] }, occurrence: 1, reading: { duri: ["interrogative-with-separator-and-second-hamza-tashil"], susi: ["interrogative-with-separator-and-second-hamza-tashil"], hafs: ["interrogative-two-pronounced-hamzas-without-separator"] } },
  { id: "a-inna-isra-second", lines: [196, 197, 198, 789, 793], reference: { duri: [17, 98], susi: [17, 98], hafs: [17, 98] }, occurrence: 1, reading: { duri: ["interrogative-with-separator-and-second-hamza-tashil"], susi: ["interrogative-with-separator-and-second-hamza-tashil"], hafs: ["interrogative-two-pronounced-hamzas-without-separator"] } },
  { id: "nakhsifa-bikum", lines: [825], reference: { duri: [17, 68], susi: [17, 68], hafs: [17, 68] }, occurrence: 1, reading: { duri: ["nun-first-person-plural"], susi: ["nun-first-person-plural"], hafs: ["ya-third-person"] } },
  { id: "nursila-alaykum-hasiban", lines: [825], reference: { duri: [17, 68], susi: [17, 68], hafs: [17, 68] }, occurrence: 1, reading: { duri: ["nun-first-person-plural"], susi: ["nun-first-person-plural"], hafs: ["ya-third-person"] } },
  { id: "nuidakum-fihi", lines: [825], reference: { duri: [17, 69], susi: [17, 69], hafs: [17, 69] }, occurrence: 1, reading: { duri: ["nun-first-person-plural"], susi: ["nun-first-person-plural"], hafs: ["ya-third-person"] } },
  { id: "fanursila-alaykum-qasifan", lines: [825], reference: { duri: [17, 69], susi: [17, 69], hafs: [17, 69] }, occurrence: 1, reading: { duri: ["nun-first-person-plural"], susi: ["nun-first-person-plural"], hafs: ["ya-third-person"] } },
  { id: "fanughriqakum", lines: [825], reference: { duri: [17, 69], susi: [17, 69], hafs: [17, 69] }, occurrence: 1, reading: { duri: ["nun-first-person-plural"], susi: ["nun-first-person-plural"], hafs: ["ya-third-person"] } },
];

/** Preserve a transcription inconsistency even where the poem and the
 * surrounding explanation settle the contrast between the two groups. */
export const FARSH_SOURCE_NOTES = [{
  lines: [825],
  issue: "other-readers-person-marker",
  poem: "assigns the nun reading of the five verbs to Ibn Kathir and Abu Amr",
  wafi: "its digital transcription first assigns nun to those two and then also says nun for the others",
  resolution: "the poem's group assignment and the explanatory contrast require ya for the other readers; the supplied Hafs text agrees",
}, {
  lines: [654],
  issue: "qaratis-second-verb-transcription",
  poem: "the second of the three verbs is tubdunaha",
  wafi: "its digital transcription spells the corresponding third-person form yajidunaha",
  resolution: "the poem's verb and the supplied texts identify yubdunaha; the commentary assigns third person to all three verbs",
}] as const;

/** Find candidates by that edition's own verse reference; the caller must
 * still resolve the word/occurrence and apply the reading. */
export function selectedFarshAt(surah: number, ayah: number, edition: "duri" | "susi" | "hafs"): readonly FarshEntry[] {
  return SELECTED_FARSH.filter(entry => entry.reference[edition][0] === surah && entry.reference[edition][1] === ayah);
}
