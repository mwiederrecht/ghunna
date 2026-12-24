import { FARSH } from "./farsh-table.js";
import type { Transmitter } from "./lexical.js";

/** One word and what each transmitter reads in its place, preferred reading
 * first. All forms are lexical forms (see lexical.ts). Sites are Kūfan
 * surah:verse:word, the word counted from zero. */
export interface WordReading {
  readonly hafs: string;
  readonly bazzi: readonly [string, ...string[]];
  readonly qunbul: readonly [string, ...string[]];
  readonly sites: string;
}
export interface FarshRuling {
  readonly id: string;
  readonly poemLines: readonly [number, ...number[]];
  readonly note: string;
  /** Ways of performing one written form, preferred first. */
  readonly ways?: Readonly<Record<Transmitter, readonly string[]>>;
  /** For a ruling that holds wherever the word occurs. */
  readonly everywhere?: { readonly from: RegExp; readonly to: string; readonly only?: Transmitter };
  readonly words: readonly WordReading[];
}

/** The named places, looked up by the engine. The test on idle rows takes
 * entries out. */
export const FARSH_SITES = new Map<string, { ruling: FarshRuling; word: WordReading }>();
const sites = FARSH_SITES;
for (const ruling of FARSH) for (const word of ruling.words) for (const site of word.sites.split(" ")) {
  if (sites.has(site)) throw new Error(`Two farsh readings at ${site}`);
  sites.set(site, { ruling, word });
}
const everywhere = FARSH.filter(ruling => ruling.everywhere);

export interface FarshResult {
  readonly forms: readonly string[];
  readonly ruling?: FarshRuling;
}

/** The lexical reading at a site, given the Ḥafṣ form there. A named site is
 * complete in itself. Otherwise the general rulings apply. */
export function farshReading(reader: Transmitter, site: string, hafs: string): FarshResult {
  const named = sites.get(site);
  if (named && named.word.hafs !== hafs) throw new Error(`${named.ruling.id}: expected ${named.word.hafs} at ${site}, found ${hafs}`);
  return farshAt(reader, site, hafs);
}

/** The same for a word whose Ḥafṣ form may be missing or spelled otherwise:
 * `changed` compares with the form the table was written against. */
export function farshAt(reader: Transmitter, site: string, hafs: string | undefined): FarshResult & { readonly changed: boolean } {
  const named = sites.get(site);
  if (named) return { forms: named.word[reader], ruling: named.ruling, changed: named.word[reader].some((form) => form !== named.word.hafs) };
  if (hafs === undefined) return { forms: [], changed: false };
  for (const ruling of everywhere) {
    const { from, to, only } = ruling.everywhere!;
    if (from.test(hafs) && (!only || only === reader)) return { forms: [hafs.replace(from, to)], ruling, changed: true };
  }
  return { forms: [hafs], changed: false };
}
