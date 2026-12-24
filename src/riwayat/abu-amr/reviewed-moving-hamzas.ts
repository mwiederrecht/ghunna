/** Lexically identified final hamzas in provisional weak alignments.
 * The emitted sound follows the source vowel; printed carrier and vowel
 * signs are comparison evidence, not the rule selector. */
type Ref = readonly [number, number, number];
export interface ReviewedMovingHamza {
  id: string;
  duri: Ref;
  susi: Ref;
  hafs: Ref;
  lexicalCase: "moving" | "imperative-sukun";
  lines: readonly number[];
  afterOffset?: number;
}
const moving = (id: string, duri: Ref, hafs: Ref, options: { susi?: Ref; afterOffset?: number } = {}): ReviewedMovingHamza => ({
  id, duri, susi: options.susi ?? duri, hafs, lexicalCase: "moving", lines: [216],
  ...(options.afterOffset === undefined ? {} : { afterOffset: options.afterOffset }),
});
export const REVIEWED_MOVING_HAMZAS: readonly ReviewedMovingHamza[] = [
  moving("ubarriu-yusuf", [12,53,1], [12,53,1]),
  moving("yunshiu-sahab-rad", [13,13,6], [13,12,6]),
  moving("ustuhzia-rad", [13,33,1], [13,32,1]),
  { id: "nabbi-ibadi-hijr", duri: [15,49,0], susi: [15,49,0], hafs: [15,49,0], lexicalCase: "imperative-sukun", lines: [218] },
  moving("ustuhzia-anbiya", [21,41,1], [21,41,1]),
  moving("yubdiu-allah-ankabut", [29,18,3], [29,19,3], { susi: [29,18,4] }),
  moving("yunshiu-nashaa-ankabut", [29,19,10], [29,20,10], { afterOffset: 2 }),
  moving("yubdiu-batil-saba", [34,49,4], [34,49,4]),
  moving("al-bariu-hashr", [59,24,3], [59,24,3]),
  moving("quria-inshiqaq", [84,21,1], [84,21,1]),
  moving("yubdiu-buruj", [85,13,2], [85,13,2]),
];
