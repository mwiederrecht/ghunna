/** The possessive ya (387 to 419) as Abu Amr reads it.
 *
 * The ya is open or still by the sound that follows it, with named
 * exceptions. At a stop it is always still. Words are given as `sounds`
 * writes them, without prefixes that do not change the answer. */
export type YaBefore = "hamza-fatha" | "hamza-kasra" | "hamza-damma" | "article" | "connecting-hamza" | "other" | "stop";
export interface YaReading { readonly ya: "open" | "still"; readonly lines: readonly number[] }

interface Exception { readonly word: RegExp; readonly lines: readonly number[]; readonly surah?: number }

/** Still before a hamza with fatha, against the rule of 390. The first four
 * are still for all seven readers. */
export const STILL_BEFORE_FATHA: readonly Exception[] = [
  { word: /^ʾar[iə]?nī$/u, lines: [391] },
  { word: /^taftinnī$/u, lines: [391] },
  { word: /^fattabiʿnī$/u, lines: [391] },
  { word: /^watarḥamnī$/u, lines: [391] },
  { word: /^(?:ḏarūnī|dʿūnī|faḏkurūnī|ʾawziʿnī)$/u, lines: [392] },
  { word: /^(?:liyabluwanī|sabīlī)$/u, lines: [393] },
  { word: /^faṭaranī$/u, lines: [396] },
  { word: /^(?:la)?(?:yaḥzununī|ʾataʿidāninī|ḥašartanī|taʾmurūnnī)$/u, lines: [397] },
];

/** Still before a hamza with kasra, against the rule of 400. */
export const STILL_BEFORE_KASRA: readonly Exception[] = [
  { word: /^(?:banātī|ʾanṣārī|biʿibādī|laʿnatī|satajidunī)$/u, lines: [401] },
  { word: /^(?:ʾiḫwatī|warusulī)$/u, lines: [402] },
  { word: /^(?:yuṣaddiqnī|(?:fa)?ʾanẓirnī|ʾaḫḫartanī)$/u, lines: [404] },
  { word: /^(?:ḏurriyyatī|(?:wa)?[yt]adʿūnanī)$/u, lines: [405] },
];

/** The words that carry a possessive ya wherever the readers have something
 * to say about it: the names in 390 to 419 with al-Wafi, and the open yas
 * all seven share before the article. A ya that is a radical, a plural or
 * the feminine of a verb is not among them (387, 388). */
const POSSESSIVE = new RegExp("^(?!layāl)(?:wa|fa|bi|ka|li|la|ʾa|yā)*(?:" + [
  "ʾinn", "ʾann", "ʾinnan", "lākinn", "laʿall", "laytan", "minn", "ʿann", "l", "b", "maʿ", "mā ?l", "ʿind", "baʿd", "dūn", "taḥt", "warāʾ",
  "rabb", "nafs", "ʾajr", "nuṣḥ", "ḍayf", "tawfīq", "šiqāq", "rahṭ", "maṯwāy", "ʾābāʾ", "ruʾyāy", "ʾab", "ʾumm", "ʾaḫ", "ʾiḫwat", "ḥuzn", "ʿibād", "ḏikr",
  "ʿayn", "r(?:aʾ|ā)s", "ʾamr", "duʿāʾ", "yad", "sabīl", "banāt", "ʾanṣār", "laʿnat", "rusul", "ḏurriyyat", "ʿahd", "ʿaḏāb", "wajh", "bayt", "qawm", "maḥyāy",
  "mamāt", "ʾāyāt", "niʿmat", "šurakāʾ", "ḥasb", "ʾar[iə]?n", "ʾarān", "taftinn", "ttabiʿn", "tarḥamn", "ḏarūn", "dʿūn", "ḏkurūn", "ʾawziʿn", "liyabluwan",
  "faṭaran", "yaḥzunun", "ʾataʿidānin", "ḥašartan", "taʾmurūnn", "satajidun", "yuṣaddiqn", "ʾanẓirn", "ʾaḫḫartan", "yadʿūnan", "tadʿūnan", "ʾātūn",
  "ʾātān", "ʾahlakan", "massan", "ʾarādan", "balaġan", "jāʾan", "nabbaʾan",
].join("|") + ")(?:ī|iya|a)$", "u");
export const isPossessiveYa = (word: string): boolean => /(?:ī|iya|āya)$/u.test(word) && POSSESSIVE.test(word);

export function possessiveYa(word: string, before: YaBefore): YaReading {
  const still = word.replace(/iya$/u, "ī").replace(/āya$/u, "āy");
  const open = (...lines: number[]): YaReading => ({ ya: "open", lines });
  const closed = (lines: readonly number[]): YaReading => ({ ya: "still", lines });
  switch (before) {
    case "stop": return closed([387, 388]);
    case "hamza-fatha": {
      const x = STILL_BEFORE_FATHA.find(e => e.word.test(still));
      return x ? closed(x.lines) : open(390);
    }
    case "hamza-kasra": {
      const x = STILL_BEFORE_KASRA.find(e => e.word.test(still));
      return x ? closed(x.lines) : open(400);
    }
    case "hamza-damma": return closed([405, 406]);
    // A call to "my servants" keeps the ya still, so it drops in connection.
    case "article": return /^yāʿibādī$/u.test(still) ? closed([407, 408]) : open(407);
    case "connecting-hamza": return open(411, 412);
    // 413: open in mahyaya for everyone but Nafi; 419: open in Ya Sin 22.
    case "other": return /^wamaḥyāy$/u.test(still) || /āy$/u.test(still) ? open(413)
      : /^wamā ?lī$/u.test(still) ? open(419) : closed([413, 414, 415, 416, 417, 418]);
  }
}

/** The lines of the farsh that list the possessive yas of a surah. The rule
 * above gives every reading they contain. */
export const YA_LINES_BY_SURAH: Readonly<Record<number, readonly number[]>> = {
  2: [545], 3: [586], 5: [631], 6: [679, 680], 7: [713], 8: [724], 9: [737], 10: [754], 11: [770, 771], 12: [785, 786],
  14: [801], 15: [807], 17: [829], 18: [859], 19: [870], 20: [885, 886], 21: [892], 22: [902], 23: [911], 25: [926],
  26: [931], 27: [944], 28: [951], 29: [957], 31: [], 34: [983], 36: [992], 37: [1000], 38: [1004], 39: [1009],
  40: [1013, 1014], 41: [1017], 43: [1029], 44: [1030], 46: [1037], 58: [1067], 59: [1068], 61: [1072], 67: [1077],
  71: [1084], 72: [1087], 89: [1112], 109: [1119],
};
