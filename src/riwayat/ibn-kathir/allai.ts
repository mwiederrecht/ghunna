/** Al-lāʾī in al-Ahzab, al-Mujadala, and both places in al-Talaq.
 * Shatibiyyah 965–966 and al-Wafi: the final original ya is absent for both
 * transmitters. Counts below belong to the alif before the changed hamza. */
export const ALLAI = {
  lines: [965, 966],
  bazzi: {
    connected: [
      { hamza: "sakin-ya", precedingCounts: [6] },
      { hamza: "tashil", precedingCounts: [4, 2] },
    ],
    stopped: [
      { hamza: "sakin-ya", performance: "sukun", precedingCounts: [6] },
      { hamza: "tashil", performance: "rawm", precedingCounts: [4, 2] },
    ],
  },
  qunbul: {
    connected: [{ hamza: "realized", precedingCounts: [4] }],
    // The hamza here is kasra, so there is no ish mam. Al-Wafi on 965–966
    // sends this stop to al-sama; al-Budur, Surat al-Baqara at "bima unzila",
    // specifies 4/6 with pure sukun and 4 with rawm when connected is 4.
    stopped: [
      { hamza: "realized", performance: "sukun", precedingCounts: [4, 6] },
      { hamza: "realized", performance: "rawm", precedingCounts: [4] },
    ],
    stoppedSource: "al-Wafi on 965–966 and 370–371; al-Budur, Surat al-Baqara at bima unzila (muttasil stopped)",
  },
} as const;

/** The merger question is relevant only to the substituted sakin ya before
 * yaisna, not to the tashil or a stop. Preserve the direct source conflict. */
export const ALLAI_YAISNA = {
  lines: [131, 965, 966],
  scope: "al-Bazzi, al-lai yaisna, connected with hamza replaced by sakin ya",
  readings: ["izhar", "idgham"],
  disagreement: [
    "Al-Wafi on 131 reports both izhar and idgham as valid for al-Bazzi and Abu Amr.",
    "Al-Budur al-Zahira, Surat al-Talaq, says only izhar is taken from the Hirz routes and attributes idgham to routes in al-Nashr.",
  ],
  // Al-Nashr 1:284–285 attributes izhar to the poem by analogy
  // for Bazzi and also transmits both. Keep the disagreement visible.
  selected: "izhar",
  status: "route-disagreement-unresolved",
} as const;
