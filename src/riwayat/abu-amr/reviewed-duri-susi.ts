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
  { id: "wa-sawfa-yuti-allah", duri: [4,145,13], susi: [4,145,13], lines: [216,217] },
  { id: "lam-yuti-ahadan", duri: [5,22,18], susi: [5,22,18], lines: [216,217] },
  { id: "wa-yuti-kulla-dhi-fadl", duri: [11,3,12], susi: [11,3,12], lines: [216,217] },
  { id: "ruyaya-aftuni", duri: [12,43,19], susi: [12,43,19], lines: [216,217] },
  { id: "ruyaya-min-qabl", duri: [12,100,11], susi: [12,100,11], lines: [216,217] },
  { id: "an-yutu-uli-al-qurba", duri: [24,22,7], susi: [24,22,7], lines: [216,217] },
  { id: "kana-yudhi-al-nabi", duri: [33,53,29], susi: [33,53,29], lines: [216,217] },
  { id: "an-yuta-suhufan", duri: [74,52,6], susi: [74,52,6], lines: [216,217] },
  { id: "alladhi-yuti-malahu", duri: [92,18,1], susi: [92,18,1], lines: [216,217] },
  { id: "wa-yutu-al-zakata", duri: [98,5,11], susi: [98,5,11], lines: [216,217] },
] as const;

/** Initial waṣl and a root-initial sākin hamza: the edition anchors below
 * differ in connected reading, but both replace the hamza at a fresh start.
 * The active preceding vowel must be resolved from the actual boundary.
 * Al-Wāfī 214–217, 225; al-Budūr on Yūnus 10:15, al-Shuʿarāʾ and Fuṣṣilat. */
export const REVIEWED_WASL_HAMZA_PAIRS = [
  { id: "liqaana-iti", duri: [10,15,10], susi: [10,15,10], connectedVowel: "a", lines: [214,215,216,225] },
  { id: "thumma-itu-saffan", duri: [20,63,3], susi: [20,63,3], connectedVowel: "a", lines: [214,215,216,225] },
  { id: "ani-iti-al-qawm", duri: [26,9,5], susi: [26,9,5], connectedVowel: "i", lines: [214,215,216,225] },
  { id: "walil-ardi-itiya", duri: [41,10,9], susi: [41,10,9], connectedVowel: "i", lines: [214,215,216,225] },
  { id: "qalu-itu-bi-abaina", duri: [45,24,11], susi: [45,24,11], connectedVowel: "u", lines: [214,215,216,225] },
] as const;
