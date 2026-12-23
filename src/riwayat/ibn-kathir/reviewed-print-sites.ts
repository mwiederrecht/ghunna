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
] as const;
