/** Words whose sounds the core still reads otherwise. Each class has its test
 * and its source in qalun-second-reading.test.ts. A word leaves this list when
 * the core reads it right; nothing may join it without a source. */
export const KNOWN_DIFFERENCES: Readonly<Record<string, readonly string[]>> = {
  "a written alif": ["2:235:18", "2:258:19", "2:258:35", "2:260:16", "8:66:13", "8:66:17", "8:67:12", "8:67:15", "12:87:8", "12:87:14",
    "13:31:10", "13:32:20", "18:14:12", "18:24:3", "18:25:5", "24:2:7", "27:21:5", "27:94:2", "37:147:3", "47:5:8", "47:32:7"],
  "a written yāʾ": ["3:144:10", "6:35:21", "21:34:7"],
  "li-ʾahaba": ["19:18:6"],
  "amattanā": ["40:10:3"],
  "masʾūlūn": ["37:24:3"],
  "lākinna": ["18:37:1"],
  "the start of iltaqā": ["3:13:7", "3:155:6", "3:166:4", "8:41:27", "8:45:4"],
};
