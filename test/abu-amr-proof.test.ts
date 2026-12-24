import { describe, expect, it } from "vitest";
import { ADDED_YAS } from "../src/riwayat/abu-amr/ya-zaida.js";
import { YA_LINES_BY_SURAH } from "../src/riwayat/abu-amr/ya-idafa.js";
import { smallIdgham, type SmallIdghamCase } from "../src/riwayat/abu-amr/small-idgham.js";
import { sounds } from "../src/riwayat/abu-amr/sounds.js";
import type { Transmitter } from "../src/riwayat/abu-amr/word-readings.js";
import { derive, joinWords, TABLE, type Derived } from "./abu-amr-derivation.js";
import { alignedTexts, corpusPresent, type Token } from "./abu-amr-text.js";

/** The same sounds behind two ways of writing them: words written together,
 * a nun that has merged into lam, the glide of huwa before a merger. */
const written = (s: string) => s.replace(/an l/gu, "all").replace(/ /gu, "").replace(/uw$/u, "ū").replace(/iy$/u, "ī");
/** The texts print one sign for every changed hamza, whether it is softened
 * or turned to ya or waw. The rule says which. */
function shows(print: string, reading: string): boolean {
  const p = written(print), r = written(reading);
  return p === r || p.includes("°") && new RegExp("^" + p.split(/°[aiuā]/u).join("[°yw][aiuāīū]") + "$", "u").test(r);
}
const text = (d: Derived, t: Transmitter) => d.row[t].map(x => x.sounds).join(" ");
const at = (d: Derived) => d.row.duri[0]!.at.join(":");

/** Places where the printed text of al-Susi goes against the sources. */
const MISPRINTS: Record<string, string> = {
  "7:143:10": "ilayka qala is printed merged. The kaf follows a still letter (140), and al-Taysir and al-Nashr I 293 name ilayka among the words that are not merged.",
  "14:38:4": "min al-nas is printed without the vowel of mina, though the next letter is still (118).",
  "36:26:1": "ghafara li keeps its fatha although the lam is doubled. Al-Ghayth lists it in Ya Sin, and 150 merges a ra after a moving letter.",
};

describe.skipIf(!corpusPresent)("Abu Amr beside Hafs, word by word", () => {
  const read = { duri: corpusPresent ? derive("duri") : undefined, susi: corpusPresent ? derive("susi") : undefined };

  it.each(["duri", "susi"] as const)("derives every word of the printed text of %s from the tables and rules", t => {
    const { words } = read[t]!;
    expect(words.length).toBeGreaterThan(77400);
    const left = words.filter(d => !d.options.some(o => shows(text(d, t), o)));
    expect(left.map(at)).toEqual(t === "duri" ? [] : Object.keys(MISPRINTS));
  });

  it.each(["duri", "susi"] as const)("cites the poem for every word in which %s differs from Hafs", t => {
    const uncited = read[t]!.words.filter(d => !shows(text(d, t), d.hafs) && !d.lines.size && !d.entries.some(e => e.lines.length) && !(at(d) in MISPRINTS));
    // Hafs says iwaja without tanwin only because he pauses there (830).
    expect(uncited.map(d => `${at(d)} ${d.hafs} ${text(d, t)}`)).toEqual([]);
  });

  it("finds every row of the tables in the text, and nowhere a word the row does not explain", () => {
    const used = new Set(read.duri!.words.flatMap(d => d.entries));
    const places = new Map(read.duri!.words.map(d => [at(d), d]));
    const problems: string[] = [];
    for (const row of TABLE) {
      if (!used.has(row)) problems.push(`never met: ${row.lines} ${row.hafs}`);
      if (typeof row.at !== "string") for (const p of row.at)
        if (!places.get(p.join(":"))?.entries.includes(row)) problems.push(`not at ${p}: ${row.lines} ${row.hafs}`);
    }
    expect(problems).toEqual([]);
  });

  it("prints the preferred reading, except where the edition chose the other", () => {
    const other = (t: Transmitter) => [...new Set(read[t]!.words.filter(d => d.options.length > 1 && !shows(text(d, t), d.options[0]!) &&
      !(at(d) in MISPRINTS)).map(d => d.hafs))];
    // yardahu (164) and the two yas of al-Fajr that 428 prefers to drop
    expect(other("duri")).toEqual(["yarḍahu", "ʾakramani", "ʾahānani"]);
    // Before a still letter the edition inclines the ra of al-Susi (335), but
    // not in al-kubra idhhab (20:23) and in la ara al-hudhuda (27:20).
    expect(other("susi")).toEqual(["lkubrā", "ʾarā", "ʾakramani", "ʾahānani"]);
  });

  it("merges the still letters of 259 to 285 across words where the text does, and nowhere else", () => {
    const wrong: string[] = [];
    for (const rows of alignedTexts()) rows.forEach((row, i) => {
      const next = rows[i + 1];
      if (!next) return;
      for (const t of ["duri", "susi"] as const) {
        const here = junction(row[t].at(-1)!, next[t][0]!), hafs = junction(row.hafs.at(-1)!, next.hafs[0]!);
        if (!here || !hafs) continue;
        const c = caseOf(here.word, here.next);
        const r = c && smallIdgham({ transmitter: t, case: c, first: c === "sad-dhikr" ? "د" : here.first, second: here.second, firstIsSakin: true, boundary: "between-words",
          connected: true, isHalTara: c === "hal" && /^tar[āē]/u.test(here.next) });
        const merges = hafs.merged || !!r && r.kind === "reading" && r.readings[0] === "idgham";
        if (merges !== here.merged) wrong.push(`${t} ${row.duri[0]!.at} ${here.word} ${here.next}`);
      }
    });
    expect(wrong).toEqual([]);
  });
});

function junction(a: Token, b: Token) {
  const first = /[^aiuāīūēǣeæəmn]$/u.exec(a.sounds)?.[0], letter = /([ء-غف-ي])([^ء-غف-ي]*)/u.exec(b.raw)!;
  if (!first || /[\u064b-\u064d\u0656\u0657\u065e]/u.test(a.raw) || letter[1] === "ا") return undefined;
  return { word: a.sounds, next: b.sounds, first: ARABIC[first]!, second: letter[1]!, merged: letter[2]!.includes("\u0651") };
}
const ARABIC: Record<string, string> = Object.fromEntries([..."ءبتثجحخدذرزسشصضطظعغفقكلمنهوي"].map(c => [sounds(c + "\u064e")[0]!, c]));
function caseOf(w: string, next: string): SmallIdghamCase | undefined {
  if (/^(?:wa|fa)?ʾiḏ$/u.test(w)) return "idh";
  if (/^(?:wa|fa)?(?:la)?qad$/u.test(w)) return "qad";
  if (/^(?:fa)?hal$/u.test(w)) return "hal";
  if (/^bal$/u.test(w)) return "bal";
  if (w === "yurid") return "yurid-thawab";
  if (w === "māliyah") return "maliyah-halak";
  if (/^kh[ea]yʿṣ$/u.test(w)) return "sad-dhikr";
  if (/at$/u.test(w)) return "feminine-ta";
  if (/b$/u.test(w) && next[0] === "f") return "jussive-or-imperative-ba";
  if (/r$/u.test(w)) return "jussive-or-imperative-ra";
  return undefined;
}

it("covers the farsh lines 445 to 1120", () => {
  const cited = new Set([...TABLE.flatMap(r => r.lines), ...Object.values(YA_LINES_BY_SURAH).flat()]);
  const missing = Array.from({ length: 1120 - 445 + 1 }, (_, i) => 445 + i).filter(l => !cited.has(l));
  // Inclination, in `inclined-words.ts` and `opening-inclination.ts`.
  const inclination = [546, 646, 647, 648, 649, 738, 739, 740, 741];
  expect(missing.filter(l => !inclination.includes(l))).toEqual([]);
});

it("spells every table word so that it is read back as it was meant", () => {
  for (const row of [...TABLE, ...ADDED_YAS]) for (const w of [row.hafs, ...row.duri, ...row.susi]) {
    expect(joinWords(w), w).toMatch(/^(?:[ʾbtṯjḥḫdḏrzsšṣḍṭẓʿġfqklmnhwyaiuāīūə° ])+$/u);
    expect(joinWords(w), w).not.toMatch(/[aiuāīū]{2}/u);
  }
});
