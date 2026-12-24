/** Al-lāʾī in al-Ahzab, al-Mujadala, and both places in al-Talaq.
 * Shatibiyyah 965–966 and al-Wafi: the final original ya is absent for both
 * transmitters. Counts below belong to the alif before the changed hamza. */
export const ALLAI = {
  poemLines: [965, 966],
  bazzi: {
    connected: [
      { hamza: "sakin-ya", precedingCounts: [6] },
      { hamza: "softened", precedingCounts: [4, 2] },
    ],
    stopped: [
      { hamza: "sakin-ya", performance: "sukun", precedingCounts: [6] },
      { hamza: "softened", performance: "rawm", precedingCounts: [4, 2] },
    ],
  },
  qunbul: {
    connected: [{ hamza: "realised", precedingCounts: [4] }],
    // The hamza here has kasra, so there is no ishmam. Al-Wafi on 965–966
    // sends this stop to its chapter. Al-Nashr 1:360: six counts with the
    // sukun of the stop, four without counting it; rawm keeps the four.
    stopped: [
      { hamza: "realised", performance: "sukun", precedingCounts: [6, 4] },
      { hamza: "realised", performance: "rawm", precedingCounts: [4] },
    ],
    stoppedSource: "al-Wafi on 965–966 and 370–371; al-Nashr 1:360",
  },
} as const;

/** Wa-llāy yaʾisna (65:4) when joined with the sākin yāʾ. Al-Wāfī on 131
 * accepts both a clear and a merged yāʾ for al-Bazzī. The poem prescribes the
 * clear one in the same reading of Abū ʿAmr. Al-Nashr 1:284–285 extends that
 * to al-Bazzī and transmits both. Al-Budūr al-Zāhirah, al-Ṭalāq, takes only
 * the clear yāʾ from this route. The softened hamzah has no merger. */
export const ALLAI_YAISNA = { poemLines: [131, 965, 966], sites: new Set(["65:4:0"]), ways: ["izhar", "idgham"] } as const;
