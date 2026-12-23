/** Named Warsh–Ḥafṣ word differences. References are sūrah:āyah:zero-based
 * word index in the respective edition. Verse numbering differs in places.
 * Each Shāṭibiyyah line is supported by the al-Wāfī commentary on that line;
 * these references are evidence labels, not instructions to use a different
 * word as a source of letters or vowels. No corpus text is stored here. */
export interface FarshWordDifference {
  readonly target: string;
  readonly hafs: string;
  readonly shatibiyyah: string;
}
export const WARSH_FARSH_WORD_DIFFERENCES: readonly FarshWordDifference[] = [
  { target: "2:57:15", hafs: "2:58:15", shatibiyyah: "456-457" },
  { target: "2:84:48", hafs: "2:85:48", shatibiyyah: "462" },
  { target: "2:131:0", hafs: "2:132:0", shatibiyyah: "486" },
  { target: "2:139:1", hafs: "2:140:1", shatibiyyah: "487" },
  { target: "2:164:17", hafs: "2:165:17", shatibiyyah: "493" },
  { target: "2:258:52", hafs: "2:259:52", shatibiyyah: "522" },
  { target: "2:270:12", hafs: "2:271:12", shatibiyyah: "537" },
  { target: "3:13:14", hafs: "3:13:14", shatibiyyah: "547" },
  { target: "3:56:5", hafs: "3:57:5", shatibiyyah: "558" },
  { target: "3:80:6", hafs: "3:81:6", shatibiyyah: "564-565" },
  { target: "3:82:3", hafs: "3:83:3", shatibiyyah: "564-565" },
  { target: "3:82:13", hafs: "3:83:13", shatibiyyah: "564-565" },
  { target: "3:115:1", hafs: "3:115:1", shatibiyyah: "566" },
  { target: "3:115:5", hafs: "3:115:5", shatibiyyah: "566" },
  { target: "3:157:13", hafs: "3:157:13", shatibiyyah: "575" },
  { target: "3:188:1", hafs: "3:188:1", shatibiyyah: "583-584" },
  { target: "4:13:7", hafs: "4:13:7", shatibiyyah: "592" },
  { target: "4:14:6", hafs: "4:14:6", shatibiyyah: "592" },
  { target: "4:72:8", hafs: "4:73:8", shatibiyyah: "602" },
  { target: "4:151:11", hafs: "4:152:11", shatibiyyah: "611-612" },
  { target: "5:56:4", hafs: "5:54:4", shatibiyyah: "621-622" },
  { target: "6:129:1", hafs: "6:128:1", shatibiyyah: "667" },
  { target: "7:56:4", hafs: "7:57:4", shatibiyyah: "687-689" },
  { target: "7:161:15", hafs: "7:161:15", shatibiyyah: "456-457" },
  { target: "7:186:6", hafs: "7:186:6", shatibiyyah: "708-709" },
  { target: "8:43:7", hafs: "8:42:28", shatibiyyah: "719" },
  { target: "8:60:1", hafs: "8:59:1", shatibiyyah: "720" },
  { target: "8:66:14", hafs: "8:65:14", shatibiyyah: "722-723" },
  { target: "8:67:9", hafs: "8:66:9", shatibiyyah: "722-723" },
  { target: "9:61:3", hafs: "9:61:3", shatibiyyah: "458-459" },
  { target: "9:66:7", hafs: "9:66:7", shatibiyyah: "730-731" },
  { target: "9:66:11", hafs: "9:66:11", shatibiyyah: "730-731" },
  { target: "9:118:16", hafs: "9:117:16", shatibiyyah: "737" },
  { target: "10:5:19", hafs: "10:5:19", shatibiyyah: "742" },
  { target: "10:45:1", hafs: "10:45:1", shatibiyyah: "667" },
  { target: "12:62:1", hafs: "12:62:1", shatibiyyah: "781" },
  { target: "12:109:6", hafs: "12:109:6", shatibiyyah: "783" },
  { target: "12:110:10", hafs: "12:110:10", shatibiyyah: "784" },
  { target: "13:4:12", hafs: "13:4:12", shatibiyyah: "788" },
  { target: "13:19:12", hafs: "13:17:12", shatibiyyah: "795" },
  { target: "15:8:1", hafs: "15:8:1", shatibiyyah: "802-803" },
  { target: "16:20:1", hafs: "16:20:1", shatibiyyah: "808" },
  { target: "16:43:6", hafs: "16:43:6", shatibiyyah: "783" },
  { target: "16:96:7", hafs: "16:96:7", shatibiyyah: "813-814" },
  { target: "17:38:3", hafs: "17:38:3", shatibiyyah: "821" },
  { target: "17:42:6", hafs: "17:42:6", shatibiyyah: "822-824" },
  { target: "17:44:0", hafs: "17:44:0", shatibiyyah: "822-824" },
  { target: "18:35:22", hafs: "18:36:10", shatibiyyah: "839" },
  { target: "19:91:0", hafs: "19:90:0", shatibiyyah: "868-869" },
  { target: "21:7:5", hafs: "21:7:5", shatibiyyah: "783" },
  { target: "21:25:7", hafs: "21:25:7", shatibiyyah: "783" },
  { target: "21:79:4", hafs: "21:80:4", shatibiyyah: "890" },
  { target: "21:88:0", hafs: "21:89:0", shatibiyyah: "553" },
  { target: "22:60:7", hafs: "22:62:7", shatibiyyah: "902" },
  { target: "25:17:1", hafs: "25:17:1", shatibiyyah: "920-921" },
  { target: "25:19:5", hafs: "25:19:5", shatibiyyah: "920-921" },
  { target: "25:48:4", hafs: "25:48:4", shatibiyyah: "687-689" },
  { target: "26:216:0", hafs: "26:217:0", shatibiyyah: "930" },
  { target: "27:25:11", hafs: "27:25:11", shatibiyyah: "937" },
  { target: "27:25:13", hafs: "27:25:13", shatibiyyah: "937" },
  { target: "27:61:11", hafs: "27:59:11", shatibiyyah: "940" },
  { target: "27:65:9", hafs: "27:63:9", shatibiyyah: "687-689" },
  { target: "28:57:13", hafs: "28:57:13", shatibiyyah: "950" },
  { target: "29:42:4", hafs: "29:42:4", shatibiyyah: "954" },
  { target: "30:38:4", hafs: "30:39:4", shatibiyyah: "959" },
  { target: "30:56:2", hafs: "30:57:2", shatibiyyah: "960" },
  { target: "31:29:7", hafs: "31:30:7", shatibiyyah: "902" },
  { target: "33:36:11", hafs: "33:36:11", shatibiyyah: "973-974" },
  { target: "33:53:30", hafs: "33:53:30", shatibiyyah: "458-459" },
  { target: "33:68:7", hafs: "33:68:7", shatibiyyah: "973-974" },
  { target: "34:17:5", hafs: "34:17:5", shatibiyyah: "979" },
  { target: "34:40:1", hafs: "34:40:1", shatibiyyah: "667" },
  { target: "34:40:4", hafs: "34:40:4", shatibiyyah: "667" },
  { target: "36:67:6", hafs: "36:68:6", shatibiyyah: "636-637" },
  { target: "36:69:0", hafs: "36:70:0", shatibiyyah: "992" },
  { target: "37:130:2", hafs: "37:130:2", shatibiyyah: "999-1000" },
  { target: "39:66:7", hafs: "39:69:7", shatibiyyah: "458-459" },
  { target: "40:20:4", hafs: "40:20:4", shatibiyyah: "1010-1011" },
  { target: "40:58:8", hafs: "40:58:12", shatibiyyah: "1012-1014" },
  { target: "41:18:1", hafs: "41:19:1", shatibiyyah: "1016-1017" },
  { target: "42:3:0", hafs: "42:5:0", shatibiyyah: "868-869" },
  { target: "42:23:11", hafs: "42:25:11", shatibiyyah: "1018" },
  { target: "42:28:4", hafs: "42:30:4", shatibiyyah: "1019" },
  { target: "43:18:4", hafs: "43:19:4", shatibiyyah: "1021" },
  { target: "43:89:5", hafs: "43:89:5", shatibiyyah: "1028" },
  { target: "44:42:1", hafs: "44:45:1", shatibiyyah: "1029" },
  { target: "46:11:11", hafs: "46:12:11", shatibiyyah: "992" },
  { target: "46:15:2", hafs: "46:16:2", shatibiyyah: "1034" },
  { target: "46:15:7", hafs: "46:16:7", shatibiyyah: "1034" },
  { target: "46:18:4", hafs: "46:19:4", shatibiyyah: "1035" },
  { target: "46:24:7", hafs: "46:25:7", shatibiyyah: "1036" },
  { target: "48:10:22", hafs: "48:10:22", shatibiyyah: "1041" },
  { target: "48:17:16", hafs: "48:17:16", shatibiyyah: "592" },
  { target: "48:17:24", hafs: "48:17:24", shatibiyyah: "592" },
  { target: "50:30:1", hafs: "50:30:1", shatibiyyah: "1044" },
  { target: "61:14:4", hafs: "61:14:4", shatibiyyah: "1071" },
  { target: "61:14:5", hafs: "61:14:5", shatibiyyah: "1071" },
  { target: "64:9:12", hafs: "64:9:12", shatibiyyah: "592" },
  { target: "64:9:15", hafs: "64:9:15", shatibiyyah: "592" },
  { target: "65:11:20", hafs: "65:11:20", shatibiyyah: "592" },
  { target: "72:17:7", hafs: "72:17:7", shatibiyyah: "1086" },
  { target: "74:55:1", hafs: "74:56:1", shatibiyyah: "1090-1091" },
  { target: "75:36:5", hafs: "75:37:5", shatibiyyah: "1092" },
  { target: "90:20:2", hafs: "90:20:2", shatibiyyah: "1114" },
  { target: "91:15:0", hafs: "91:15:0", shatibiyyah: "1114" },
];

/** Some word divisions are not one-to-one. These records describe spans;
 * they must not be passed to the engine as a one-word source alignment. */
export interface WordDivisionDifference {
  readonly target: readonly string[];
  readonly hafs: readonly string[];
  readonly kind: "division" | "farsh-and-division";
  readonly shatibiyyah?: string;
}
export const WARSH_WORD_DIVISION_DIFFERENCES: readonly WordDivisionDifference[] = [
  { target: ["15:7:0"], hafs: ["15:7:0", "15:7:1"], kind: "division" },
  { target: ["37:17:0", "37:17:1"], hafs: ["37:17:0"], kind: "division" },
  { target: ["40:26:12"], hafs: ["40:26:12", "40:26:13"], kind: "farsh-and-division", shatibiyyah: "1010-1011" },
  { target: ["41:50:5"], hafs: ["41:51:5", "41:51:6"], kind: "division" },
  { target: ["72:16:0", "72:16:1"], hafs: ["72:16:0"], kind: "division" },
];

/** Non-farsh lexical correspondence gaps. These names describe why the
 * matcher does not accept the pair; they are not tajwīd rule predicates. */
export const WARSH_ORTHOGRAPHIC_GAPS = [
  { target: "7:136:12", hafs: "7:137:12", kind: "final-tāʾ spelling" },
  { target: "33:53:29", hafs: "33:53:29", kind: "first-radical hamzah replacement", shatibiyyah: "214-215" },
  { target: "39:66:6", hafs: "39:69:6", kind: "additional written alif", shatibiyyah: "447-448" },
] as const;
