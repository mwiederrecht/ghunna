/** Edition-specific spelling spans identified in the Dūrī–Sūsī ledger.
 * The references address token boundaries, not a permission to stop there.
 * Each word's sounds still require the relevant recitation rules. */
export const NAMED_SEGMENTATION_CASES = [
  { id: "ma-laka-yusuf", duri: [[12,11,2], [12,11,3]], susi: [[12,11,2]], lines: [773,774],
    context: "The following la-tamanna is the passage discussed by al-Wafi; its hamza and nun options are modeled separately." },
  { id: "lawma-hijr", duri: [[15,7,0]], susi: [[15,7,0], [15,7,1]], lines: [216,217],
    context: "The following tatina contains a silent hamza subject to the general Susi rule; spacing alone does not establish its reading." },
  { id: "maliya-la-ara-naml", duri: [[27,20,3]], susi: [[27,20,3], [27,20,4]], lines: [416,944],
    context: "The possessive ya has sukun for both transmitters. This is not one of the four separated ma-lam stops on line 381." },
] as const;
