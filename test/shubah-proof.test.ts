import { describe, expect, it } from "vitest";
import { YA_IDAFAH, YA_ZAWAID } from "../src/riwayat/common/ya-tables.js";
import { byPlace, derive, TABLE } from "./shubah-derivation.js";
import { INCLINED, sounds } from "./shubah-sounds.js";
import { corpusPresent, rows } from "./shubah-text.js";

/** Words the printed text gives by the second of two readings. */
const SECOND_WAY = ["6:109:16", "58:11:15", "58:11:16"];

describe.skipIf(!corpusPresent)("Shuʿbah beside Ḥafṣ, word by word", () => {
  const read = corpusPresent ? rows().map((row) => ({ row, derived: derive(row) })) : [];

  it("derives every word of the printed text from the tables and rules", () => {
    expect(read.length).toBe(77432);
    const left = read.filter(({ row, derived }) => !derived.options.includes(row.shubah.sounds));
    expect(left.map(({ row, derived }) => `${row.at} ${row.shubah.raw} ${row.shubah.sounds} ${derived.options}`)).toEqual([]);
  });
  it("needs every place of every row: the print shows it, or the note says why it cannot", () => {
    const idle = read.filter(({ row, derived }) => derived.row && row.hafs.sounds === row.shubah.sounds).map(({ row }) => row.at);
    // The print follows the second reading here, which is that of Ḥafṣ.
    expect(idle).toEqual(["6:109:16"]);
    const seen = new Set(read.map(({ row }) => row.at));
    expect([...byPlace.keys()].filter((place) => !seen.has(place))).toEqual([]);
  });
  it("cites a line for every word in which the two texts differ, and only there", () => {
    const wrong = read.filter(({ row, derived }) => (row.hafs.sounds !== row.shubah.sounds) !== (derived.lines.length > 0)).map(({ row }) => row.at);
    expect(wrong).toEqual(["6:109:16"]);
  });
  it("prints the preferred reading, except in three words", () => {
    const second = read.filter(({ row, derived }) => derived.options.length > 1 && derived.options[0] !== row.shubah.sounds).map(({ row }) => row.at);
    // In niʿimmā the print has a sukūn, for which no reduced vowel can be shown.
    expect(second).toEqual(["2:271:3", "4:58:17", ...SECOND_WAY]);
  });
  it("inclines exactly the letters that the print marks", () => {
    const marks = (letters: (typeof read)[number]["row"]["shubah"]["letters"]) => letters.flatMap((l, i) => l.hints.includes(INCLINED) ? [i] : []);
    let count = 0;
    for (const { row, derived } of read) {
      const printed = marks(row.shubah.letters);
      count += printed.length;
      const ruled = derived.inclined.map(({ letter }) => {
        let at = letter;
        while (at > 0 && [0x0627, 0x0649, 0x0670].includes(row.shubah.letters[at]!.base)) at--;
        return at;
      });
      expect(ruled.sort(), row.at).toEqual(printed);
    }
    expect(count).toBe(79);
  });
  it("finds in every open or still yāʾ of the two chapters what the poem gives him", () => {
    const places = new Set(read.map(({ row }) => row.at));
    for (const row of Object.values(YA_IDAFAH).flat()) for (const place of row.places) expect(places.has(place), place).toBe(true);
    // Shuʿbah opens the yāʾ against Ḥafṣ in three places and leaves it still in 32.
    const all = Object.values(YA_IDAFAH).flat(), differ = (his: boolean) => all.filter((r) => r.open.includes("B") === his && r.open.includes("F") !== his).flatMap((r) => r.places);
    expect(differ(true)).toEqual(["2:124:17", "61:6:21", "43:68:0"]);
    expect(differ(false)).toHaveLength(32);
    expect(YA_ZAWAID.filter((r) => [r.joined, r.always, r.open ?? "", r.stops ?? ""].some((who) => who.includes("B")))).toEqual([]);
  });
  it("merges between two words exactly where the doubled first letter shows it", () => {
    // The rule looks at the last sound of his reading and at the next letter.
    const into: Record<string, string> = { n: "nmlr", t: "td\u1e6d", d: "dt", "\u1e0f": "\u1e0f\u1e93", l: "lr", "\u1e6f": "\u1e6f\u1e0f", b: "bm" };
    let merged = 0;
    const wrong = read.flatMap(({ row, derived }, i) => {
      const next = read[i + 1];
      if (row.verseEnd || !next) return [];
      const last = derived.options[0]!.at(-1)!, first = next.derived.options[0]![0]!;
      const merges = !/[aiu\u0101\u012b\u016be\u0113_]/u.test(last) && (into[last] ?? last).includes(first);
      if (merges) merged++;
      return merges === next.row.shubah.letters[0]!.shadda ? [] : [`${next.row.at} ${row.shubah.raw} ${next.row.shubah.raw}`];
    });
    expect(wrong).toEqual([]);
    expect(merged).toBeGreaterThan(3000);
  });
  it("leaves no other sign of the print without a reason", () => {
    const signs = (raw: string) => raw.replace(/[^\u06dc\u06e0\u06e2\u06e8\u06ea\u06ec\u06df]/gu, "");
    const other = read.filter(({ row }) => signs(row.hafs.raw) !== signs(row.shubah.raw) && row.hafs.sounds === row.shubah.sounds).map(({ row }) => row.at);
    // Three of the four light pauses of Ḥafṣ; the fourth changes ʿiwajan.
    expect(other).toEqual(["36:52:5", "75:27:1", "83:14:1"]);
  });
});

it("spells every table word so that it is read back as it was meant", () => {
  for (const row of TABLE) for (const word of [row.hafs, ...row.shubah]) {
    expect(sounds(word), word).toMatch(/^[ʾbtṯjḥḫdḏrzsšṣḍṭẓʿġfqklmnhwyaiuāīū°_]+$/u);
    expect(sounds(word), word).not.toMatch(/[aiuāīū]{2}/u);
  }
});
