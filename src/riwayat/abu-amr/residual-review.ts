import { EXPLAINED_HAFS_ONLY, REVIEWED_ALIGNMENTS, REVIEWED_WEAK_ALIGNMENTS } from "./reviewed-alignments.js";
import { REPEATED_INTERROGATION_PASSAGES } from "./selected-usul.js";
import { REVIEWED_DURI_SUSI, REVIEWED_WASL_HAMZA_PAIRS } from "./reviewed-duri-susi.js";
import { REVIEWED_SPANS } from "./reviewed-spans.js";
import { REVIEWED_MOVING_HAMZAS } from "./reviewed-moving-hamzas.js";
import { REVIEWED_WEAK_FAMILY_SITES, WORD_CONTRASTS, SPELLING_ALIFS } from "./reviewed-weak-families.js";

export interface ResidualRef { surah: number; ayah: number; index: number; }
export interface ResidualWeak { duri: ResidualRef; hafs: ResidualRef; }
export interface RawResiduals {
  unresolved: {
    duriSusi: { duriOnly: ResidualRef[]; susiOnly: ResidualRef[]; weak: { duri: ResidualRef; susi: ResidualRef }[] };
    duriHafs: { duriOnly: ResidualRef[]; hafsOnly: ResidualRef[]; weak: ResidualWeak[] };
  };
}
const fromTuple = ([surah, ayah, index]: readonly [number, number, number]): ResidualRef => ({ surah, ayah, index });
const key = (ref: ResidualRef) => `${ref.surah}:${ref.ayah}:${ref.index}`;

/** Remove only explicitly reviewed source-backed pairs from the provisional
 * ledger. The output remains incomplete: equal skeletal matches may conceal
 * vocalization, morphology, or pronunciation differences. */
export function remainingResiduals(raw: RawResiduals) {
  const d = new Set<string>(), h = new Set<string>(), w = new Set<string>();
  const dsDuri = new Set<string>(), dsSusi = new Set<string>();
  const addDuriOnly = (ref: ResidualRef) => {
    const k = key(ref);
    if (!raw.unresolved.duriHafs.duriOnly.some(candidate => key(candidate) === k)) throw new Error("reviewed Duri word is absent from the raw ledger");
    if (d.has(k)) throw new Error("reviewed Duri word overlaps another");
    d.add(k);
  };
  const addHafsOnly = (ref: ResidualRef) => {
    const k = key(ref);
    if (!raw.unresolved.duriHafs.hafsOnly.some(candidate => key(candidate) === k)) throw new Error("reviewed Hafs word is absent from the raw ledger");
    if (h.has(k)) throw new Error("reviewed Hafs word overlaps another");
    h.add(k);
  };
  const addUnmatched = (duri: ResidualRef, hafs: ResidualRef) => {
    addDuriOnly(duri); addHafsOnly(hafs);
  };
  const addWeak = (duri: ResidualRef, hafs: ResidualRef) => {
    const wk = `${key(duri)}|${key(hafs)}`;
    if (!raw.unresolved.duriHafs.weak.some(row => `${key(row.duri)}|${key(row.hafs)}` === wk))
      throw new Error("reviewed weak pair is absent from the raw ledger");
    if (w.has(wk)) throw new Error("reviewed weak pair overlaps another");
    w.add(wk);
  };
  for (const site of REVIEWED_ALIGNMENTS) addUnmatched(fromTuple(site.duri), fromTuple(site.hafs));
  for (const site of REVIEWED_WEAK_ALIGNMENTS) addWeak(fromTuple(site.duri), fromTuple(site.hafs));
  for (const site of REVIEWED_WEAK_FAMILY_SITES) addWeak(fromTuple(site.duri), fromTuple(site.hafs));
  // Keep the positional overlay separate from phonetic verification.
  // checkContrasts independently replays the edit on the entire word and
  // asserts the same pairing in the three-way walk.
  for (const site of REVIEWED_MOVING_HAMZAS) addWeak(fromTuple(site.duri),fromTuple(site.hafs));
  for (const [,n,duri,index,hafs] of WORD_CONTRASTS)
    addWeak(fromTuple([n,duri,index]),fromTuple([n,hafs,index]));
  for (const ref of SPELLING_ALIFS) addWeak(fromTuple(ref),fromTuple(ref));
  for (const site of REVIEWED_SPANS) {
    for (const ref of site.unmatchedDuri) addDuriOnly(fromTuple(ref));
    for (const ref of site.unmatchedHafs) addHafsOnly(fromTuple(ref));
    for (const pair of site.weak) addWeak(fromTuple(pair.duri), fromTuple(pair.hafs));
  }
  for (const site of [...REVIEWED_DURI_SUSI, ...REVIEWED_WASL_HAMZA_PAIRS]) {
    const dk = key(fromTuple(site.duri)), sk = key(fromTuple(site.susi));
    if (!raw.unresolved.duriSusi.duriOnly.some(candidate => key(candidate) === dk) ||
        !raw.unresolved.duriSusi.susiOnly.some(candidate => key(candidate) === sk))
      throw new Error("reviewed Duri–Susi pair is absent from the raw ledger");
    if (dsDuri.has(dk) || dsSusi.has(sk)) throw new Error("reviewed Duri–Susi pair overlaps another");
    dsDuri.add(dk); dsSusi.add(sk);
  }
  for (const site of EXPLAINED_HAFS_ONLY) {
    const ref = fromTuple(site.hafs), hk = key(ref);
    if (!raw.unresolved.duriHafs.hafsOnly.some(candidate => key(candidate) === hk) || h.has(hk))
      throw new Error("explained Hafs-only word is absent or already accounted for");
    h.add(hk);
  }
  for (const site of REPEATED_INTERROGATION_PASSAGES) for (const i of [0, 1] as const) {
    if (site.surah === 17 || (site.surah === 29 && i === 0)) continue;
    const dr = { surah: site.surah, ayah: site.reference.duri[i][0], index: site.reference.duri[i][1] };
    const hr = { surah: site.surah, ayah: site.reference.hafs[i][0], index: site.reference.hafs[i][1] };
    if (site.surah === 29) addWeak(dr, hr);
    else addUnmatched(dr, hr);
  }
  const duriSusi = {
    duriOnly: raw.unresolved.duriSusi.duriOnly.filter(ref => !dsDuri.has(key(ref))),
    susiOnly: raw.unresolved.duriSusi.susiOnly.filter(ref => !dsSusi.has(key(ref))),
    weak: raw.unresolved.duriSusi.weak,
  };
  const duriHafs = {
    duriOnly: raw.unresolved.duriHafs.duriOnly.filter(ref => !d.has(key(ref))),
    hafsOnly: raw.unresolved.duriHafs.hafsOnly.filter(ref => !h.has(key(ref))),
    weak: raw.unresolved.duriHafs.weak.filter(row => !w.has(`${key(row.duri)}|${key(row.hafs)}`)),
  };
  return {
    status: "Pairwise matcher after positional anchors. See the independent span and sound checks in the census. An empty positional list does not establish phonetic coverage.",
    referenceIndex: "zero-based per verse among words with recognized base letters",
    counts: { duriSusiDuriOnly: duriSusi.duriOnly.length, susiOnly: duriSusi.susiOnly.length,
      duriSusiWeak: duriSusi.weak.length, duriHafsDuriOnly: duriHafs.duriOnly.length,
      hafsOnly: duriHafs.hafsOnly.length, duriHafsWeak: duriHafs.weak.length },
    examplesOfExactSoundDifferences: [
      { duri: { surah: 1, ayah: 3, index: 0 }, hafs: { surah: 1, ayah: 4, index: 0 },
        source: "al-Shatibiyyah 108–109 with al-Wafi", difference: "Abu Amr maliki without a long alif; Hafs maliki with a long alif" },
      { duri: { surah: 29, ayah: 27, index: 4 }, hafs: { surah: 29, ayah: 28, index: 4 },
        source: "al-Shatibiyyah 789–793 with al-Wafi", difference: "Abu Amr interrogative; Hafs statement" },
      { duri: { surah: 6, ayah: 106, index: 4 }, hafs: { surah: 6, ayah: 105, index: 4 },
        source: "al-Shatibiyyah 657–658 with al-Wafi", difference: "Abu Amr darasta with a long alif; Hafs darasta without it" },
      { duri: { surah: 6, ayah: 110, index: 16 }, hafs: { surah: 6, ayah: 109, index: 16 },
        source: "al-Shatibiyyah 658 with al-Wafi", difference: "Abu Amr innaha with initial kasra; Hafs annaha with fatha" },
      { duri: { surah: 18, ayah: 54, index: 18 }, hafs: { surah: 18, ayah: 55, index: 18 },
        source: "al-Shatibiyyah 660 with al-Wafi", difference: "Abu Amr qibalan with kasra and fatha; Hafs qubulan with two dammas" },
    ],
    unresolved: { duriSusi, duriHafs },
  };
}
