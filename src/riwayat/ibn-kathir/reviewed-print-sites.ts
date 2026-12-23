/** Source-backed reviews of matched print differences. These references are
 * evidence, not classifiers for deriving a reading from an outcome mark. */
export const REVIEWED_PRINT_SITES = [
  { surah: 7, bazzi: { ayah: 43, word: 23 }, qunbul: { ayah: 43, word: 23 }, entry: "anna-lanata-araf", lines: [686, 286], detail: "Bazzi has nun shadda; Qunbul has sakin nun, merging into the following lam in connection." },
  { surah: 7, bazzi: { ayah: 43, word: 24 }, qunbul: { ayah: 43, word: 24 }, entry: "anna-lanata-araf", lines: [686, 286], detail: "Bazzi has final ta fath; Qunbul has damma and lam shadda from the preceding nun in connection." },
  { surah: 10, bazzi: { ayah: 5, word: 4 }, qunbul: { ayah: 5, word: 4 }, entry: "diya", lines: [742], detail: "Qunbul reads hamza after dad; Bazzi reads ya." },
  { surah: 21, bazzi: { ayah: 48, word: 5 }, qunbul: { ayah: 48, word: 5 }, entry: "diya", lines: [742], detail: "Qunbul reads hamza after dad; Bazzi reads ya." },
  { surah: 28, bazzi: { ayah: 71, word: 16 }, qunbul: { ayah: 71, word: 16 }, entry: "diya", lines: [742], detail: "Qunbul reads hamza after dad; Bazzi reads ya." },
  { surah: 12, bazzi: { ayah: 80, word: 1 }, qunbul: { ayah: 80, word: 1 }, entry: "yais-forms", lines: [782], detail: "Bazzi's transposed alif form is printed; Qunbul retains the ordinary hamza." },
  { surah: 12, bazzi: { ayah: 87, word: 7 }, qunbul: { ayah: 87, word: 7 }, entry: "yais-forms", lines: [782], detail: "Bazzi's transposed alif form is printed; Qunbul retains the ordinary hamza." },
  { surah: 12, bazzi: { ayah: 87, word: 13 }, qunbul: { ayah: 87, word: 13 }, entry: "yais-forms", lines: [782], detail: "Bazzi's transposed alif form is printed; Qunbul retains the ordinary hamza." },
  { surah: 12, bazzi: { ayah: 110, word: 2 }, qunbul: { ayah: 110, word: 2 }, entry: "yais-forms", lines: [782], detail: "Bazzi's transposed alif form is printed; Qunbul retains the ordinary hamza." },
  { surah: 13, bazzi: { ayah: 32, word: 19 }, qunbul: { ayah: 32, word: 19 }, entry: "yais-forms", lines: [782], detail: "Bazzi's transposed alif form is printed; Qunbul retains the ordinary hamza." },
  { surah: 27, bazzi: { ayah: 22, word: 11 }, qunbul: { ayah: 22, word: 11 }, entry: "saba-naml-saba", lines: [933], detail: "Bazzi has final hamza fath; Qunbul has hamza sukun." },
  { surah: 34, bazzi: { ayah: 15, word: 2 }, qunbul: { ayah: 15, word: 2 }, entry: "saba-naml-saba", lines: [933], detail: "Bazzi has final hamza fath; Qunbul has hamza sukun." },
  { surah: 63, bazzi: { ayah: 4, word: 9 }, qunbul: { ayah: 4, word: 9 }, entry: "khushub", lines: [1072], detail: "Bazzi has shin damma; Qunbul has shin sukun." },
  { surah: 52, bazzi: { ayah: 35, word: 6 }, qunbul: { ayah: 35, word: 6 }, entry: "al-musaytirun", lines: [1047, 1048, 1049], detail: "Bazzi reads sad; Qunbul reads sin." },
  { surah: 2, bazzi: { ayah: 218, word: 30 }, qunbul: { ayah: 218, word: 30 }, entry: "la-anatakum", lines: [509], detail: "Bazzi has tashil or realization; Qunbul realizes the hamza." },
  { surah: 27, bazzi: { ayah: 45, word: 10 }, qunbul: { ayah: 45, word: 10 }, entry: "saqayha", lines: [938], detail: "Qunbul reads a sakin hamza after sin." },
  { surah: 38, bazzi: { ayah: 32, word: 4 }, qunbul: { ayah: 32, word: 4 }, entry: "suq", lines: [938], detail: "Qunbul has either a sakin hamza or damma hamza and waw." },
  { surah: 48, bazzi: { ayah: 29, word: 38 }, qunbul: { ayah: 29, word: 38 }, entry: "suq", lines: [938], detail: "Qunbul has either a sakin hamza or damma hamza and waw." },
  { surah: 8, bazzi: { ayah: 43, word: 7 }, qunbul: { ayah: 43, word: 7 }, entry: "yahya-man-hayya", lines: [719], detail: "Bazzi has two distinct yas; Qunbul merges them." },
  { surah: 11, bazzi: { ayah: 42, word: 13 }, qunbul: { ayah: 42, word: 13 }, entry: "irkab-maana", lines: [281, 282, 283, 284, 285], detail: "Bazzi has izhar or idgham; Qunbul has idgham." },
  { surah: 11, bazzi: { ayah: 42, word: 14 }, qunbul: { ayah: 42, word: 14 }, entry: "irkab-maana", lines: [281, 282, 283, 284, 285], detail: "The mim bears the merger in Qunbul's reading." },
  { surah: 22, bazzi: { ayah: 27, word: 1 }, qunbul: { ayah: 27, word: 1 }, entry: "liyaqdu-tafathahum", lines: [893, 894], detail: "Bazzi has lam sukun and Qunbul lam kasra." },
  { surah: 24, bazzi: { ayah: 39, word: 12 }, qunbul: { ayah: 39, word: 12 }, entry: "sahab-zulumat", lines: [917], detail: "Bazzi has no tanwin on sahab and Qunbul has tanwin." },
  { surah: 31, bazzi: { ayah: 16, word: 0 }, qunbul: { ayah: 16, word: 0 }, entry: "ya-bunayya-aqim", lines: [756, 757, 758], detail: "Bazzi has doubled ya with fath and Qunbul a single sakin ya." },
  { surah: 33, bazzi: { ayah: 4, word: 11 }, qunbul: { ayah: 4, word: 11 }, entry: "allai", lines: [965, 966], detail: "Bazzi has substituted ya or tashil; Qunbul retains the hamza." },
  { surah: 58, bazzi: { ayah: 2, word: 11 }, qunbul: { ayah: 2, word: 11 }, entry: "allai", lines: [965, 966], detail: "Bazzi has substituted ya or tashil; Qunbul retains the hamza." },
  { surah: 65, bazzi: { ayah: 4, word: 0 }, qunbul: { ayah: 4, word: 0 }, entry: "allai", lines: [965, 966], detail: "Bazzi has substituted ya or tashil; Qunbul retains the hamza." },
  { surah: 65, bazzi: { ayah: 4, word: 11 }, qunbul: { ayah: 4, word: 11 }, entry: "allai", lines: [965, 966], detail: "Bazzi has substituted ya or tashil; Qunbul retains the hamza." },
  { surah: 41, bazzi: { ayah: 28, word: 5 }, qunbul: { ayah: 28, word: 5 }, entry: "alladhaynni-lin", lines: [177, 593], detail: "Both have a doubled nun; the editions differ in the printed madd sign. Al-Wafi and Ghayth disagree over the available lengths." },
] as const;

/** Differences in stop-sign notation, not distinct readings or tajwid
 * labels. The cited project stop-sign specification interprets U+06D8 as
 * necessary stop and U+06DA as permissible stop; actual stopping remains a
 * reader decision. */
export const STRUCTURAL_PRINT_DIFFERENCES = [
  { surah: 6, ayah: 110, word: 15, signEdition: "bazzi", sign: "\u06d8", source: "docs/SPEC.md: stop-sign specification" },
  { surah: 42, ayah: 1, word: 0, signEdition: "qunbul", sign: "\u06da", source: "docs/SPEC.md: stop-sign specification" },
] as const;
