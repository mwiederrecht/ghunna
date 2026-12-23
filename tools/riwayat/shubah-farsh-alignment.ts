/** Shuʿbah differences checked against al-Wāfī on the cited poem lines.
 * Both columns use sūrah:āyah:zero-based word in their own editions. */
import type { FarshWordDifference,WordDivisionDifference } from "./warsh-farsh-alignment.js";
import type { AlignmentPolicy } from "../../src/riwayat/common/verse-alignment.js";

/** Individually corroborated ordinary words next to changed readings. The
 * target and independent Kufan Ḥafṣ edition spell long initial hamzah
 * differently; adjacent source words and positions are checked in tests. */
export const SHUBAH_ALIGNMENT_POLICY:AlignmentPolicy=Object.freeze({
  recoverWeak:(surah:number,ayah:number,index:number,sourceAyah:number,sourceIndex:number)=>
    ayah===sourceAyah&&index===sourceIndex&&
    (surah===6&&ayah===55&&index===2||surah===10&&ayah===5&&index===20||surah===17&&ayah===7&&index===10),
});

export const SHUBAH_FARSH_WORD_DIFFERENCES:readonly FarshWordDifference[] = [
  {target:"2:98:6",hafs:"2:98:6",shatibiyyah:"471-472"},
  {target:"2:98:7",hafs:"2:98:7",shatibiyyah:"473"},
  {target:"2:271:12",hafs:"2:271:12",shatibiyyah:"537"},
  {target:"3:57:5",hafs:"3:57:5",shatibiyyah:"558"},
  {target:"3:187:7",hafs:"3:187:7",shatibiyyah:"583-584"},
  {target:"3:187:10",hafs:"3:187:10",shatibiyyah:"583-584"},
  {target:"4:152:11",hafs:"4:152:11",shatibiyyah:"611-612"},
  {target:"6:32:12",hafs:"6:32:12",shatibiyyah:"636-637"},
  {target:"6:55:3",hafs:"6:55:3",shatibiyyah:"641-643"},
  {target:"6:92:8",hafs:"6:92:8",shatibiyyah:"654"},
  {target:"6:139:12",hafs:"6:139:12",shatibiyyah:"675-676"},
  {target:"7:38:39",hafs:"7:38:39",shatibiyyah:"684-685"},
  {target:"7:169:39",hafs:"7:169:39",shatibiyyah:"636-637"},
  {target:"8:59:1",hafs:"8:59:1",shatibiyyah:"720"},
  {target:"10:5:19",hafs:"10:5:19",shatibiyyah:"742"},
  {target:"10:100:8",hafs:"10:100:8",shatibiyyah:"753-754"},
  {target:"11:123:15",hafs:"11:123:15",shatibiyyah:"769"},
  {target:"12:109:6",hafs:"12:109:6",shatibiyyah:"783"},
  {target:"13:16:25",hafs:"13:16:25",shatibiyyah:"794"},
  {target:"15:8:1",hafs:"15:8:1",shatibiyyah:"802-803"},
  {target:"16:11:0",hafs:"16:11:0",shatibiyyah:"808"},
  {target:"16:43:6",hafs:"16:43:6",shatibiyyah:"783"},
  {target:"16:71:21",hafs:"16:71:21",shatibiyyah:"812"},
  {target:"17:7:11",hafs:"17:7:11",shatibiyyah:"816-818"},
  {target:"19:90:2",hafs:"19:90:2",shatibiyyah:"868-869"},
  {target:"20:133:7",hafs:"20:133:7",shatibiyyah:"885-886"},
  {target:"21:7:5",hafs:"21:7:5",shatibiyyah:"783"},
  {target:"21:25:7",hafs:"21:25:7",shatibiyyah:"783"},
  {target:"21:80:4",hafs:"21:80:4",shatibiyyah:"890"},
  {target:"21:88:6",hafs:"21:88:6",shatibiyyah:"891"},
  {target:"24:35:15",hafs:"24:35:15",shatibiyyah:"915-916"},
  {target:"24:35:16",hafs:"24:35:16",shatibiyyah:"915-916"},
  {target:"27:93:10",hafs:"27:93:10",shatibiyyah:"769"},
  {target:"29:19:1",hafs:"29:19:1",shatibiyyah:"952"},
  {target:"29:57:6",hafs:"29:57:6",shatibiyyah:"955"},
  {target:"30:11:7",hafs:"30:11:7",shatibiyyah:"955"},
  {target:"31:20:14",hafs:"31:20:14",shatibiyyah:"962"},
  {target:"34:17:5",hafs:"34:17:5",shatibiyyah:"979"},
  {target:"36:35:4",hafs:"36:35:4",shatibiyyah:"987"},
  {target:"42:5:2",hafs:"42:5:2",shatibiyyah:"868-869"},
  {target:"43:71:8",hafs:"43:71:8",shatibiyyah:"1027"},
  {target:"45:6:11",hafs:"45:6:11",shatibiyyah:"659"},
  {target:"47:31:0",hafs:"47:31:0",shatibiyyah:"1040"},
  {target:"47:31:2",hafs:"47:31:2",shatibiyyah:"1040"},
  {target:"47:31:6",hafs:"47:31:6",shatibiyyah:"1040"},
  {target:"63:11:10",hafs:"63:11:10",shatibiyyah:"1073"},
  {target:"74:33:1",hafs:"74:33:1",shatibiyyah:"1090-1091"},
  {target:"74:33:2",hafs:"74:33:2",shatibiyyah:"1090-1091"},
  {target:"75:37:5",hafs:"75:37:5",shatibiyyah:"1092"},
  {target:"90:20:2",hafs:"90:20:2",shatibiyyah:"1114"},
];

export const SHUBAH_WORD_DIVISION_DIFFERENCES:readonly WordDivisionDifference[] = [
  {target:["15:7:0"],hafs:["15:7:0","15:7:1"],kind:"division"},
  {target:["27:20:3"],hafs:["27:20:3","27:20:4"],kind:"division"},
  {target:["37:17:0","37:17:1"],hafs:["37:17:0"],kind:"division"},
  {target:["41:51:5"],hafs:["41:51:5","41:51:6"],kind:"division"},
];
