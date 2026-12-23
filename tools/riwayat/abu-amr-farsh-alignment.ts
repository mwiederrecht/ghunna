/** Abū ʿAmr readings shared by al-Dūrī and al-Sūsī, checked against
 * al-Wāfī on the cited poem lines. The target references use their
 * supplied Madanī-count editions; Ḥafṣ uses the Kufan count. */
import type { FarshWordDifference,WordDivisionDifference } from "./warsh-farsh-alignment.js";
import type { AlignmentPolicy } from "../../src/riwayat/common/verse-alignment.js";

/** Ordinary long-hamzah spellings next to named Abū ʿAmr differences;
 * the independent Kufan source positions and neighbors are tested. */
export const DOORI_ALIGNMENT_POLICY:AlignmentPolicy=Object.freeze({
  recoverWeak:(surah:number,ayah:number,index:number,sourceAyah:number,sourceIndex:number)=>
    surah===29&&ayah===19&&index===12&&sourceAyah===20&&sourceIndex===12||
    surah===75&&ayah===20&&index===1&&sourceAyah===21&&sourceIndex===1,
});

export const ABU_AMR_FARSH_WORD_DIFFERENCES:readonly FarshWordDifference[] = [
  {target:"2:47:9",hafs:"2:48:9",shatibiyyah:"453"},
  {target:"2:148:16",hafs:"2:149:16",shatibiyyah:"489-492"},
  {target:"2:270:12",hafs:"2:271:12",shatibiyyah:"537"},
  {target:"3:48:0",hafs:"3:48:0",shatibiyyah:"557"},
  {target:"3:56:5",hafs:"3:57:5",shatibiyyah:"558"},
  {target:"3:180:28",hafs:"3:180:28",shatibiyyah:"579"},
  {target:"3:187:7",hafs:"3:187:7",shatibiyyah:"583-584"},
  {target:"3:187:10",hafs:"3:187:10",shatibiyyah:"583-584"},
  {target:"3:188:13",hafs:"3:188:13",shatibiyyah:"583-584"},
  {target:"4:113:23",hafs:"4:114:23",shatibiyyah:"606-607"},
  {target:"4:151:11",hafs:"4:152:11",shatibiyyah:"611-612"},
  {target:"6:33:12",hafs:"6:32:12",shatibiyyah:"636-637"},
  {target:"6:58:17",hafs:"6:57:17",shatibiyyah:"641-643"},
  {target:"6:64:11",hafs:"6:63:11",shatibiyyah:"644-645"},
  {target:"6:92:25",hafs:"6:91:25",shatibiyyah:"654"},
  {target:"6:92:27",hafs:"6:91:27",shatibiyyah:"654"},
  {target:"6:92:28",hafs:"6:91:28",shatibiyyah:"654"},
  {target:"7:56:4",hafs:"7:57:4",shatibiyyah:"687-689"},
  {target:"7:161:17",hafs:"7:161:17",shatibiyyah:"702-703"},
  {target:"7:169:39",hafs:"7:169:39",shatibiyyah:"636-637"},
  {target:"7:172:18",hafs:"7:172:18",shatibiyyah:"708-709"},
  {target:"7:173:1",hafs:"7:173:1",shatibiyyah:"708-709"},
  {target:"8:68:4",hafs:"8:67:4",shatibiyyah:"722-723"},
  {target:"9:66:7",hafs:"9:66:7",shatibiyyah:"730-731"},
  {target:"9:118:16",hafs:"9:117:16",shatibiyyah:"737"},
  {target:"9:129:12",hafs:"9:128:12",shatibiyyah:"487"},
  {target:"11:122:15",hafs:"11:123:15",shatibiyyah:"769"},
  {target:"12:12:3",hafs:"12:12:3",shatibiyyah:"773-776"},
  {target:"12:12:4",hafs:"12:12:4",shatibiyyah:"773-776"},
  {target:"12:62:1",hafs:"12:62:1",shatibiyyah:"781"},
  {target:"12:109:6",hafs:"12:109:6",shatibiyyah:"783"},
  {target:"12:109:28",hafs:"12:109:28",shatibiyyah:"636-637"},
  {target:"13:4:12",hafs:"13:4:12",shatibiyyah:"788"},
  {target:"16:43:6",hafs:"16:43:6",shatibiyyah:"783"},
  {target:"17:2:8",hafs:"17:2:8",shatibiyyah:"816-818"},
  {target:"17:38:3",hafs:"17:38:3",shatibiyyah:"821"},
  {target:"17:68:2",hafs:"17:68:2",shatibiyyah:"825"},
  {target:"17:68:7",hafs:"17:68:7",shatibiyyah:"825"},
  {target:"17:69:3",hafs:"17:69:3",shatibiyyah:"825"},
  {target:"17:69:7",hafs:"17:69:7",shatibiyyah:"825"},
  {target:"17:69:12",hafs:"17:69:12",shatibiyyah:"825"},
  {target:"18:46:1",hafs:"18:47:1",shatibiyyah:"841-842"},
  {target:"19:90:2",hafs:"19:90:2",shatibiyyah:"868-869"},
  {target:"20:100:1",hafs:"20:102:1",shatibiyyah:"881-883"},
  {target:"21:7:5",hafs:"21:7:5",shatibiyyah:"783"},
  {target:"21:25:7",hafs:"21:25:7",shatibiyyah:"783"},
  {target:"22:43:3",hafs:"22:45:3",shatibiyyah:"900"},
  {target:"24:35:15",hafs:"24:35:15",shatibiyyah:"915-916"},
  {target:"24:35:16",hafs:"24:35:16",shatibiyyah:"915-916"},
  {target:"25:48:4",hafs:"25:48:4",shatibiyyah:"687-689"},
  {target:"27:65:9",hafs:"27:63:9",shatibiyyah:"687-689"},
  {target:"27:64:15",hafs:"27:62:15",shatibiyyah:"941"},
  {target:"27:90:17",hafs:"27:88:17",shatibiyyah:"943"},
  {target:"27:95:10",hafs:"27:93:10",shatibiyyah:"769"},
  {target:"28:60:14",hafs:"28:60:14",shatibiyyah:"950"},
  {target:"29:19:11",hafs:"29:20:11",shatibiyyah:"952"},
  {target:"29:55:8",hafs:"29:55:8",shatibiyyah:"955"},
  {target:"30:10:7",hafs:"30:11:7",shatibiyyah:"955"},
  {target:"33:2:10",hafs:"33:2:10",shatibiyyah:"964"},
  {target:"33:9:19",hafs:"33:9:19",shatibiyyah:"964"},
  {target:"33:52:1",hafs:"33:52:1",shatibiyyah:"973-974"},
  {target:"33:68:7",hafs:"33:68:7",shatibiyyah:"973-974"},
  {target:"34:17:5",hafs:"34:17:5",shatibiyyah:"979"},
  {target:"34:40:4",hafs:"34:40:4",shatibiyyah:"667"},
  {target:"35:36:15",hafs:"35:36:15",shatibiyyah:"984"},
  {target:"38:52:2",hafs:"38:53:2",shatibiyyah:"1002"},
  {target:"40:52:2",hafs:"40:52:2",shatibiyyah:"960"},
  {target:"42:3:2",hafs:"42:5:2",shatibiyyah:"868-869"},
  {target:"43:71:8",hafs:"43:71:8",shatibiyyah:"1027"},
  {target:"46:24:7",hafs:"46:25:7",shatibiyyah:"1036"},
  {target:"48:9:0",hafs:"48:9:0",shatibiyyah:"1041"},
  {target:"48:9:3",hafs:"48:9:3",shatibiyyah:"1041"},
  {target:"48:9:4",hafs:"48:9:4",shatibiyyah:"1041"},
  {target:"48:9:5",hafs:"48:9:5",shatibiyyah:"1041"},
  {target:"48:24:17",hafs:"48:24:17",shatibiyyah:"1043"},
  {target:"52:19:2",hafs:"52:21:2",shatibiyyah:"1047-1049"},
  {target:"61:14:4",hafs:"61:14:4",shatibiyyah:"1071"},
  {target:"61:14:5",hafs:"61:14:5",shatibiyyah:"1071"},
  {target:"71:26:1",hafs:"71:25:1",shatibiyyah:"702-703"},
  {target:"74:33:1",hafs:"74:33:1",shatibiyyah:"1090-1091"},
  {target:"74:33:2",hafs:"74:33:2",shatibiyyah:"1090-1091"},
  {target:"75:19:2",hafs:"75:20:2",shatibiyyah:"1092"},
  {target:"75:20:0",hafs:"75:21:0",shatibiyyah:"1092"},
  {target:"75:36:5",hafs:"75:37:5",shatibiyyah:"1092"},
  {target:"76:30:1",hafs:"76:30:1",shatibiyyah:"1096-1098"},
  {target:"81:24:4",hafs:"81:24:4",shatibiyyah:"1104"},
  {target:"87:16:1",hafs:"87:16:1",shatibiyyah:"1108-1110"},
  {target:"88:11:1",hafs:"88:11:1",shatibiyyah:"1108-1110"},
  {target:"89:19:3",hafs:"89:17:3",shatibiyyah:"1111"},
  {target:"89:20:1",hafs:"89:18:1",shatibiyyah:"1111"},
  {target:"89:21:0",hafs:"89:19:0",shatibiyyah:"1111"},
  {target:"89:22:0",hafs:"89:20:0",shatibiyyah:"1111"},
];
// Al-Sūsī's edition divides the interrogative at the start of 16:48,
// moving the later target word one position relative to al-Dūrī.
export const DOORI_FARSH_WORD_DIFFERENCES:readonly FarshWordDifference[] = [
  {target:"16:48:8",hafs:"16:48:8",shatibiyyah:"811"},
];
export const SOOSI_FARSH_WORD_DIFFERENCES:readonly FarshWordDifference[] = [
  {target:"16:48:9",hafs:"16:48:8",shatibiyyah:"811"},
];

export const ABU_AMR_WORD_DIVISION_DIFFERENCES:readonly WordDivisionDifference[] = [
  {target:["37:17:0","37:17:1"],hafs:["37:17:0"],kind:"division"},
  {target:["40:26:12"],hafs:["40:26:12","40:26:13"],kind:"farsh-and-division",shatibiyyah:"1010-1011"},
  {target:["41:50:5"],hafs:["41:51:5","41:51:6"],kind:"division"},
  {target:["72:16:0","72:16:1"],hafs:["72:16:0"],kind:"division"},
  {target:["73:20:20"],hafs:["73:20:20","73:20:21"],kind:"division"},
];
export const DOORI_WORD_DIVISION_DIFFERENCES:readonly WordDivisionDifference[] = [
  {target:["15:7:0"],hafs:["15:7:0","15:7:1"],kind:"division"},
  {target:["27:20:3"],hafs:["27:20:3","27:20:4"],kind:"division"},
];
export const SOOSI_WORD_DIVISION_DIFFERENCES:readonly WordDivisionDifference[] = [
  {target:["2:76:0","2:76:1"],hafs:["2:77:0"],kind:"division"},
  {target:["12:11:2"],hafs:["12:11:2","12:11:3"],kind:"division"},
  {target:["19:66:0","19:66:1"],hafs:["19:67:0"],kind:"division"},
  {target:["56:51:0","56:51:1"],hafs:["56:48:0"],kind:"division"},
];
