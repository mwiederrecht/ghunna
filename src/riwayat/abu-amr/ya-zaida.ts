import { agrees, differ, reads, type WordReading } from "./word-readings.js";

/** The added yas (420 to 441): not written in the copies, read by Abu Amr in
 * connection and dropped at a stop (422). Rows that agree with Hafs are the
 * yas named for other readers, or a ya that both read. */
export const ADDED_YAS: readonly WordReading[] = [
  reads("423", "يَسۡرِ", "يَسۡرِي", "89:4:2"),
  reads("423", "ٱلدَّاعِ", "ٱلدَّاعِي", "54:8:2"),
  reads("423", "ٱلۡجَوَارِ", "ٱلۡجَوَارِي", "42:30:2"),
  reads("423", "ٱلۡمُنَادِ", "ٱلۡمُنَادِي", "50:41:3"),
  reads("423", "يَهۡدِيَنِ", "يَهۡدِيَنِي", "18:24:11"),
  reads("423", "يُؤۡتِيَنِ", "يُؤۡتِيَنِي", "18:39:3"),
  reads("423", "تُعَلِّمَنِ", "تُعَلِّمَنِي", "18:65:7"),
  reads("424", "أَخَّرۡتَنِ", "أَخَّرۡتَنِي", "17:62:7"),
  reads("424", "تَتَّبِعَنِ", "تَتَّبِعَنِي", "20:91:8"),
  reads("424", "نَبۡغِ", "نَبۡغِي", "18:63:4"),
  reads("424", "يَأۡتِ", "يَأۡتِي", "11:105:1"),
  reads("425", "دُعَاءِ", "دُعَاءِي", "14:42:8"),
  reads("425", "ٱتَّبِعُونِ", "ٱتَّبِعُونِي", "40:38:4"),
  reads("426", "تَرَنِ", "تَرَنِي", "18:38:13"),
  reads("426", "أَتُمِدُّونَنِ", "أَتُمِدُّونَنِي", "27:37:4"),
  reads("426", "ٱلدَّاعِ", "ٱلدَّاعِي", "54:6:4"),
  reads("428", "أَكۡرَمَنِ", ["أَكۡرَمَنِ", "أَكۡرَمَنِي"], "89:16:2"),
  reads("428", "أَهَانَنِ", ["أَهَانَنِ", "أَهَانَنِي"], "89:18:2"),
  reads("430", "كَٱلۡجَوَابِ", "كَٱلۡجَوَابِي", "34:13:8"),
  reads("430", "وَٱلۡبَادِ", "وَٱلۡبَادِي", "22:23:15"),
  reads("430", "ٱلۡمُهۡتَدِ", "ٱلۡمُهۡتَدِي", "17:97:4 18:17:26"),
  reads("431", "ٱتَّبَعَنِ", "ٱتَّبَعَنِي", "3:20:7"),
  reads("431", "كِيدُونِ", "كِيدُونِي", "7:195:23"),
  reads("432", "تُؤۡتُونِ", "تُؤۡتُونِي", "12:66:5"),
  reads("432,760", "تَسۡأَلۡنِ", "تَسۡأَلۡنِي", "11:46:11"),
  reads("433", "تُخۡزُونِ", "تُخۡزُونِي", "11:77:19"),
  reads("433", "أَشۡرَكۡتُمُونِ", "أَشۡرَكۡتُمُونِي", "14:25:36"),
  reads("433", "هَدَانِ", "هَدَانِي", "6:81:7"),
  reads("433", "وَٱتَّقُونِ", "وَٱتَّقُونِي", "2:196:26"),
  reads("433", "وَٱخۡشَوۡنِ", "وَٱخۡشَوۡنِي", "5:46:26"),
  reads("434", "وَخَافُونِ", "وَخَافُونِي", "3:175:7"),
  reads("436", "ٱلدَّاعِ", "ٱلدَّاعِي", "2:185:8"),
  reads("436", "دَعَانِ", "دَعَانِي", "2:185:10"),
  reads("439", "وَتَّبِعُونِ", "وَتَّبِعُونِي", "43:61:6"),
  reads("418", "يَاعِبَادِ", "يَاعِبَادِي", "43:68:0", "The still ya also stays at a stop."),
  differ("439", "عِبَادِ", "عِبَادِ", ["عِبَادِ", "عِبَادِيَ"], "39:16:11", "Al-Shatibiyyah and al-Taysir give al-Susi an open ya, still at a stop; al-Wafi, after al-Nashr, holds him to reading without it by this way."),
  agrees("429", "ءَاتَانِيَ", "27:37:7", "At a stop with a still ya or without it."),
  agrees("440,760", "تَسۡأَلۡنِي", "18:69:4", "The ya is written and stays in both states."),
  agrees("435", "ٱلۡمُتَعَالِ", "13:10:4"),
  agrees("435", "ٱلتَّلَاقِ", "40:14:15"),
  agrees("435", "ٱلتَّنَادِ", "40:32:5"),
  agrees("427", "بِٱلۡوَادِ", "89:9:4"),
  agrees("434", "يَتَّقِ", "12:90:15"),
  agrees("437", "نَذِيرِ", "67:17:11"),
  agrees("437", "لَتُرۡدِينِ", "37:56:4"),
  agrees("437", "تَرۡجُمُونِ", "44:19:5"),
  agrees("437", "فَٱعۡتَزِلُونِ", "44:20:4"),
  agrees("437", "وَنُذُرِ", "54:16:3 54:18:5 54:21:3 54:30:3 54:37:8 54:39:2"),
  agrees("438", "وَعِيدِ", "14:17:9 50:14:8 50:45:12"),
  agrees("438", "يُنۡقِذُونِ", "36:22:14"),
  agrees("438", "يُكَذِّبُونِ", "28:34:13"),
  agrees("438", "نَكِيرِ", "22:42:10 34:45:13 35:26:6 67:18:7"),
];

/** What a stop does to a word of this table. */
export function addedYaAtStop(row: WordReading, transmitter: "duri" | "susi"): readonly ("with-still-ya" | "without-ya")[] {
  if (!ADDED_YAS.includes(row)) throw new RangeError("not an added ya");
  if (row.lines[0] === 418 || row.lines[0] === 440) return ["with-still-ya"];
  if (row.lines[0] === 429) return ["with-still-ya", "without-ya"];
  // Read by the disputed way, the ya of fa-bashshir ibadi is still at a stop (439).
  if (row.lines[0] === 439 && row.hafs === "عِبَادِ" && transmitter === "susi") return ["without-ya", "with-still-ya"];
  return ["without-ya"];
}
