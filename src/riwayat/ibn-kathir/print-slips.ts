/** Identified against the cited reading, never used to derive a rule. Verse
 * and word references use the edition's own count and zero-based word index. */
export const PRINT_SLIPS = [
  {
    edition: "qunbul", surah: 4, ayah: 135, word: 13,
    entry: "nuzzila-unzila-nisa", lines: [610],
    comparison: { bazzi: { ayah: 135, word: 13 }, hafs: { ayah: 136, word: 13 } },
    discrepancy: "The printed second verb gives the zay fath and places kasra on nun; the selected reading has zay kasra in the passive verb.",
    sources: ["al-Wafi on Shatibiyyah 610", "Siraj al-Qari 1:195", "al-Nashr 2:252"],
  },
  ...(["bazzi", "qunbul"] as const).map(edition => ({
    edition, surah: 81, ayah: 24, word: 4,
    entry: "bizanin-addalaka-yawmu", lines: [1104],
    comparison: { bazzi: { ayah: 24, word: 4 }, hafs: { ayah: 24, word: 4 } },
    discrepancy: "The JSON prints contain an extra dad before za; Ibn Kathir's source reading has za alone.",
    sources: ["al-Wafi on Shatibiyyah 1104", "al-Taysir, Surat al-Takwir"],
  })),
] as const;

/** These print observations are not classified as slips. The selected
 * reading retains a final ya at a stop but reads tanwin and no ya in
 * connection (line 794, al-Wafi; al-Taysir 1:132). The small ya in the
 * Qunbul print could encode a stop form; the corpus reader must establish
 * how that notation is to be used in connection before drawing a conclusion. */
export const QUNBUL_STOP_YA_PRINT_QUESTIONS = [
  { surah: 13, ayah: 8, word: 14 },
  { surah: 13, ayah: 12, word: 34 },
  { surah: 13, ayah: 34, word: 38 },
  { surah: 13, ayah: 35, word: 13 },
  { surah: 13, ayah: 38, word: 19 },
  { surah: 16, ayah: 96, word: 6 },
].map(ref => ({ ...ref, lines: [794], entry: "hadin-walin-waqin-baqin-stop", status: "stop-versus-connection-encoding-unresolved" }));

/** The source gives the same final long alif for both transmitters here.
 * The Bazzi JSON ends with U+064A without a superscript alif; the Qunbul
 * JSON adds U+0670. Whether the unmarked final yeh itself represents the
 * intended alif in this encoding is not yet established. */
export const PRINT_ENCODING_QUESTIONS = [
  { edition: "bazzi", surah: 84, ayah: 12, word: 0, entry: "wa-yusalla-saira", lines: [1106],
    status: "final-yeh-alif-encoding-unresolved" },
] as const;
