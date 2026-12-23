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
  for (const site of [...REVIEWED_QUNBUL_HAFS, ...REVIEWED_QUNBUL_HAFS_AL_IMRAN, ...REVIEWED_QUNBUL_HAFS_NISA, ...REVIEWED_QUNBUL_HAFS_ANAM, ...REVIEWED_QUNBUL_HAFS_ARAF, ...REVIEWED_QUNBUL_HAFS_ANFAL]) {
    for (const [side, ref] of [["target", site.qunbul], ["source", site.hafs]] as const) {
      const found = rows.flatMap((row, i) => row.surah === site.surah && row.strength === `${side}-only` &&
        row[side]?.ayah === ref.ayah && row[side]?.word === ref.word ? [i] : []);
      if (found.length !== 1 || reviewed.has(found[0]!)) throw new Error(`Missing or duplicate ${side} at ${site.surah}:${ref.ayah}:${ref.word}`);
      reviewed.add(found[0]!);
    }
  }
  for (const site of [...REVIEWED_QUNBUL_HAFS_IBRAHIM, ...REVIEWED_QUNBUL_HAFS_BAQARA_WEAK, ...REVIEWED_QUNBUL_HAFS_ZAKARIYYA, ...REVIEWED_QUNBUL_HAFS_NISA_WEAK, ...REVIEWED_QUNBUL_HAFS_MAIDA_WEAK, ...REVIEWED_QUNBUL_HAFS_ANAM_WEAK, ...REVIEWED_QUNBUL_HAFS_ARAF_WEAK]) {
    const found = rows.flatMap((row, i) => row.surah === site.surah && row.strength === "weak-skeleton" &&
      row.target?.ayah === site.qunbul.ayah && row.target.word === site.qunbul.word &&
      row.source?.ayah === site.hafs.ayah && row.source.word === site.hafs.word ? [i] : []);
    if (found.length !== 1 || reviewed.has(found[0]!)) throw new Error(`Missing or duplicate reviewed weak pair at ${site.qunbul.ayah}:${site.qunbul.word}`);
    reviewed.add(found[0]!);
  }
  return rows.filter((_, i) => !reviewed.has(i));
}

export function remainingQunbulHafs(rows: readonly ResidualReference[]): ResidualReference[] {
  const remaining = remainingSharedHafs(rows);
  const s = REVIEWED_QUNBUL_HAFS_ARAF_HAMZA;
  const found = remaining.flatMap((row, i) => row.surah === s.surah && row.strength === "weak-skeleton" &&
    row.target?.ayah === s.qunbul.ayah && row.target.word === s.qunbul.word &&
    row.source?.ayah === s.hafs.ayah && row.source.word === s.hafs.word ? [i] : []);
  if (found.length !== 1) throw new Error("Missing or duplicate Qunbul–Hafs Araf hamza");
  return remaining.filter((_, i) => i !== found[0]);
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
  return remaining.filter((_, i) => !reviewed.has(i));
}
