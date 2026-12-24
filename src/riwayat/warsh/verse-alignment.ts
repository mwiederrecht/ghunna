import { tokenize, type Word } from "../../tokenizer.js";
import type { RiwayahCorpus } from "../common/kfgqpc-corpus.js";
import { alignWords } from "../common/word-alignment.js";
import { tanwinSkeleton } from "../common/tanwin-key.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";
import { findAlignmentGroups, type AlignmentGroupSpec, type AlignmentWordGroup } from "../common/alignment-groups.js";

type Indexed = { ayah: number; index: number; word: Word };
export type AlignmentReferenceCheck = (surah:number,targetAyah:number,targetIndex:number,sourceAyah:number,sourceIndex:number)=>boolean;
/** A caller may permit a cited initial-hamzah correspondence or reject a
 * source form whose letters or vowels are unsuitable for that reading. */
export interface AlignmentPolicy {
  readonly followingWordException?:AlignmentReferenceCheck;
  readonly rejectSource?:AlignmentReferenceCheck;
  /** Optional coarse filter to avoid per-word rejection checks in other
   * sūrahs. Omit it when a rejection may occur anywhere. */
  readonly mayRejectSourceInSurah?:(surah:number)=>boolean;
  /** A caller may provide a separately verified weak correspondence that
   * cannot meet the normal adjacency anchors in that edition. */
  readonly recoverWeak?:AlignmentReferenceCheck;
  /** Permit a short, gap-free run of weak spellings between exact anchors.
   * The caller remains responsible for excluding named reading differences. */
  readonly allowAdjacentWeak?:boolean;
  /** Cited multiword differences, indexed in each edition's verse count.
   * These establish groups, never permission to borrow unrelated vowels. */
  readonly wordGroups?: (surah: number) => readonly AlignmentGroupSpec[];
}
const cache = new WeakMap<RiwayahCorpus, WeakMap<ReadonlyMap<string, string>, Map<AlignmentPolicy | undefined, Map<number, Map<number, Array<Word | undefined>>>>>>();
const groupsForRow = new WeakMap<readonly (Word | undefined)[], readonly AlignmentWordGroup[]>();

/** Return the anchored multiword groups touching this target verse. The
 * one-word API remains undefined for every member of such a group. Source
 * words and offsets belong to the source edition; consumers must explicitly
 * verify any smaller correspondence before using source letters or vowels. */
export function alignedTanzilGroups(corpus: RiwayahCorpus, tanzil: ReadonlyMap<string, string>, surah: number, ayah: number,
  policy?: AlignmentPolicy): readonly AlignmentWordGroup[] | undefined {
  const words = alignedTanzilWords(corpus, tanzil, surah, ayah, policy);
  return words && (groupsForRow.get(words) ?? []);
}

/** Normalize edition-specific orthographic marks for word matching only. Returned
 * target offsets must not be used against the original text. */
export function alignmentTargetText(text:string):string {
  return text.replace(/\u0622/gu,"ءَا").replace(/\u06e1/gu,"\u0652")
    .replace(/[\u065c\u06d6-\u06e0\u06e3-\u06e4\u06e9-\u06ed\u200d]/gu,"");
}

/** Match a source sākin/tanwīn predecessor to the written transfer. This
 * deliberately ignores source and target outcome-sign fields. */
export function naqlPredecessorMatches(target:Word,source:Word,targetNext:Word,sourceNext:Word,allowDifferentFollowingWord=false):boolean {
  const clean=(w:Word)=>w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
  const t=clean(target),s=clean(source),last=t.at(-1),original=s.at(-1),prior=s.at(-2);
  const targetHamza=targetNext.letters[0],sourceHamza=sourceNext.letters[0];
  if(!last||!original||t.length!==s.length||last.base!==original.base||
    targetHamza?.base!==ALEF||!sourceHamza||!HAMZA_FAMILY.has(sourceHamza.base)||!sourceHamza.vowel)return false;
  const targetKey=tanwinSkeleton(targetNext),sourceKey=tanwinSkeleton(sourceNext);
  // A source standalone hamzah followed by a written alif corresponds to
  // the single alif carrying the long vowel in the target spelling.
  if(!targetKey.startsWith("ا")||!(sourceKey===targetKey||sourceKey==="ا"+targetKey||allowDifferentFollowingWord)||
    t.some((l,i)=>i<t.length-1&&(
      !(l.base===s[i]!.base||i===0&&l.base===ALEF&&HAMZA_FAMILY.has(s[i]!.base))||
      l.vowel!==s[i]!.vowel||l.shadda!==s[i]!.shadda)))return false;
  const tanwin=original.tanwin??([ALEF,ALEF_MAKSURA].includes(original.base)?prior?.tanwin:null);
  if(tanwin){
    if(!t.slice(-2).some(l=>l.tanwin===tanwin))return false;
  }else{
    const sakin=original.sukun||(!original.vowel&&!original.tanwin&&!original.shadda);
    const madd=!original.sukun&&(original.base===WAW&&prior?.vowel==="damma"||
      [YEH,ALEF_MAKSURA].includes(original.base)&&prior?.vowel==="kasra"||original.base===ALEF);
    if(!sakin||madd||last.vowel!==sourceHamza.vowel)return false;
  }
  return !targetHamza.vowel||targetHamza.vowel===sourceHamza.vowel;
}

/** Both spellings have the same final tanwīn; a hamzah on wāw in one
 * source and an unhamzated wāw in the other do not change that tanwīn. */
function tanwinSeatPredecessorMatches(target:Word,source:Word):boolean {
  const clean=(w:Word)=>w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
  const t=clean(target),s=clean(source),tl=t.at(-1),sl=s.at(-1),ts=t.at(-2),ss=s.at(-2),prior=s.at(-3);
  if(t.length!==s.length||t.length<3||tl?.base!==ALEF||sl?.base!==ALEF||!ts||!ss||
    !HAMZA_FAMILY.has(ts.base)||ss.base!==WAW||prior?.vowel!=="damma")return false;
  const tt=tl.tanwin??ts.tanwin,st=sl.tanwin??ss.tanwin;
  if(!tt||tt!==st)return false;
  return t.slice(0,-2).every((l,i)=>l.base===s[i]!.base&&l.vowel===s[i]!.vowel&&l.shadda===s[i]!.shadda);
}

/** A prefixed hamzah and sākin wāw replacing a moving wāw before a
 * consonant that is doubled in the source changes the verb form. The
 * source vowels and consonant doubling cannot establish the target form. */
function differentHamzaAndDoubling(target:Word,source:Word):boolean {
  const clean=(w:Word)=>w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
  const t=clean(target),s=clean(source);
  if(t.length!==s.length+1)return false;
  const tk=tanwinSkeleton(target),sk=tanwinSkeleton(source);
  for(let i=0;i+2<t.length;i++) {
    const hamza=t[i]!,tw=t[i+1]!,tc=t[i+2]!,sw=s[i],sc=s[i+1];
    if(HAMZA_FAMILY.has(hamza.base)&&hamza.vowel==="fatha"&&tw.base===WAW&&tw.sukun&&
      sw?.base===WAW&&sw.vowel==="fatha"&&sc?.base===tc.base&&sc.shadda&&!tc.shadda&&
      tk.slice(0,i)+tk.slice(i+1)===sk)return true;
  }
  return false;
}

/** Do not borrow vowels from a doubled source consonant when the target
 * writes two separately vowelled consonants, nor from a short kasrah
 * hamzah when the target starts with a long fatḥah hamzah. */
function differentDoublingOrInitialVowel(target:Word,source:Word):boolean {
  const clean=(w:Word)=>w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
  const t=clean(target),s=clean(source),tk=tanwinSkeleton(target),sk=tanwinSkeleton(source);
  if(t.length!==s.length+1)return false;
  if(HAMZA_FAMILY.has(t[0]?.base??-1)&&HAMZA_FAMILY.has(s[0]?.base??-1)&&
    t[0]?.vowel==="fatha"&&s[0]?.vowel==="kasra"&&t[1]?.base===ALEF&&
    tk.slice(0,1)+tk.slice(2)===sk)return true;
  for(let i=0;i+1<t.length;i++){
    if(tk[i]===tk[i+1]&&tk[i]===sk[i]&&s[i]?.shadda&&
      !t[i]!.shadda&&!t[i+1]!.shadda&&t[i]!.vowel&&t[i+1]!.vowel&&
      tk.slice(0,i)+tk.slice(i+1)===sk)return true;
  }
  return false;
}

/** Align complete caller-supplied KFGQPC sūrah streams to the already bundled
 * Tanzil stream. Return exact matches supported by one adjacent exact match, and weak
 * matches supported by two; leave isolated matches unclassified. */
export function alignedTanzilWords(corpus: RiwayahCorpus, tanzil: ReadonlyMap<string, string>, surah: number, ayah: number, policy?:AlignmentPolicy): readonly (Word | undefined)[] | undefined {
  // Reject obviously partial input; callers must still supply a complete
  // corpus. KFGQPC editions have differing verse counts.
  if (corpus.size < 6000) return undefined;
  let bySource = cache.get(corpus); if (!bySource) { bySource = new WeakMap(); cache.set(corpus, bySource); }
  let byException = bySource.get(tanzil); if (!byException) { byException = new Map(); bySource.set(tanzil, byException); }
  let bySurah = byException.get(policy); if (!bySurah) { bySurah = new Map(); byException.set(policy, bySurah); }
  let byAyah = bySurah.get(surah);
  if (!byAyah) {
    const rejectSource=policy?.mayRejectSourceInSurah?.(surah)===false?undefined:policy?.rejectSource;
    const targetWords: Indexed[] = [], source: Indexed[] = [];
    for (let a = 1; ; a++) {
      const text = corpus.get(surah, a); if (text === undefined) break;
      for (const word of tokenize(alignmentTargetText(text), { profile: "kfgqpc" }).words) targetWords.push({ ayah: a, index: word.index, word });
    }
    for (let a = 1; ; a++) {
      const text = tanzil.get(`${surah}|${a}`); if (text === undefined) break;
      for (const word of tokenize(text).words) source.push({ ayah: a, index: word.index, word });
    }
    const pairs = alignWords(targetWords.map(x => x.word), source.map(x => x.word));
    const groups = findAlignmentGroups(targetWords, source, pairs, policy?.wordGroups?.(surah));
    const groupedTargets = new Set(groups.flatMap(group => group.target.map(word => `${word.ayah}:${word.index}`)));
    // Two already anchored exact matches can bound other exact matches even
    // when weak spellings or one-for-one lexical gaps separate them. Every
    // paired position in the span must retain the same source offset, so an
    // insertion or deletion cannot be bridged. Weak and unmatched words
    // themselves remain subject to the stricter rule.
    const boundedExact = new Uint8Array(pairs.length);
    for (let start = 0; start < pairs.length;) {
      if (!pairs[start]) { start++; continue; }
      const offset = pairs[start]!.sourceIndex - start;
      let end = start + 1;
      while (end < pairs.length && (!pairs[end] || pairs[end]!.sourceIndex - end === offset)) end++;
      let first = -1, last = -1;
      for (let j = start; j < end; j++) {
        if (pairs[j]?.strength !== "exact") continue;
        const adjacent = j > start && pairs[j - 1]?.strength === "exact" ||
          j + 1 < end && pairs[j + 1]?.strength === "exact";
        if (adjacent) { if (first < 0) first = j; last = j; }
      }
      if (first >= 0 && last > first) {
        for (let j = first + 1; j < last; j++) {
          if (pairs[j]?.strength === "exact") boundedExact[j] = 1;
        }
      }
      start = end;
    }
    byAyah = new Map();
    for (let i = 0; i < targetWords.length; i++) {
      const target = targetWords[i]!;
      let match = pairs[i];
      let naqlQaAnchored = false;
      const row = byAyah.get(target.ayah) ?? []; byAyah.set(target.ayah, row);
      if (groupedTargets.has(`${target.ayah}:${target.index}`)) continue;
      const left = pairs[i - 1], right = pairs[i + 1];
      // A single weak word omitted by the global aligner can be recovered
      // between two exact contiguous anchors (e.g. a changed hamzah seat).
      if (!match && left?.strength === "exact" && right?.strength === "exact" && right.sourceIndex === left.sourceIndex + 2) {
        const candidate = source[left.sourceIndex + 1];
        const normalize = (w: Word) => tanwinSkeleton(w).replace(/[اوي]/gu, "");
        const key = normalize(target.word);
        if (candidate && key && key === normalize(candidate.word)) match = { sourceIndex: left.sourceIndex + 1, strength: "weak" };
      }
      // Recover the following qaṭʿ word only if its immediate predecessor
      // proves the transfer and another exact anchor closes the small gap.
      // This also handles a long initial ā whose source spelling has two alifs.
      const right2ForQa=pairs[i+2],nextForQa=pairs[i+1];
      if(left?.strength==="exact"&&right2ForQa?.strength==="exact"&&
        right2ForQa.sourceIndex===left.sourceIndex+3&&
        (!match||match.sourceIndex===left.sourceIndex+1)&&
        (!nextForQa||nextForQa.sourceIndex===left.sourceIndex+2)&&
        targetWords[i-1]&&source[left.sourceIndex]&&source[left.sourceIndex+1]&&
        target.word.letters[0]?.base===ALEF&&
        HAMZA_FAMILY.has(source[left.sourceIndex+1]!.word.letters[0]?.base??-1)&&
        !!source[left.sourceIndex+1]!.word.letters[0]?.vowel&&
        naqlPredecessorMatches(targetWords[i-1]!.word,source[left.sourceIndex]!.word,target.word,source[left.sourceIndex+1]!.word,
          policy?.followingWordException?.(surah,target.ayah,target.index,source[left.sourceIndex+1]!.ayah,source[left.sourceIndex+1]!.index)??false)){
        match={sourceIndex:left.sourceIndex+1,strength:"weak"};
        naqlQaAnchored=true;
      }
      // At the end of a stream, an exact qaṭʿ word can also be anchored by
      // its tanwīn predecessor and an exact word on the other side of that
      // predecessor, even if its source writes the hamzah seat differently.
      const left2=pairs[i-2],previousTarget=targetWords[i-1]?.word,previousSource=left&&source[left.sourceIndex]?.word;
      const candidateSource=match&&source[match.sourceIndex]?.word;
      if(!naqlQaAnchored&&match?.strength==="exact"&&left?.strength==="weak"&&left2?.strength==="exact"&&
        left.sourceIndex===left2.sourceIndex+1&&match.sourceIndex===left.sourceIndex+1&&
        previousTarget&&previousSource&&candidateSource&&target.word.letters[0]?.base===ALEF&&
        HAMZA_FAMILY.has(candidateSource.letters[0]?.base??-1)&&
        target.word.letters[0]?.vowel===candidateSource.letters[0]?.vowel&&
        tanwinSeatPredecessorMatches(previousTarget,previousSource))naqlQaAnchored=true;
      if (!match) continue;
      const candidate=source[match.sourceIndex];
      if(candidate&&rejectSource?.(surah,target.ayah,target.index,candidate.ayah,candidate.index))continue;
      if(match.strength==="weak"&&candidate&&
        (differentHamzaAndDoubling(target.word,candidate.word)||differentDoublingOrInitialVowel(target.word,candidate.word)))continue;
      const leftExact = left?.strength === "exact" && left.sourceIndex === match.sourceIndex - 1;
      const rightExact = right?.strength === "exact" && right.sourceIndex === match.sourceIndex + 1;
      let anchored = naqlQaAnchored || (match.strength === "exact" ? leftExact || rightExact || boundedExact[i] === 1 : leftExact && rightExact);
      if(!anchored&&match.strength==="weak"&&candidate&&
        policy?.recoverWeak?.(surah,target.ayah,target.index,candidate.ayah,candidate.index))anchored=true;
      if(!anchored&&policy?.allowAdjacentWeak&&match===pairs[i]&&match.strength==="weak"){
        const offset=match.sourceIndex-i;
        let first=i,last=i;
        while(first>0&&i-first<3&&pairs[first-1]?.strength==="weak"&&pairs[first-1]!.sourceIndex-(first-1)===offset)first--;
        while(last+1<pairs.length&&last-i<3&&pairs[last+1]?.strength==="weak"&&pairs[last+1]!.sourceIndex-(last+1)===offset)last++;
        const before=pairs[first-1],after=pairs[last+1];
        if(last-first+1<=3&&before?.strength==="exact"&&after?.strength==="exact"&&
          before.sourceIndex-(first-1)===offset&&after.sourceIndex-(last+1)===offset)anchored=true;
      }
      if(!anchored&&policy?.allowAdjacentWeak&&match===pairs[i]){
        // An explicitly unmatched lexical word may lie immediately before
        // a safe match. Preserve the source offset across it, bounded by
        // exact anchors. At a stream end use two preceding exact anchors.
        const earlier=pairs[i-2];
        if(!left&&earlier?.strength==="exact"&&earlier.sourceIndex===match.sourceIndex-2){
          if(match.strength==="weak"&&right?.strength==="exact"&&right.sourceIndex===match.sourceIndex+1)anchored=true;
        }
        if(match.strength==="weak"&&i===targetWords.length-1&&match.sourceIndex===source.length-1&&
          left?.strength==="exact"&&earlier?.strength==="exact"&&
          left.sourceIndex===match.sourceIndex-1&&earlier.sourceIndex===match.sourceIndex-2)anchored=true;
      }
      // An exact word can precede a two-target/one-source division. In
      // addition to two exact predecessors, require the divided words to
      // concatenate to the next source word and a further exact anchor.
      if(!anchored&&match.strength==="exact"&&(!left||left.strength==="weak"&&left.sourceIndex===match.sourceIndex-1)&&
        pairs[i-2]?.strength==="exact"&&pairs[i-3]?.strength==="exact"&&
        pairs[i-2]!.sourceIndex===match.sourceIndex-2&&pairs[i-3]!.sourceIndex===match.sourceIndex-3&&
        !pairs[i+1]&&pairs[i+2]?.sourceIndex===match.sourceIndex+1&&pairs[i+3]?.strength==="exact"&&
        pairs[i+3]!.sourceIndex===match.sourceIndex+2&&targetWords[i+1]&&targetWords[i+2]&&source[match.sourceIndex+1]&&
        tanwinSkeleton(targetWords[i+1]!.word)+tanwinSkeleton(targetWords[i+2]!.word)===tanwinSkeleton(source[match.sourceIndex+1]!.word))anchored=true;
      // At a sūrah end an exact final word has no right neighbor. A weak
      // predecessor and two exact predecessors still establish its unique
      // gap-free position when it also ends the source stream.
      if(!anchored&&match.strength==="exact"&&i===targetWords.length-1&&match.sourceIndex===source.length-1&&
        left?.strength==="weak"&&pairs[i-2]?.strength==="exact"&&pairs[i-3]?.strength==="exact"&&
        left.sourceIndex===match.sourceIndex-1&&pairs[i-2]!.sourceIndex===match.sourceIndex-2&&
        pairs[i-3]!.sourceIndex===match.sourceIndex-3)anchored=true;
      // At the beginning of a sūrah there is no preceding word to serve as
      // a left anchor. Two consecutive exact words on the right establish the
      // position of an otherwise weak first-word match.
      const rightSecond = pairs[i + 2];
      if (!anchored && i === 0 && match.strength === "weak" && rightExact && rightSecond?.strength === "exact" &&
          rightSecond.sourceIndex === match.sourceIndex + 2) anchored = true;
      // A stream-opening exact word can also precede a weak neighbor when
      // two subsequent exact words establish the same gap-free position.
      const rightThird = pairs[i + 3];
      if (!anchored && i === 0 && match.strength === "exact" && right?.strength === "weak" &&
          right.sourceIndex === match.sourceIndex + 1 && rightSecond?.strength === "exact" &&
          rightSecond.sourceIndex === match.sourceIndex + 2 && rightThird?.strength === "exact" &&
          rightThird.sourceIndex === match.sourceIndex + 3) anchored = true;
      // A bare target alif corresponding exactly to an original qaṭʿ word
      // can also sit between two changed weak words. Require both outer
      // exact anchors and all five positions to be consecutive.
      const leftSecond = pairs[i - 2], originalInitial = source[match.sourceIndex]?.word.letters[0];
      if (!anchored && match.strength === "exact" && target.word.letters[0]?.base === ALEF &&
          originalInitial && HAMZA_FAMILY.has(originalInitial.base) && originalInitial.vowel &&
          left?.strength === "weak" && right?.strength === "weak" && leftSecond?.strength === "exact" &&
          rightSecond?.strength === "exact" && left.sourceIndex === match.sourceIndex - 1 &&
          right.sourceIndex === match.sourceIndex + 1 && leftSecond.sourceIndex === match.sourceIndex - 2 &&
          rightSecond.sourceIndex === match.sourceIndex + 2) anchored = true;
      // An exact predecessor can also be anchored by the next source qaṭʿ
      // word and the exact word after it, with no intervening insertion.
      // This recovers the predecessor only when its full written transfer
      // agrees with the candidate source's consonants and vowels.
      const right2=pairs[i+2],next=pairs[i+1],targetNext=targetWords[i+1]?.word;
      const sourceNext=source[match.sourceIndex+1]?.word;
      if(!anchored&&match.strength==="exact"&&right2?.strength==="exact"&&
        right2.sourceIndex===match.sourceIndex+2&&(!next||next.sourceIndex===match.sourceIndex+1)&&
        targetNext&&sourceNext&&source[match.sourceIndex]&&
        targetNext.letters[0]?.base===ALEF&&HAMZA_FAMILY.has(sourceNext.letters[0]?.base??-1)&&!!sourceNext.letters[0]?.vowel&&
        naqlPredecessorMatches(target.word,source[match.sourceIndex]!.word,targetNext,sourceNext,
          policy?.followingWordException?.(surah,targetWords[i+1]!.ayah,targetWords[i+1]!.index,source[match.sourceIndex+1]!.ayah,source[match.sourceIndex+1]!.index)??false))anchored=true;
      if (anchored) row[target.index] = source[match.sourceIndex]?.word;
    }
    for (const [targetAyah, row] of byAyah)
      groupsForRow.set(row, groups.filter(group => group.target.some(word => word.ayah === targetAyah)));
    bySurah.set(surah, byAyah);
  }
  return byAyah.get(ayah);
}
