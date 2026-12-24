import { tokenize, type Word } from "../../tokenizer.js";
import type { RiwayahCorpus } from "./kfgqpc-corpus.js";
import { alignWords } from "./word-alignment.js";
import { tanwinSkeleton } from "./tanwin-key.js";
import { ALEF, ALEF_MAKSURA, DAGGER_ALIF, HAMZA_FAMILY, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../chars.js";

type Indexed = { ayah: number; index: number; word: Word };
const cache = new WeakMap<RiwayahCorpus, Map<number, Map<number, Array<Word | undefined>>>>();

const places = new WeakMap<Word, string>();
/** Where the aligned lexical word stands: sūrah:āyah:word, Kūfan count. */
export const lexicalPlace = (word: Word | undefined): string | undefined => word && places.get(word);

/** Match a source sākin/tanwīn predecessor to the written transfer. This
 * deliberately ignores source and target outcome-sign fields. */
export function naqlPredecessorMatches(target:Word,source:Word,targetNext:Word,sourceNext:Word):boolean {
  const clean=(w:Word)=>w.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
  const t=clean(target),s=clean(source),last=t.at(-1),original=s.at(-1),prior=s.at(-2);
  const targetHamza=targetNext.letters[0],sourceHamza=sourceNext.letters[0];
  if(!last||!original||t.length!==s.length||last.base!==original.base||
    targetHamza?.base!==ALEF||!sourceHamza||!HAMZA_FAMILY.has(sourceHamza.base)||!sourceHamza.vowel)return false;
  const targetKey=tanwinSkeleton(targetNext),sourceKey=tanwinSkeleton(sourceNext);
  // A source standalone hamzah followed by a written alif corresponds to
  // the single alif carrying the long vowel in this Warsh spelling.
  // Nāfiʿ's anjaytanā and Ḥafṣ's anjānā are a named farsh difference
  // (Shāṭibiyyah 644, al-Wāfī f141), with the same initial qaṭʿ vowel.
  const farshAnjaytana=targetKey==="انجيتنا"&&sourceKey==="انجينا";
  if(!targetKey.startsWith("ا")||!(sourceKey===targetKey||sourceKey==="ا"+targetKey||farshAnjaytana)||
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

/** A corpus in the Kūfan count has the verses of the lexical text. Where a
 * verse has the same number of words, and every word found so far stands in
 * its own place, the words between two changed neighbours stand there too. */
function sameCount(target: readonly Indexed[], source: readonly Indexed[], found: Map<number, Array<Word | undefined>>): void {
  const verses = (words: readonly Indexed[]) => {
    const out = new Map<number, Word[]>();
    for (const { ayah, word } of words) out.set(ayah, [...(out.get(ayah) ?? []), word]);
    return out;
  };
  const lexical = verses(source);
  for (const [ayah, words] of verses(target)) {
    // The lexical text writes the basmalah before the first verse.
    const all = lexical.get(ayah) ?? [], own = all.slice(all.length > words.length && ayah === 1 ? 4 : 0), row = found.get(ayah) ?? [];
    if (own.length === words.length && row.every((word, i) => word === undefined || word === own[i])) words.forEach((_, i) => { row[i] ??= own[i]; });
    found.set(ayah, row);
  }
}

/** Align complete caller-supplied Warsh sūrah streams to the already bundled
 * Tanzil stream. Return exact matches supported by one adjacent exact match, and weak
 * matches supported by two; leave isolated matches unclassified. */
export function alignedTanzilWords(corpus: RiwayahCorpus, tanzil: ReadonlyMap<string, string>, surah: number, ayah: number): readonly (Word | undefined)[] | undefined {
  // A complete corpus in any transmitted count (al-Dānī, al-Bayān: 6204 to
  // 6236). A partial one gives the global alignment too little to hold on to.
  if (corpus.size < 6204 || corpus.size > 6236) return undefined;
  let bySurah = cache.get(corpus); if (!bySurah) { bySurah = new Map(); cache.set(corpus, bySurah); }
  let byAyah = bySurah.get(surah);
  if (!byAyah) {
    const warsh: Indexed[] = [], source: Indexed[] = [];
    for (let a = 1; ; a++) {
      const text = corpus.get(surah, a); if (text === undefined) break;
      for (const word of tokenize(text, { profile: "kfgqpc" }).words) warsh.push({ ayah: a, index: word.index, word });
    }
    for (let a = 1; ; a++) {
      const text = tanzil.get(`${surah}|${a}`); if (text === undefined) break;
      for (const word of tokenize(text).words) {
        source.push({ ayah: a, index: word.index, word });
        places.set(word, `${surah}:${a}:${word.index}`);
      }
    }
    const pairs = alignWords(warsh.map(x => x.word), source.map(x => x.word));
    byAyah = new Map();
    for (let i = 0; i < warsh.length; i++) {
      const target = warsh[i]!;
      let match = pairs[i];
      let naqlQaAnchored = false;
      const row = byAyah.get(target.ayah) ?? []; byAyah.set(target.ayah, row);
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
        warsh[i-1]&&source[left.sourceIndex]&&source[left.sourceIndex+1]&&
        naqlPredecessorMatches(warsh[i-1]!.word,source[left.sourceIndex]!.word,target.word,source[left.sourceIndex+1]!.word)){
        match={sourceIndex:left.sourceIndex+1,strength:"weak"};
        naqlQaAnchored=true;
      }
      // At the end of a stream, an exact qaṭʿ word can also be anchored by
      // its tanwīn predecessor and an exact word on the other side of that
      // predecessor, even if its source writes the hamzah seat differently.
      const left2=pairs[i-2],previousTarget=warsh[i-1]?.word,previousSource=left&&source[left.sourceIndex]?.word;
      const candidateSource=match&&source[match.sourceIndex]?.word;
      if(!naqlQaAnchored&&match?.strength==="exact"&&left?.strength==="weak"&&left2?.strength==="exact"&&
        left.sourceIndex===left2.sourceIndex+1&&match.sourceIndex===left.sourceIndex+1&&
        previousTarget&&previousSource&&candidateSource&&target.word.letters[0]?.base===ALEF&&
        HAMZA_FAMILY.has(candidateSource.letters[0]?.base??-1)&&
        target.word.letters[0]?.vowel===candidateSource.letters[0]?.vowel&&
        tanwinSeatPredecessorMatches(previousTarget,previousSource))naqlQaAnchored=true;
      if (!match) continue;
      const leftExact = left?.strength === "exact" && left.sourceIndex === match.sourceIndex - 1;
      const rightExact = right?.strength === "exact" && right.sourceIndex === match.sourceIndex + 1;
      let anchored = naqlQaAnchored || (match.strength === "exact" ? leftExact || rightExact : leftExact && rightExact);
      // At the beginning of a sūrah there is no preceding word to serve as
      // a left anchor. Two consecutive exact words on the right establish the
      // position of an otherwise weak first-word match.
      const rightSecond = pairs[i + 2];
      if (!anchored && i === 0 && match.strength === "weak" && rightExact && rightSecond?.strength === "exact" &&
          rightSecond.sourceIndex === match.sourceIndex + 2) anchored = true;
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
      const right2=pairs[i+2],next=pairs[i+1],targetNext=warsh[i+1]?.word;
      const sourceNext=source[match.sourceIndex+1]?.word;
      if(!anchored&&match.strength==="exact"&&right2?.strength==="exact"&&
        right2.sourceIndex===match.sourceIndex+2&&(!next||next.sourceIndex===match.sourceIndex+1)&&
        targetNext&&sourceNext&&source[match.sourceIndex]&&
        naqlPredecessorMatches(target.word,source[match.sourceIndex]!.word,targetNext,sourceNext))anchored=true;
      if (anchored) row[target.index] = source[match.sourceIndex]?.word;
    }
    if (corpus.size === 6236) sameCount(warsh, source, byAyah);
    bySurah.set(surah, byAyah);
  }
  return byAyah.get(ayah);
}
