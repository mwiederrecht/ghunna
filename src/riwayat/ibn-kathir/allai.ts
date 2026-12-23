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
    // Al-Wafi equates the stop with a stop on al-sama; the stop lengths and
    // performance combinations are intentionally not inferred in this table.
    stopped: [{ hamza: "realized", source: "al-Wafi on 965–966: as a stop on al-sama" }],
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
  status: "route-disagreement-unresolved",
} as const;
