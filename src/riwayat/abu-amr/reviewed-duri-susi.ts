/** Source-reviewed Dūrī–Sūsī pairs. Each tuple is a zero-based word index
 * in the named edition's verse. The hamza below is medial and its sukūn is
 * not the jussive ending; the latter exception therefore does not apply. */
export const REVIEWED_DURI_SUSI = [
  { id: "lam-yuta-satan", duri: [2,245,21], susi: [2,245,21], lines: [138,216,217] },
  { id: "yuti-mulkahu", duri: [2,245,36], susi: [2,245,36], lines: [216,217] },
  { id: "yuti-al-hikma", duri: [2,268,0], susi: [2,268,0], lines: [216,217] },
  { id: "man-yuta-al-hikma", duri: [2,268,5], susi: [2,268,5], lines: [216,217] },
  { id: "an-yuta-ahad", duri: [3,72,12], susi: [3,72,12], lines: [216,217] },
  { id: "wa-yuti-min-ladunhu", duri: [4,40,10], susi: [4,40,10], lines: [216,217] },
] as const;
