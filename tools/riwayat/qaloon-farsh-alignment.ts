import type { AlignmentPolicy } from "../../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../../src/riwayat/warsh/aligned-farsh.js";

/** Qālūn differences independently checked against al-Wāfī on these
 * Shāṭibiyyah lines. References are sūrah:āyah:zero-based word. */
import type { FarshWordDifference, WordDivisionDifference } from "./warsh-farsh-alignment.js";

export const QALOON_FARSH_WORD_DIFFERENCES:readonly FarshWordDifference[] = [
  {target:"2:131:0",hafs:"2:132:0",shatibiyyah:"486"},
  {target:"3:56:5",hafs:"3:57:5",shatibiyyah:"558"},
  {target:"4:151:11",hafs:"4:152:11",shatibiyyah:"611-612"},
  {target:"6:64:11",hafs:"6:63:11",shatibiyyah:"644-645"},
  {target:"12:109:6",hafs:"12:109:6",shatibiyyah:"783"},
  {target:"13:4:12",hafs:"13:4:12",shatibiyyah:"788"},
  {target:"16:43:6",hafs:"16:43:6",shatibiyyah:"783"},
  {target:"21:7:5",hafs:"21:7:5",shatibiyyah:"783"},
  {target:"21:25:7",hafs:"21:25:7",shatibiyyah:"783"},
  {target:"28:57:13",hafs:"28:57:13",shatibiyyah:"950"},
  {target:"34:17:5",hafs:"34:17:5",shatibiyyah:"979"},
  {target:"46:18:4",hafs:"46:19:4",shatibiyyah:"1035"},
  {target:"46:24:7",hafs:"46:25:7",shatibiyyah:"1036"},
  {target:"48:10:22",hafs:"48:10:22",shatibiyyah:"1041"},
  {target:"75:36:5",hafs:"75:37:5",shatibiyyah:"1092"},
  {target:"90:20:2",hafs:"90:20:2",shatibiyyah:"1114"},
];

export const QALOON_WORD_DIVISION_DIFFERENCES:readonly WordDivisionDifference[] = [
  {target:["7:97:0","7:97:1"],hafs:["7:98:0"],kind:"farsh-and-division",shatibiyyah:"690-692"},
  {target:["15:32:2"],hafs:["15:32:2","15:32:3"],kind:"division"},
  {target:["37:17:0","37:17:1"],hafs:["37:17:0"],kind:"farsh-and-division",shatibiyyah:"995-996"},
  {target:["56:51:0","56:51:1"],hafs:["56:48:0"],kind:"farsh-and-division",shatibiyyah:"995-996"},
];

const position = (ref: string) => {
  const [, ayah, index] = ref.split(":").map(Number);
  return { ayah: ayah!, index: index! };
};

/** Qālūn has sākin wāw in both aw ābāʾunā phrases (996), unlike
 * Warsh. In aw amina (692) both have underlying sukūn but only Warsh
 * transfers the following vowel. Pair positions without borrowing vowels. */
export const QALOON_ALIGNMENT_POLICY: AlignmentPolicy = {
  ...NAFI_ALIGNMENT_POLICY,
  wordGroups(surah) {
    const shared = NAFI_ALIGNMENT_POLICY.wordGroups!(surah).filter(g =>
      g.kind === "orthographic" || g.kind === "reading-and-division" || g.allowDifferentLetters);
    const divisions = QALOON_WORD_DIVISION_DIFFERENCES.filter(g => g.target[0]!.startsWith(`${surah}:`));
    return [...shared, ...divisions.map(g => ({
      target: g.target.map(position), source: g.hafs.map(position),
      kind: g.kind === "division" ? "division" as const : "reading-and-division" as const,
    }))];
  },
};
