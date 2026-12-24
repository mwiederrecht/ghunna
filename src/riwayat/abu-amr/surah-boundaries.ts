/** Al-Shāṭibiyyah 100–107 with al-Wāfī and Ghayth al-Nafʿ vol. 1 p. 34.
 * Sūrah numbers determine ordering; sound-level effects belong to the reader. */
export type JoinOption =
  | { kind: "sakt" | "wasl" | "stop"; basmala: false }
  | { kind: "basmala"; beforeBasmala: "stop" | "wasl"; afterBasmala: "stop" | "wasl" };
export type SurahJoinResult =
  | { kind: "reading"; options: readonly JoinOption[]; lines: readonly number[]; note?: string }
  | { kind: "partial"; options: readonly JoinOption[]; unresolved: readonly string[]; lines: readonly number[] }
  | { kind: "undecided"; reason: string; lines: readonly number[] };
const basmala: readonly JoinOption[] = [
  { kind: "basmala", beforeBasmala: "stop", afterBasmala: "stop" },
  { kind: "basmala", beforeBasmala: "stop", afterBasmala: "wasl" },
  { kind: "basmala", beforeBasmala: "wasl", afterBasmala: "wasl" },
];
const valid = (surah: number) => Number.isInteger(surah) && surah >= 1 && surah <= 114;

/** Both transmitters share these choices. A bare stop followed by a fresh
 * surah start entails the applicable start rule; it is not an unlisted
 * fourth basmala combination. */
export function surahJoin(fromSurah: number, toSurah: number): SurahJoinResult {
  if (!valid(fromSurah) || !valid(toSurah)) throw new RangeError("surah must be in 1–114");
  if (toSurah === 9 && fromSurah !== 9) return { kind: "reading", options: [
    { kind: "stop", basmala: false }, { kind: "sakt", basmala: false }, { kind: "wasl", basmala: false },
  ], lines: [105, 107], note: "Ghayth al-Nafʿ vol. 1 p. 34 extends these three ways to a join into Bara'a from another surah as well as al-Anfal." };
  if (toSurah === 9) return { kind: "partial", options: [{ kind: "stop", basmala: false }],
    unresolved: ["sakt", "wasl"], lines: [102, 105, 106, 107] };
  if (toSurah <= fromSurah) return { kind: "reading", options: basmala, lines: [102, 107] };
  const fourZahra = [[74, 75], [82, 83], [89, 90], [103, 104]].some(([a, b]) => fromSurah === a && toSurah === b);
  return { kind: "reading", options: [{ kind: "sakt", basmala: false }, { kind: "wasl", basmala: false }, ...basmala],
    lines: [100, 101, 102, 103, 104, 107], ...(fourZahra ? { note: "Al-Wafi prefers the ordinary rule; it also reports an older preference to distinguish the four Zahra boundaries." } : {}) };
}

/** A new start, either at the beginning or within a surah. */
export function surahStart(surah: number, atBeginning: boolean): {
  readings: readonly ("basmala" | "without-basmala")[]; lines: readonly number[]; note?: string;
} {
  if (!valid(surah)) throw new RangeError("surah must be in 1–114");
  if (atBeginning) return { readings: [surah === 9 ? "without-basmala" : "basmala"], lines: [105, 106] };
  return { readings: ["basmala", "without-basmala"], lines: [106], ...(surah === 9 ? {
    note: "Al-Wafi permits either choice in the interior of Bara'a and reports a minority who omit the basmala there.",
  } : {}) };
}
