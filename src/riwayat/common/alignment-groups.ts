import { DAGGER_ALIF, SMALL_WAW, SMALL_YEH } from "../../chars.js";
import type { Word } from "../../tokenizer.js";
import { tanwinSkeleton } from "./tanwin-key.js";
import type { WordMatch } from "./word-alignment.js";

/** A word reference belongs to its own edition and verse; offsets in one
 * word must never be used against the other edition's text. */
export interface AlignmentGroupWord { readonly ayah: number; readonly index: number; readonly word: Word; }
/** Indices in a group, not offsets in the other edition's text. A pairing
 * establishes a position only; it does not transfer vowels or readings. */
export type AlignmentLetterPair = readonly [targetWord: number, targetLetter: number, sourceWord: number, sourceLetter: number];
export interface AlignmentWordGroup {
  readonly target: readonly AlignmentGroupWord[];
  readonly source: readonly AlignmentGroupWord[];
  /** A cited reading difference can change letters or vowels within a group. */
  readonly kind: "division" | "reading-and-division" | "orthographic";
  /** Explicitly established correspondences; omitted when not established. */
  readonly letterPairs?: readonly AlignmentLetterPair[];
}
export interface AlignmentGroupSpec {
  readonly target: readonly { ayah: number; index: number }[];
  readonly source: readonly { ayah: number; index: number }[];
  readonly kind: AlignmentWordGroup["kind"];
  /** The caller has separately established the altered written letters. */
  readonly allowDifferentLetters?: boolean;
  /** Source-adjudicated pairs when the two written letter sequences differ.
   * Unpaired letters are not implied to have an equivalent. */
  readonly letterPairs?: readonly AlignmentLetterPair[];
  /** Exact concatenated base letters for a cited projection, in each edition. */
  readonly letterShape?: readonly [target: string, source: string];
}

function letterPairs(target: readonly AlignmentGroupWord[], source: readonly AlignmentGroupWord[],
  supplied?: readonly AlignmentLetterPair[], shape?: readonly [string,string]): readonly AlignmentLetterPair[] | undefined {
  const flatten = (words: readonly AlignmentGroupWord[]) => words.flatMap((w, wi) =>
    w.word.letters.map((letter, li) => ({ wi, li, letter })));
  const t = flatten(target), s = flatten(source);
  if (!supplied) return t.length === s.length && t.every((x, i) => x.letter.base === s[i]!.letter.base) ?
    t.map((x, i) => [x.wi, x.li, s[i]!.wi, s[i]!.li] as const) : undefined;
  if (!shape) throw new Error("A cited alignment letter projection requires both written shapes");
  const bases = (letters: typeof t) => letters.map(x => String.fromCodePoint(x.letter.base)).join("");
  if (bases(t) !== shape[0] || bases(s) !== shape[1]) return undefined;
  let lastT = -1, lastS = -1;
  for (const [tw, tl, sw, sl] of supplied) {
    const ti = t.findIndex(x => x.wi === tw && x.li === tl), si = s.findIndex(x => x.wi === sw && x.li === sl);
    if (ti <= lastT || si <= lastS) throw new Error("Invalid or non-monotonic alignment letter pairs");
    lastT = ti; lastS = si;
  }
  return supplied;
}

/** Discover a division only between exact outer anchors, with identical
 * concatenated skeletons and compatible explicit vowel and shaddah features.
 * A policy may additionally name a cited reading-and-division difference;
 * its surrounding exact anchors and word positions are still required. */
export function findAlignmentGroups(target: readonly AlignmentGroupWord[], source: readonly AlignmentGroupWord[],
  pairs: readonly (WordMatch | undefined)[], supplied: readonly AlignmentGroupSpec[] = []): AlignmentWordGroup[] {
  const groups: AlignmentWordGroup[] = [];
  const occupied = new Set<number>();
  const indexOf = (words: readonly AlignmentGroupWord[], ref: {ayah:number;index:number}) =>
    words.findIndex(w => w.ayah === ref.ayah && w.index === ref.index);
  const add = (ti: number, tn: number, si: number, sn: number, kind: AlignmentWordGroup["kind"], named: boolean,
    suppliedLetters?: readonly AlignmentLetterPair[], shape?: readonly [string,string]) => {
    if (ti < 1 || si < 1 || ti + tn >= target.length || si + sn >= source.length ||
        [...Array(tn)].some((_, j) => occupied.has(ti + j))) return;
    let left = ti - 1, right = ti + tn;
    while (left >= 0 && ti - left <= 4 && pairs[left]?.strength !== "exact") {
      if (pairs[left] && pairs[left]!.sourceIndex !== si - (ti - left)) return;
      left--;
    }
    while (right < target.length && right - ti - tn < 4 && pairs[right]?.strength !== "exact") {
      if (pairs[right] && pairs[right]!.sourceIndex !== si + sn + right - ti - tn) return;
      right++;
    }
    if (ti - left > 4 || right - ti - tn >= 4 || pairs[left]?.strength !== "exact" ||
        pairs[left]!.sourceIndex !== si - (ti - left) || pairs[right]?.strength !== "exact" ||
        pairs[right]!.sourceIndex !== si + sn + right - ti - tn) return;
    if (!named && (left !== ti - 1 || right !== ti + tn)) return;
    const tw = target.slice(ti, ti + tn), sw = source.slice(si, si + sn);
    if (named) {
      // Even a cited exception must retain its consonantal identity. This
      // tolerates vowel-letter spelling, the nūn–lām merger and final tāʾ
      // variants, but rejects an unrelated word at the same reference.
      const consonants = (words: readonly AlignmentGroupWord[]) => words.map(x => tanwinSkeleton(x.word)).join("")
        .replace(/[اوي]/gu, "").replace(/نل/gu, "ل").replace(/ة/gu, "ت");
      const key = consonants(tw);
      if (!key || key !== consonants(sw)) return;
    } else {
      if (tw.map(x => tanwinSkeleton(x.word)).join("") !== sw.map(x => tanwinSkeleton(x.word)).join("")) return;
      const clean = (words: readonly AlignmentGroupWord[]) => words.flatMap(x => x.word.letters.filter(l =>
        ![DAGGER_ALIF, SMALL_WAW, SMALL_YEH].includes(l.base)));
      const a = clean(tw), b = clean(sw);
      if (a.length !== b.length || a.some((l, i) => l.shadda !== b[i]!.shadda ||
        !!l.vowel && !!b[i]!.vowel && l.vowel !== b[i]!.vowel ||
        !!l.vowel && b[i]!.sukun || l.sukun && !!b[i]!.vowel)) return;
    }
    const projection = letterPairs(tw, sw, suppliedLetters, shape);
    const group = { target: tw, source: sw, kind, ...(projection ? { letterPairs: projection } : {}) };
    groups.push(group); for (let j = 0; j < tn; j++) occupied.add(ti + j);
  };
  for (const spec of supplied) {
    if (!spec.target.length || !spec.source.length || spec.target.length === spec.source.length && spec.kind !== "orthographic") continue;
    const ti = indexOf(target, spec.target[0]!), si = indexOf(source, spec.source[0]!);
    if (ti < 0 || si < 0 || spec.target.some((r,j) => indexOf(target,r) !== ti+j) ||
        spec.source.some((r,j) => indexOf(source,r) !== si+j)) continue;
    // A policy shared by related recitations must not turn an ordinary
    // exact one-to-one match in another edition into a spelling gap.
    if (spec.kind === "orthographic" && pairs[ti]?.strength === "exact" && pairs[ti]?.sourceIndex === si) continue;
    add(ti, spec.target.length, si, spec.source.length, spec.kind,
      spec.kind === "reading-and-division" || spec.allowDifferentLetters === true, spec.letterPairs, spec.letterShape);
  }
  for (let i = 1; i + 1 < target.length; i++) {
    const left = pairs[i - 1]; if (left?.strength !== "exact") continue;
    for (const [tn, sn] of [[1, 2], [2, 1]] as const) add(i, tn, left.sourceIndex + 1, sn, "division", false);
  }
  return groups;
}
