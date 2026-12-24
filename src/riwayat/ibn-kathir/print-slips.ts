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
  {
    edition: "qunbul", surah: 10, ayah: 16, word: 7, entry: "la-adraakum-and-la-uqsim", lines: [744],
    discrepancy: "The stream has a separate wa-la with unmarked alif before adrakum, as for al-Bazzi. Only al-Bazzi has retention as an alternative. Omit that alif for Qunbul.",
    sources: ["al-Wafi on 744"],
  },
  {
    edition: "qunbul", surah: 67, ayah: 17, word: 0, entry: "aamantum-araf-and-nushur-aamintum", lines: [191, 1076],
    discrepancy: "No initial waw in the data at amintum after al-nushur. Supply it when joining. At a fresh start realize the first hamza, softening the second in either case.",
    sources: ["al-Wafi on 189–191 and 1076"],
  },
] as const;

/** These observations concern representation. The source readings are
 * fixed in each state. The small ya does not license a connected long ya.
 * References use the count of the Meccan editions. */
export const PRINT_NOTATION = [
  ...[[13,8,14], [13,12,34], [13,34,38], [13,35,13], [13,38,19], [16,96,6]].map(
    ([surah, ayah, word]) => ({
      edition: "qunbul", surah, ayah, word, lines: [794], entry: "hadin-walin-waqin-baqin-stop",
      observation: "Small ya in place of explicit tanwin. Read tanwin when joined and ya at a stop (Taysir 1:132).",
    })),
  { edition: "bazzi", surah: 84, ayah: 12, word: 0, entry: "wa-yusalla-saira", lines: [1106],
    observation: "Final ya-shaped letter lacks the superscript alif seen in Qunbul. Both end in long a." },
  { edition: "bazzi", surah: 75, ayah: 1, word: 0, entry: "la-adraakum-and-la-uqsim", lines: [744],
    observation: "Fused form, with a zero-marked alif after the hamza. No vowel lengthening after the hamza." },
  { edition: "qunbul", surah: 75, ayah: 1, word: 0, entry: "la-adraakum-and-la-uqsim", lines: [744],
    observation: "Two print words, with zero-marked alif. Read the initial lam without alif." },
] as const;
