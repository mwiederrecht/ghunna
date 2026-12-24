/** The two chapters on the yāʾ, one table each for all readers. A place is
 * the word of the aligned lexical text (sūrah:āyah:word in the Kūfan count),
 * so every recitation finds its own word through the alignment. */

/** One letter for each transmitter:
 * Q Qālūn, W Warsh; Z al-Bazzī, P Qunbul; D al-Dūrī, S al-Sūsī;
 * H Hishām, N Ibn Dhakwān; B Shuʿbah, F Ḥafṣ; M Ḥamzah; R al-Kisāʾī. */
export type Transmitter = "Q" | "W" | "Z" | "P" | "D" | "S" | "H" | "N" | "B" | "F" | "M" | "R";
const ALL = "QWZPDSHNBFMR", SAMA = "QWZPDS", HIRMI = "QWZP", HAQQ = "ZPDS", NAFI = "QW", ABU_AMR = "DS";

export interface YaRow {
  readonly lines: readonly number[];
  readonly places: readonly string[];
  /** Who opens the yāʾ with fatḥah in connection; the others leave it sākin. */
  readonly open: string;
  /** Who transmits both ways (al-Wāfī says which is read). */
  readonly both?: string;
}
const row = (lines: readonly number[], open: string, places: string, both?: string): YaRow =>
  ({ lines, open, places: places.split(/\s+/u), ...(both ? { both } : {}) });

/** Yāʾ al-iḍāfah, 387–419: the 212 disputed places, in the poem's classes. */
export const YA_IDAFAH: Readonly<Record<"fatha" | "kasra" | "damma" | "article" | "wasl" | "other", readonly YaRow[]>> = {
  // Ninety-nine before a hamzah with fatḥah.
  fatha: [
    row([390, 391], SAMA, `2:30:23 2:33:11 3:49:10 5:28:11 5:116:19 6:15:1 6:74:8 7:59:14 7:150:11 8:48:25 8:48:30 10:15:19 10:15:31 11:3:19
      11:26:5 11:46:17 11:47:2 11:84:20 11:89:3 12:23:16 12:36:7 12:36:13 12:43:2 12:69:8 12:80:29 12:96:13 14:37:1 15:49:1 15:49:2 15:89:1
      18:22:15 18:38:6 18:40:1 18:42:17 19:18:1 19:45:1 20:10:6 20:12:0 20:14:0 26:12:2 26:135:0 26:188:1 27:7:4 28:22:6 28:29:14 28:30:14
      28:34:10 28:37:2 28:85:9 36:25:0 37:102:6 37:102:10 38:32:1 39:13:1 40:26:7 40:30:4 40:32:1 44:19:5 46:21:19 59:16:12 71:9:1 72:25:9
      89:15:9 89:16:8`),
    row([392], "ZP", "2:152:0 40:26:2 40:60:2"),
    row([392], "WZ", "27:19:6 46:15:22"),
    row([393], NAFI, "12:108:2 27:40:23"),
    row([393, 394, 395], NAFI + ABU_AMR, "3:41:3 11:78:21 12:36:6 12:36:12 12:80:28 18:102:7 19:10:3 20:26:1"),
    row([395, 396], NAFI + ABU_AMR + "Z", "11:29:18 11:84:17 43:51:14 46:23:9"),
    row([396], NAFI + "Z", "11:51:10"),
    row([397], HIRMI, "12:13:2 20:125:3 39:64:3 46:17:5"),
    row([398], SAMA + "N", "11:92:2"),
    row([398], SAMA + "H", "40:41:2"),
    row([398], SAMA + "HN", "12:46:16 20:10:9 23:100:0 28:29:17 28:38:18 40:36:6"),
    row([398, 399], SAMA + "HNF", "9:83:11 67:28:6"),
    row([399], NAFI + ABU_AMR + "P", "28:78:5", "ZP"),
  ],
  // Fifty-two before a hamzah with kasrah.
  kasra: [
    row([400], NAFI + ABU_AMR, `2:249:18 3:35:13 6:161:3 10:15:24 10:53:5 11:10:9 11:31:27 11:34:2 12:37:14 12:53:2 12:53:10 12:98:4 12:100:20
      17:100:6 19:47:5 20:14:10 20:39:21 20:94:6 21:29:3 26:77:2 26:86:1 29:26:7 34:50:12 36:24:0 38:35:11 40:44:5 41:50:18`),
    row([401], NAFI, "3:52:7 15:71:2 18:69:1 26:52:5 28:27:23 37:102:20 38:78:2 61:14:13"),
    row([402], "W", "12:100:36"),
    row([402], NAFI + ABU_AMR + "F", "5:28:8"),
    row([402], NAFI + "HN", "58:21:4"),
    row([403], NAFI + ABU_AMR + "HNF", "5:116:10 10:72:7 11:29:6 11:51:6 26:109:6 26:127:6 26:145:6 26:164:6 26:180:6 34:47:8"),
    row([403], SAMA + "HN", "12:38:2 71:6:2"),
    row([404], NAFI + ABU_AMR + "HN", "11:88:28 12:86:4"),
  ],
  // Ten before a hamzah with ḍammah.
  damma: [row([405, 406], NAFI, "3:36:17 5:29:0 5:115:9 6:14:13 7:156:12 11:54:8 12:59:11 27:29:3 28:27:1 39:11:1")],
  // Fourteen before the article.
  article: [
    row([407, 409], "QWZPDSHNBR", "2:124:17"),
    row([407, 408, 409], "QWZPDSBF", "14:31:1"),
    row([407, 408, 409], "QWZPHNBF", "29:56:0 39:53:1"),
    row([407, 408, 409], "QWZPDSBFR", "7:146:2"),
    row([407, 409, 410], "QWZPDSHNBFR", "2:258:15 7:33:3 19:30:4 21:83:5 21:105:10 34:13:17 38:41:7 39:38:16 67:28:3"),
  ],
  // Seven before another connecting hamzah.
  wasl: [
    row([411], HAQQ, "7:144:2 20:30:1"),
    row([411], ABU_AMR, "25:27:6"),
    row([412], SAMA, "20:41:1 20:42:7"),
    row([412], NAFI + ABU_AMR + "Z", "25:30:4"),
    row([412], SAMA + "B", "61:6:21"),
  ],
  // Thirty before other letters.
  other: [
    row([413], "ZPDSHNBFMR", "6:162:4", "W"),
    row([414], NAFI + "HNF", "3:20:4 6:79:2"),
    row([414], "HF", "71:28:6"),
    row([414], NAFI + "HF", "2:125:17 22:26:11"),
    row([415], "ZP", "19:5:4 41:47:21"),
    row([415], NAFI + "HF", "109:6:2", "Z"),
    row([416], NAFI, "6:162:5"),
    row([416], "HN", "6:153:2 29:56:4"),
    row([416], "ZPHBFR", "27:20:4"),
    row([417], "F", "7:105:15 9:83:15 14:22:14 18:67:4 18:72:6 18:75:7 21:24:11 26:62:3 28:34:7 38:23:7 38:69:2"),
    row([417], "WF", "26:118:6"),
    row([418], "W", "2:186:14 44:21:3"),
    row([418], "B", "43:68:0"),
    row([419], "WF", "20:18:9"),
    row([419], "QWZPDSHNBFR", "36:22:1"),
  ],
};
/** Places before qaṭʿ that the poem names as sākin for everyone. */
export const YA_IDAFAH_AGREED: readonly YaRow[] = [
  row([391], "", "7:143:8 9:49:6 11:47:15 19:43:9"),
  row([404, 405], "", "7:14:1 12:33:6 15:36:2 28:34:9 38:79:2 40:41:6 40:43:3 46:15:38 63:10:13"),
  row([406], "", "2:40:8 18:96:15"),
];

export interface ExtraYaRow {
  readonly lines: readonly number[];
  readonly places: readonly string[];
  /** Who sounds the unwritten yāʾ in connection only, and who in both states. */
  readonly joined: string;
  readonly always: string;
  /** Who also has the other way in connection. The way named first in
   * `joined` or its absence there is the one al-Wāfī has read. */
  readonly both?: string;
  /** Who opens it with fatḥah in connection instead of a long vowel. */
  readonly open?: string;
  /** Who has two ways at a stop. */
  readonly stops?: string;
}
const extra = (lines: readonly number[], joined: string, always: string, places: string, more: Partial<ExtraYaRow> = {}): ExtraYaRow =>
  ({ lines, joined, always, places: places.split(/\s+/u), ...more });

/** Yāʾāt al-zawāʾid, 420–441: sixty-two. Ibn Kathīr sounds his in both
 * states; Nāfiʿ, Abū ʿAmr, Ḥamzah and al-Kisāʾī in connection (421–422). */
export const YA_ZAWAID: readonly ExtraYaRow[] = [
  extra([423, 424], NAFI + ABU_AMR, "ZP", "89:4:2 54:8:2 42:32:2 50:41:3 18:24:11 18:40:3 18:66:7 17:62:7 20:93:1"),
  extra([424, 425], NAFI + ABU_AMR + "R", "ZP", "18:64:4 11:105:1"),
  extra([425], "WDSM", "Z", "14:40:8"),
  extra([425, 426], "QDS", "ZP", "40:38:4 18:39:13"),
  extra([421, 426], NAFI + ABU_AMR, "ZPM", "27:36:4"),
  extra([426], "WDS", "Z", "54:6:4"),
  extra([427], "W", "ZP", "89:9:4", { stops: "P" }),
  extra([428], NAFI + ABU_AMR, "Z", "89:15:10 89:16:9", { both: ABU_AMR }),
  extra([429], "", "", "27:36:7", { open: NAFI + ABU_AMR + "F", stops: "QDSF" }),
  extra([430], "WDS", "ZP", "34:13:8 22:25:15"),
  extra([430, 431], NAFI + ABU_AMR, "", "17:97:4 18:17:26 3:20:7"),
  extra([431, 432], "DS", "H", "7:195:23", { both: "H", stops: "H" }),
  extra([432], "DS", "ZP", "12:66:5"),
  extra([432], "WDS", "", "11:46:11"),
  extra([433, 434], "DS", "", "11:78:19 14:22:36 6:80:7 2:197:26 5:44:26 3:175:7"),
  extra([434], "", "P", "12:90:15"),
  extra([435], "", "ZP", "13:9:4"),
  extra([435], "W", "ZP", "40:15:15 40:32:5", { both: "Q" }),
  extra([436], "WDS", "", "2:186:8 2:186:10", { both: "Q" }),
  extra([437, 438], "W", "", `67:17:11 37:56:4 44:20:5 44:21:4 54:16:3 54:18:5 54:21:3 54:30:3 54:37:8 54:39:2 14:14:9 50:14:8 50:45:12
    36:23:14 28:34:13 22:44:10 34:45:13 35:26:6 67:18:7`),
  // The poem opens it for al-Sūsī; al-Wāfī, after al-Nashr, holds him to leave it out.
  extra([439], "", "S", "39:17:11", { open: "S", both: "S", stops: "S" }),
  extra([439], "DS", "", "43:61:6"),
  extra([441], "", "P", "12:12:3", { both: "P" }),
];

export type YaIdafahPlace = { readonly row: YaRow; readonly disputed: boolean };
const index = <T>(rows: readonly T[], places: (row: T) => readonly string[]) =>
  new Map(rows.flatMap((entry) => places(entry).map((place) => [place, entry] as const)));
const idafah = index(Object.values(YA_IDAFAH).flat(), (entry) => entry.places), agreed = index(YA_IDAFAH_AGREED, (entry) => entry.places);
const zawaid = index(YA_ZAWAID, (entry) => entry.places);

export const yaIdafahAt = (place: string): YaRow | undefined => idafah.get(place) ?? agreed.get(place);
export const extraYaAt = (place: string): ExtraYaRow | undefined => zawaid.get(place);
export const ALL_TRANSMITTERS = [...ALL] as readonly Transmitter[];
