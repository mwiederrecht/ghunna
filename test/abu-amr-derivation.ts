import { ADDED_YAS } from "../src/riwayat/abu-amr/ya-zaida.js";
import { FARSH } from "../src/riwayat/abu-amr/farsh.js";
import { GENERAL_WORDS } from "../src/riwayat/abu-amr/general-words.js";
import { greatIdghamSites, type MergerSite, type MergerWord } from "../src/riwayat/abu-amr/great-idgham-sites.js";
import { inclinedReading } from "../src/riwayat/abu-amr/inclined-words.js";
import { isPossessiveYa, possessiveYa, type YaBefore } from "../src/riwayat/abu-amr/ya-idafa.js";
import { mimJam } from "../src/riwayat/abu-amr/mim-jam.js";
import { openingInclination } from "../src/riwayat/abu-amr/opening-inclination.js";
import { hamzaException, sakinHamza, waslInitialSakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";
import { smallIdgham, type SmallIdghamCase } from "../src/riwayat/abu-amr/small-idgham.js";
import { sounds, straight } from "../src/riwayat/abu-amr/sounds.js";
import { twoHamzasBetweenWords, twoHamzasInWord } from "../src/riwayat/abu-amr/two-hamzas.js";
import type { Transmitter, WordReading } from "../src/riwayat/abu-amr/word-readings.js";
import { alignedTexts, type Row, type Token } from "./abu-amr-text.js";

/** Reads the Hafs text as Abu Amr reads it, by the tables and rules alone.
 * The caller compares the outcome with the printed texts of al-Duri and
 * al-Susi. Every change carries the lines that made it. */
export const TABLE: readonly WordReading[] = [...GENERAL_WORDS, ...ADDED_YAS, ...FARSH];

export interface Derived {
  readonly row: Row;
  readonly hafs: string;
  /** Each allowed reading, the preferred one first. */
  readonly options: readonly string[];
  readonly lines: ReadonlySet<number>;
  readonly entries: readonly WordReading[];
}
const joined = (ts: readonly Token[]) => ts.map(t => t.sounds).join(" ");
const plain = (s: string) => straight(s).replace(/ /gu, "");

const byPlace = new Map<string, WordReading[]>(), byWord = new Map<string, WordReading[]>(), stems: { form: string; row: WordReading }[] = [];
for (const row of TABLE) {
  const form = plain(joinWords(row.hafs));
  if (row.at === "stem") stems.push({ form, row });
  else if (row.at === "word") byWord.set(form, [...(byWord.get(form) ?? []), row]);
  else for (const p of row.at) byPlace.set(p.join(":"), [...(byPlace.get(p.join(":")) ?? []), row]);
}
export function joinWords(arabic: string) { return arabic.split(" ").map(w => sounds(w)).join(" "); }

const startsStill = (s: string | undefined) => !!s && /^[^aiuāīū]{2}/u.test(s);

/** One word before the rules that look at its neighbours. */
function fromTables(row: Row, transmitter: Transmitter): { options: string[]; entries: WordReading[] } {
  const hafs = joined(row.hafs), form = plain(hafs), at = row.duri[0]!.at.join(":");
  const matching = (rows: readonly WordReading[]) => rows.filter(r => plain(joinWords(r.hafs)) === form);
  const placed = matching(byPlace.get(at) ?? []), words = byWord.get(form) ?? [], stem = stems.filter(s => form.includes(s.form));
  const rows = placed.length ? placed : words.length ? words : [];
  const seen = new Set(rows.map(r => r[transmitter].map(o => plain(joinWords(o))).join("/")));
  if (seen.size > 1) throw new Error(`two different readings for one word at ${at}`);
  if (rows.length) return { options: rows[0]![transmitter].map(joinWords), entries: [...rows, ...stem.map(s => s.row).filter(r => r.hafs === r.duri[0])] };
  let out = straight(hafs);
  for (const s of stem) out = out.replace(s.form, plain(joinWords(s.row[transmitter][0])));
  return { options: [out], entries: stem.map(s => s.row) };
}

const TA: readonly [RegExp, SmallIdghamCase][] = [[/(ḫaḏ|ḫiḏ)t(?=[aiu])/u, "akhadh-tu"], [/(ʿuḏ)t(?=[aiu])/u, "udh-tu"], [/(nabaḏ)t(?=[aiu])/u, "nabadh-tu"],
  [/(labiṯ)t(?=[aiu])/u, "labith-tu"], [/(ʾūriṯ)t(?=[aiu])/u, "urithtumuha"]];
const VOWEL: Record<string, "a" | "i" | "u"> = { ā: "a", ī: "i", ū: "u" };
const LETTER = { ḏ: "ذ", ṯ: "ث" } as Record<string, string>;
const BEFORE: Record<string, YaBefore> = { a: "hamza-fatha", ā: "hamza-fatha", i: "hamza-kasra", ī: "hamza-kasra", u: "hamza-damma", ū: "hamza-damma" };
const ARABIC: Record<string, string> = Object.fromEntries([..."ءبتثجحخدذرزسشصضطظعغفقكلمنهوي"].map(c => [sounds(c + "َ")[0]!, c]));

export function derive(transmitter: Transmitter): { words: Derived[]; sites: MergerSite[] } {
  const out: Derived[] = [], sites: MergerSite[] = [];
  for (const rows of alignedTexts()) {
    const changed = new Map<number, Set<number>>();
    const mark = (i: number) => (ls: readonly number[]) => { const set = changed.get(i) ?? new Set(); ls.forEach(l => set.add(l)); changed.set(i, set); };
    const table = rows.map(row => fromTables(row, transmitter));
    const words = transmitter === "duri" ? table : table.map((x, i) => ({ ...x,
      options: x.options.map(w => singleHamza(w, table[i - 1]?.options[0], rows[i]!.duri[0]!.at[0], mark(i))) }));
    // The great merger looks at the reading before any merger.
    const merged = new Map<string, readonly number[]>();
    // The end of a surah meets the basmala of the next, except before 9.
    const passage = mergerWords(rows, words.map(x => x.options[0]!)), surah = rows[0]?.duri[0]!.at[0];
    if (surah && surah !== 8 && surah !== 114) passage.push({ ref: [surah + 1, 0, rows.length], sounds: "bismi", joinNext: false });
    for (const site of greatIdghamSites(passage, transmitter)) {
      sites.push(site);
      merged.set(site.left[2] + (site.input.boundary === "within-word" ? "w" : "b"), site.decision.lines);
    }
    rows.forEach((row, i) => {
      const lines = new Set<number>(changed.get(i)), hafs = joined(row.hafs), next = words[i + 1]?.options[0], nextRow = rows[i + 1];
      const [surah, ayah] = row.duri[0]!.at;
      const note = (ls: readonly number[]) => ls.forEach(l => lines.add(l));
      const options = words[i]!.options.flatMap(start => {
        let results = [start];
        const each = (f: (w: string) => string | string[]) => { results = results.flatMap(f); };

        each(w => {
          if (!/him[iu]$/u.test(w) || !startsStill(next)) return w;
          const m = mimJam({ connected: true, following: "sakin", beforeHa: /(?:i|ī|ay)him[iu]$/u.test(w) ? "kasra" : "other", attachedPronoun: false });
          if (m.kind !== "reading") throw new Error("plural mim");
          note(m.lines);
          return w.replace(/[iu]$/u, m.vowel);
        });
        each(w => TA.reduce((word, [form, c]) => word.replace(form, (all: string, stem: string) => {
          const r = smallIdgham({ transmitter, case: c, first: LETTER[stem.at(-1)!]!, second: "ت", firstIsSakin: true, boundary: "within-word", connected: true, isHalTara: false });
          if (r.kind !== "reading") return all;
          note(r.lines);
          return all + "t";
        }), w));
        each(w => {
          const m = /^ʾa[ʾ°]([aiuā])/u.exec(w);
          if (!m) return w;
          const lexicalCase = /^ʾaʾimma/u.test(w) ? "aimma" : /^ʾaʾālihatunā$/u.test(w) ? "aalihatuna" : m[1] === "ā" ? "a-amantum" : "ordinary";
          const r = twoHamzasInWord({ secondVowel: m[1] === "ā" ? "a" : m[1] as "a" | "i" | "u", lexicalCase });
          note(r.lines);
          return r.separatorLengths.map(n => (n ? "ʾā°" : "ʾa°") + w.slice(3));
        });
        each(w => {
          if (!isPossessiveYa(w) || row.hafs.length > 1 && row.duri.length === 1) return w;
          const before: YaBefore = !next ? "stop" : next[0] === "ʾ" ? BEFORE[next[1]!]! : !startsStill(next) ? "other"
            : /^(?:l[^aiuāīūy]|ll)/u.test(next) ? "article" : "connecting-hamza";
          if (before === "stop") return w;
          const r = possessiveYa(w, before), still = w.replace(/iya$/u, "ī"), open = w.replace(/ī$/u, "iya");
          // Rows of the tables that name a ya have the last word.
          if (words[i]!.entries.some(e => ADDED_YAS.includes(e))) return w;
          note(r.lines);
          return r.ya === "open" ? open : /āya$/u.test(w) ? w : still;
        });
        each(w => {
          const m = /ʾ([aiu])$/u.exec(w), n = /^ʾ([aiuāīū])/u.exec(next ?? "");
          if (!m || !n) return w;
          const r = twoHamzasBetweenWords({ transmitter, connected: true, firstVowel: m[1] as "a", secondVowel: VOWEL[n[1]!] ?? n[1] as "a", firstHasPrecedingMadd: true, otherMunfasil: 2 });
          if (r.kind !== "same-vowel") return w;
          note(r.lines);
          return w.slice(0, -2);
        });
        each(w => {
          const before = i > 0 ? words[i - 1]!.options[0]! : "", m = /ʾ([aiu])$/u.exec(before), n = /^ʾ([aiuāīū])/u.exec(w);
          if (!m || !n) return w;
          const secondVowel = VOWEL[n[1]!] ?? n[1] as "a";
          const r = twoHamzasBetweenWords({ transmitter, connected: true, firstVowel: m[1] as "a", secondVowel, firstHasPrecedingMadd: true, otherMunfasil: 2 });
          if (r.kind === "not-attested") throw new Error("an unattested meeting of hamzas");
          if (r.kind !== "different-vowels") return w;
          note(r.lines);
          return r.second.map(s => (s === "ya" ? "y" : s === "waw" ? "w" : "°") + w.slice(1));
        });
        each(w => incline(w, row, transmitter, startsStill(next) ? "sakin" : "moving", surah, ayah, words[i - 1]?.options[0], !!next && /^lllah/u.test(next), note));
        each(w => {
          const inside = merged.get(i + "w"), after = merged.get(i + "b");
          if (inside) { note(inside); w = w.replace(/([qk])[aiu]k(?=[aiu])/u, "$1kk"); }
          if (after) { note(after); w = w.replace(/[aiuīū]$/u, ""); }
          return w;
        });
        return results;
      });
      out.push({ row, hafs, options: [...new Set(options)], lines, entries: words[i]!.entries });
    });
  }
  return { words: out, sites };
}

function incline(w: string, row: Row, transmitter: Transmitter, following: "moving" | "sakin", surah: number, ayah: number, previous: string | undefined, jalala: boolean, note: (l: readonly number[]) => void): string | string[] {
  if (row.duri[0]!.at[2] === 0 && !/[aiuāīū]/u.test(w)) {
    const letters = { r: "ra", h: "ha", y: "ya", ḥ: "ha-emphatic", ṭ: "ta-emphatic" } as const;
    return [...w].map(c => {
      const r = c in letters ? openingInclination({ surah, letter: letters[c as "r"], transmitter }) : null;
      if (r) note(r.lines);
      return c + (r?.quality === "imala" ? "e" : r?.quality === "taqlil" ? "æ" : "");
    }).join("");
  }
  const r = inclinedReading({ word: w, surah, ayah, ...(previous ? { previous } : {}), verseHead: row.duri.at(-1)!.verseEnd,
    alifWrittenYa: /ىٰ|ى(?![\u064e-\u0650])/u.test(row.hafs.at(-1)!.raw) }, transmitter, following, jalala);
  if (!r || r.word.tanwin || r.word.case === "kilta" && following === "sakin") return w;
  if (r.reading.kind !== "reading") throw new Error(`undecided inclination at ${row.duri[0]!.at}`);
  note(r.reading.lines);
  return r.reading.options.map(o => {
    const letter = o.quality === "imala" ? "ē" : o.quality === "taqlil" ? "ǣ" : o.alif === "elided" && o.ra === "imala" ? "ē" : "ā";
    return w.slice(0, r.word.alif) + letter + w.slice(r.word.alif + 1);
  });
}

/** The single hamza with sukun (214 to 225), for al-Susi. */
function singleHamza(w: string, previous: string | undefined, surah: number, note: (l: readonly number[]) => void): string {
  const letters = (x: string) => [...x.replace(/([^aiuāīū])\1/gu, "$1")].map(c => ({ ā: "ا", ī: "ي", ū: "و" } as Record<string, string>)[c] ?? ARABIC[c] ?? "").join("");
  const still = startsStill(w) ? 1 : 0, key = (still ? "ا" : "") + letters(w.replace(/an$/u, "ā").replace(/([iu])n$/u, "$1"));
  return w.replace(/([aiuāīū]?)ʾ(?![aiuāīūə])/gu, (all: string, vowel: string, at: number) => {
    const x = hamzaException(key, still + letters(w.slice(0, at)).length, surah, true);
    if (x) { note(x.lines); return all; }
    // After a connecting hamza the last vowel of the word before decides. The
    // script keeps the letter of a fresh start, and that is what is compared.
    if (!vowel) {
      const start = /^ʾ.u/u.test(w) && !/ū/u.test(w) ? "u" : "i", connected = (straight(previous ?? "").replace(/n$/u, "ni").match(/[aāiīuū](?=[^aāiīuū]*$)/u) ?? ["i"])[0];
      const joinedForm = waslInitialSakinHamza({ transmitter: "susi", boundary: "connected", audiblePrecedingVowel: (VOWEL[connected] ?? connected) as "a" });
      const fresh = waslInitialSakinHamza({ transmitter: "susi", boundary: "fresh-start", audiblePrecedingVowel: start });
      if (joinedForm.treatment !== "replace" || fresh.treatment !== "replace") throw new Error("connecting hamza");
      note([...joinedForm.lines, ...fresh.lines]);
      return fresh.replacement === "waw" ? "w" : "y";
    }
    const before = vowel;
    const short = (VOWEL[before] ?? before) as "a" | "i" | "u";
    const r = sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: short, classification: "ordinary", secondOfTwoHamzasInOneWord: false });
    if (r.treatment !== "replace") return all;
    note(r.lines);
    return { a: "ā", i: "ī", u: "ū" }[short];
  });
}

/** Feeds the great merger. The alif of ana and of lakinna is written. */
export function mergerWords(rows: readonly Row[], words: readonly string[]): MergerWord[] {
  return rows.map((row, i) => ({ ref: [row.duri[0]!.at[0], row.duri[0]!.at[1], i] as const, sounds: straight(words[i]!), joinNext: true,
    silentEnd: /ا\u06e0$/u.test(row.duri.at(-1)!.raw.replace(/[^\u0621-\u06ed]/gu, "")) }));
}
