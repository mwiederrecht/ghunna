import { ALEF, HAMZAT_WASL, HEH, SMALL_WAW, SMALL_YEH, YEH } from "../../chars.js";
import type { Tanwin, Vowel } from "../../tokenizer.js";
import type { FarshEntry } from "./farsh.js";
import type { ReadingPosition } from "./reading-input.js";
import { separatorAlifs } from "./spelling-carriers.js";
import type { WordRule } from "./word-reader.js";

interface Spelling {
  readonly soundBases?: readonly number[];
  readonly wasl?: readonly number[];
  readonly linkingFinal?: boolean;
  readonly silentFinal?: boolean;
  readonly expandHamzaAlif?: readonly number[];
  readonly expandHamzaYa?: readonly number[];
  readonly yaIdafah?: { readonly letter: number; readonly nextBases: readonly number[]; readonly lines: readonly number[] };
}
export type FarshSite = Extract<FarshEntry<"fixed">, { readonly surah: number }> & Spelling & {
  readonly bases: readonly number[];
  readonly vowels: readonly (Vowel | null)[];
  readonly tanwins: readonly (Tanwin | null)[];
  readonly doubled: readonly number[];
};

/** One row of a recitation's farsh table: the poem lines that establish it,
 * its places, its letters and its vowels. The pattern has one a/i/u for each
 * moving letter, A/I/U for tanwīn and a dot for no vowel; a star BEFORE a
 * slot doubles its consonant. Places are (sūrah, āyah in the recitation's
 * own count, zero-based word). The row is a transcription of the source, and
 * is independent of the vowels printed in the corpus. */
export function form(poemLines: [number, ...number[]], sites: [number, number, number][], skeleton: string,
  pattern: string, name: string, spelling: Spelling = {}): FarshSite[] {
  const bases = [...skeleton].map(c => c.codePointAt(0)!);
  const vowels: (Vowel | null)[] = [], tanwins: (Tanwin | null)[] = [], doubled: number[] = [];
  for (const c of pattern) {
    if (c === "*") { doubled.push(vowels.length); continue; }
    if (!"aiuAIU.".includes(c)) throw new Error("Invalid farsh vowel for " + name);
    vowels.push(c === "a" ? "fatha" : c === "i" ? "kasra" : c === "u" ? "damma" : null);
    tanwins.push(c === "A" ? "fath" : c === "I" ? "kasr" : c === "U" ? "damm" : null);
  }
  if (vowels.length !== bases.length) throw new Error("Wrong number of vowels for " + name);
  return sites.map(([surah, ayah, word]) => ({ surah, ayah, word, parameter: "fixed",
    readings: [{ name, option: "fixed" }], poemLines, bases, vowels, tanwins, doubled, ...spelling }));
}

/** The row's sounds on the printed letters, if the word is spelled so. */
export function farshPositions(site: FarshSite, word: readonly ReadingPosition[], stop: boolean): ReadingPosition[] | undefined {
  const hasLink = (a: readonly number[]) => a.at(-2) === HEH && [SMALL_WAW, SMALL_YEH].includes(a.at(-1) ?? -1);
  const actual = word.map(p => p.base);
  const n = site.bases.length - Number(hasLink(site.bases));
  if (actual.length - Number(hasLink(actual)) !== n || site.bases.slice(0, n).some((base, i) => actual[i] !== base)) return undefined;
  const normalized: ReadingPosition[] = [];
  word.forEach((p, i) => {
    const junction = site.linkingFinal && i === n - 1;
    const base = site.wasl?.includes(i) ? HAMZAT_WASL : site.soundBases?.[i] ?? p.base;
    const slot: ReadingPosition = { ...p, base, vowel: junction && stop ? null : site.vowels[i] ?? null,
      tanwin: site.tanwins[i] ?? null, shadda: site.doubled.includes(i), sukun: false,
      silent: site.silentFinal && i === n - 1 ? "always" : null, ...(junction ? { underlyingSakin: true } : {}) };
    if (site.expandHamzaYa?.includes(i)) normalized.push({ ...slot, base: YEH, vowel: null });
    normalized.push(slot);
    if (site.expandHamzaAlif?.includes(i)) normalized.push({ ...slot, base: ALEF, vowel: null });
  });
  return separatorAlifs(normalized);
}

/** Look up a table by place. The row must match the printed letters too. */
export function farshTable(rows: readonly FarshSite[]): WordRule {
  const sites = new Map<string, FarshSite>();
  for (const row of rows) {
    const key = `${row.surah}:${row.ayah}:${row.word}`;
    if (sites.has(key)) throw new Error(`Two farsh rows for ${key}`);
    sites.set(key, row);
  }
  return ({ ref, index, positions, next, stop }) => {
    const site = ref && sites.get(`${ref.surah}:${ref.ayah}:${index}`), sounds = site && farshPositions(site, positions, stop);
    if (!sounds) return undefined;
    const ya = site.yaIdafah, y = ya && positions[ya.letter];
    return { positions: sounds, farsh: { entry: site },
      ...(y && ya.nextBases.every((base, i) => next?.[i]?.base === base) ? { openedYa: { index: ya.letter, lines: ya.lines } } : {}) };
  };
}
