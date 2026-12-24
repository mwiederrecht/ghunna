import { existsSync, readFileSync } from "node:fs";
import { sounds } from "../src/riwayat/abu-amr/sounds.js";
import type { Place } from "../src/riwayat/abu-amr/word-readings.js";

/** The three printed texts of the King Fahd Complex, word beside word. They
 * are evidence only: nothing here is an input to a rule. */
const FILES = { duri: "doori/DooriData_v09", susi: "soosi/SoosiData09", hafs: "hafs/hafsData_v18" } as const;
export type Edition = keyof typeof FILES;
const path = (e: Edition) => `vendor/riwayat/kfgqpc/${FILES[e]}.json`;
export const corpusPresent = (Object.keys(FILES) as Edition[]).every(e => existsSync(path(e)));

export interface Token {
  readonly at: Place;
  readonly raw: string;
  readonly sounds: string;
  readonly verseEnd: boolean;
}
/** The same word in the three texts. One side can hold two written words. */
export interface Row { readonly duri: readonly Token[]; readonly susi: readonly Token[]; readonly hafs: readonly Token[] }

/** Two words whose script leaves out a long waw that is read. The other
 * copies of the mushaf add it as a small letter, these files do not. */
const LEFT_OUT = (at: Place, s: string) => s === "liyasuʾū" ? "liyasūʾū" : at[0] === 63 && at[1] === 10 && s === "waʾakuna" ? "waʾakūna" : s;

function read(edition: Edition): Token[][] {
  const rows: { sura_no?: number; sora?: number; aya_no: number; aya_text: string }[] = JSON.parse(readFileSync(path(edition), "utf8"));
  const surahs: Token[][] = Array.from({ length: 115 }, () => []);
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    const texts = row.aya_text.split(/\s+/u).filter(t => /[ء-غف-ي]/u.test(t));
    texts.forEach((raw, i) => {
      const at: Place = [surah, row.aya_no, i];
      surahs[surah]!.push({ at, raw, verseEnd: i === texts.length - 1,
        sounds: LEFT_OUT(at, sounds(raw, { lowMim: edition === "hafs" ? "tanwin" : "taqlil" })) });
    });
  }
  return surahs;
}

const bare = new Map<string, string>();
const skeleton = (ts: readonly Token[]): string => {
  const all = ts.length === 1 ? ts[0]!.sounds : ts.map(t => t.sounds).join("");
  let s = bare.get(all);
  if (s === undefined) bare.set(all, s = consonants(all));
  return s;
};
const consonants = (all: string) => all.replace(/[aeæiuəāēǣīū°ʾy]/gu, "").replace(/nl/gu, "l").replace(/(.)\1/gu, "$1");
function distance(a: string, b: string): number {
  if (a === b) return 0;
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)));
    row = next;
  }
  return row[b.length]! / Math.max(1, a.length, b.length);
}

/** Cheapest pairing of two sequences, one word with one word or with two,
 * nothing left out. It knows no verse numbers and no list of places. */
function align(a: readonly Token[], b: readonly Token[]): [number, number][] {
  const band = 4, cost = new Map<number, number>([[0, 0]]), from = new Map<number, [number, number]>();
  const key = (i: number, j: number) => i * 100000 + j;
  for (let i = 0; i <= a.length; i++) {
    const js = Array.from({ length: 2 * band + 1 }, (_, d) => i - band + d).filter(j => j >= 0 && j <= b.length);
    const best = Math.min(...js.map(j => cost.get(key(i, j)) ?? Infinity));
    for (const j of js) {
    const base = cost.get(key(i, j));
    if (base === undefined || base > best + 1) continue; // far behind, never caught up
    const same = i < a.length && j < b.length && a[i]!.sounds === b[j]!.sounds;
    for (const [p, q] of same ? [[1, 1]] as const : [[1, 1], [1, 2], [2, 1]] as const) {
      if (i + p > a.length || j + q > b.length) continue;
      // Vowels only decide between two pairings of the same consonants.
      const c = same ? base : base + distance(skeleton(a.slice(i, i + p)), skeleton(b.slice(j, j + q))) + (p === q ? 0.001 : 0.6), k = key(i + p, j + q);
      if (c < (cost.get(k) ?? Infinity)) { cost.set(k, c); from.set(k, [p, q]); }
    }
    }
  }
  const steps: [number, number][] = [];
  for (let i = a.length, j = b.length; i > 0 || j > 0;) {
    const step = from.get(key(i, j));
    if (!step) throw new Error("the texts cannot be paired");
    steps.unshift(step); i -= step[0]; j -= step[1];
  }
  return steps;
}

let cached: Row[][] | undefined;
/** Rows by surah. Surah 1 of the Hafs text counts the basmala as its first
 * verse, the texts of Abu Amr do not write it as a verse. */
export function alignedTexts(): readonly (readonly Row[])[] {
  if (cached) return cached;
  const duri = read("duri"), susi = read("susi"), hafs = read("hafs");
  hafs[1] = hafs[1]!.filter(t => t.at[1] !== 1);
  cached = duri.map((d, surah) => {
    if (!surah) return [];
    const cuts = (b: readonly Token[]) => {
      const map = new Map<number, number>([[0, 0]]);
      let i = 0, j = 0;
      for (const [p, q] of align(d, b)) { i += p; j += q; map.set(i, j); }
      return map;
    };
    const s = cuts(susi[surah]!), h = cuts(hafs[surah]!), rows: Row[] = [];
    for (let i = 0, start = 0; i < d.length;) {
      i++;
      if (!s.has(i) || !h.has(i)) continue;
      rows.push({ duri: d.slice(start, i), susi: susi[surah]!.slice(s.get(start)!, s.get(i)!), hafs: hafs[surah]!.slice(h.get(start)!, h.get(i)!) });
      start = i;
    }
    return rows;
  });
  return cached;
}
