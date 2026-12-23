/** Independent-sign diagnostic. The engine never reads these KFGQPC hints.
 * A sign may represent naql or another changed hamzah, so the raw four cells
 * are not by themselves proof of waṣl or qaṭʿ. No corpus text is written. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA, HAMZA_FAMILY, HAMZAT_WASL, HEH, KAF, LAM, MEEM, SMALL_WAW, SMALL_YEH, TEH, WAW, YEH } from "../../src/chars.js";
import { alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../../src/riwayat/warsh/aligned-farsh.js";
import { isSakin, tokenize, type Word } from "../../src/tokenizer.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { independentHafsWords, independentIbdalCorresponds } from "./independent-ibdal.js";
type Cell = "yes/yes" | "yes/no" | "no/yes" | "no/no";
type Family = "iqlab" | "silent" | "source-silent-hamza-seat" | "naql-carrier" | "sila" | "independent-sila" | "aligned-ibdal" | "independent-ibdal" | "independent-lin-seat" | "independent-cross-hamza" | "cross-vowel-agreement" | "independent-same-hamza" | "same-hamza-source-agreement" | "prefixed-wasl" | "article-naql" | "contracted-article-naql" | "cross-word-naql" | "cross-verse-naql";
type FamilyResult = { cells:Record<Cell,number>; mixed:Array<{ref:string;cell:Cell;reason:string}>; skipped:number; skippedSites:Array<{ref:string;reason:string}>; notes:Array<{ref:string;reason:string}> };
export interface EvidenceResult { verses: number; cells: Record<Cell, number>; sourceClasses: Record<string, number>; sourceExceptions:Array<{ref:string;source:string;reason:string}>; duplicateNaql:string[]; mixed: Array<{ref:string;cell:Cell;sign:string;candidate:string;source:string;reason:string}>; families:Record<Family,FamilyResult>; independentFirstRadical:{checked:number;issues:string[]}; }

// Independently inspected words beginning with al-, including al-ladhī
// and al-ladhīna.
// Al-Wāfī on 390–391 describes waṣl with the article; on 373 it gives
// al-ladhīna after a preceding word in a discussion of connected speech.
const unalignedArticleWasl = new Set([
  "2:282@126","3:145@160","4:145@148","4:161@174","9:44@19","9:61@32","9:73@18",
  "10:5@189","21:87@72","22:13@59","24:12@35","33:53@280","33:58@19",
  "33:73@119","48:5@12","57:12@14","85:10@26",
]);

/** Source-side check implemented independently of the naql pass. It uses
 * letters, vowels, tanwīn and explicit sukūn, never source outcome signs. */
const sourceSakin=(l:Word["letters"][number])=>l.sukun||(!l.vowel&&!l.tanwin&&!l.shadda);
const wafiSection=(lines:readonly number[])=>lines.includes(1081)?"f465":lines.includes(977)?"f377":
  lines.includes(862)?"f290":lines.includes(224)?"c140":lines.includes(183)?"c119":"c133";
function originalSakinEvidence(word:Word):boolean {
  const letters=word.letters,last=letters.at(-1),before=letters.at(-2);
  if(!last)return false;
  if(last.tanwin||[ALEF,ALEF_MAKSURA].includes(last.base)&&before?.tanwin)return true;
  const madd=(l:typeof last,preceding:typeof last|undefined)=>!l.sukun&&!l.vowel&&!l.tanwin&&!l.shadda&&
    (l.base===WAW&&preceding?.vowel==="damma"||[YEH,ALEF_MAKSURA].includes(l.base)&&preceding?.vowel==="kasra"||l.base===ALEF&&preceding?.vowel==="fatha");
  if(last.base===ALEF&&before?.base===WAW)return sourceSakin(before)&&!madd(before,letters.at(-3));
  if(last.base===ALEF)return false;
  return sourceSakin(last)&&!madd(last,before);
}
export async function evidenceAudit(): Promise<EvidenceResult> {
  const rows: Array<{sura_no:number;aya_no:number}> = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
  const corpus=loadRiwayahCorpus(rows), cells: Record<Cell,number>={"yes/yes":0,"yes/no":0,"no/yes":0,"no/no":0};
  const mixed: EvidenceResult["mixed"] = [], sourceExceptions:EvidenceResult["sourceExceptions"]=[], duplicateNaql:string[]=[], sourceClasses: Record<string, number> = {};
  const independentFirstRadical:EvidenceResult["independentFirstRadical"]={checked:0,issues:[]};
  const newFamily=():FamilyResult=>({cells:{"yes/yes":0,"yes/no":0,"no/yes":0,"no/no":0},mixed:[],skipped:0,skippedSites:[],notes:[]});
  const families:Record<Family,FamilyResult>={"iqlab":newFamily(),"silent":newFamily(),"source-silent-hamza-seat":newFamily(),"naql-carrier":newFamily(),"sila":newFamily(),"independent-sila":newFamily(),"aligned-ibdal":newFamily(),"independent-ibdal":newFamily(),"independent-lin-seat":newFamily(),"independent-cross-hamza":newFamily(),"cross-vowel-agreement":newFamily(),"independent-same-hamza":newFamily(),"same-hamza-source-agreement":newFamily(),"prefixed-wasl":newFamily(),"article-naql":newFamily(),"contracted-article-naql":newFamily(),"cross-word-naql":newFamily(),"cross-verse-naql":newFamily()};
  const record=(family:Family,ref:string,predicted:boolean,evidence:boolean,reason:()=>string)=>{
    const cell:Cell=`${predicted?"yes":"no"}/${evidence?"yes":"no"}`;
    families[family].cells[cell]++;
    if(predicted!==evidence)families[family].mixed.push({ref,cell,reason:reason()});
  };
  const tanzil = new Map<string, string>();
  for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
    const [s,a,text] = line.split("|"); if(s && a && text) tanzil.set(`${s}|${a}`,text);
  }
  const independent=existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")?independentHafsWords(corpus):undefined;
  for (const [i,row] of rows.entries()) {
    const text=corpus.get(row.sura_no,row.aya_no)!, words=tokenize(text,{profile:"kfgqpc"}).words;
    const annotations=annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus}).annotations;
    const naqlRanges=new Set<string>();
    for(const a of annotations)if(a.rule==="naql"){
      const range=a.range.join(":");
      if(naqlRanges.has(range))duplicateNaql.push(`${row.sura_no}:${row.aya_no}@${range}`);
      else naqlRanges.add(range);
    }
    const aligned=alignedTanzilWords(corpus,tanzil,row.sura_no,row.aya_no,NAFI_ALIGNMENT_POLICY);
    // A verse-start carrier is checked against the previous verse's final
    // aligned word. This is the connected reading within one sūrah.
    const first=words[0]?.letters[0],previousText=row.aya_no>1?corpus.get(row.sura_no,row.aya_no-1):undefined;
    if(first?.base===ALEF&&previousText){
      const before=tokenize(previousText,{profile:"kfgqpc"}).words.at(-1)!;
      const sourceBefore=alignedTanzilWords(corpus,tanzil,row.sura_no,row.aya_no-1,NAFI_ALIGNMENT_POLICY)?.[before.index];
      const sourceInitial=aligned?.[0]?.letters[0],ref=`${row.sura_no}:${row.aya_no}@${first.start}`;
      if(!sourceBefore||!sourceInitial||!(HAMZA_FAMILY.has(sourceInitial.base)||sourceInitial.base===HAMZAT_WASL)){
        const reason=!sourceBefore||!sourceInitial?"one or both boundary words lack an anchored source":"source begins with neither qaṭʿ nor waṣl alif";
        families["cross-verse-naql"].skipped++;families["cross-verse-naql"].skippedSites.push({ref,reason});
      }else{
        const evidence=HAMZA_FAMILY.has(sourceInitial.base)&&originalSakinEvidence(sourceBefore);
        const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]<=first.start&&a.range[1]>=first.end);
        record("cross-verse-naql",ref,predicted,evidence,()=>"the source and verse-boundary transfer require an individual decision (226; al-Wāfī c142)");
        if(predicted&&evidence){
          const sl=sourceBefore.letters.at(-1),sp=sourceBefore.letters.at(-2);
          const sourceTanwin=!!sl?.tanwin||!!sl&&[ALEF,ALEF_MAKSURA].includes(sl.base)&&!!sp?.tanwin;
          const tl=before.letters.at(-1),tp=before.letters.at(-2),carrier=tl?.base===ALEF&&tp?.base===WAW?tp:tl;
          if(!!first.vowel&&!!sourceInitial.vowel&&first.vowel!==sourceInitial.vowel||
            !sourceTanwin&&(!carrier?.vowel||carrier.vowel!==sourceInitial.vowel))
            families["cross-verse-naql"].notes.push({ref,reason:"the transferred vowel is unavailable or differs; the site remains unresolved"});
        }
      }
    }
    for(let j=1;j<words.length;j++){
      const before=words[j-1]!,after=words[j]!,first=after.letters[0];
      if(first?.base!==ALEF)continue;
      const sourceBefore=aligned?.[j-1],sourceAfter=aligned?.[j],ref=`${row.sura_no}:${row.aya_no}@${first.start}`;
      const sourceInitial=sourceAfter?.letters[0];
      if(!sourceBefore||!sourceInitial||!(HAMZA_FAMILY.has(sourceInitial.base)||sourceInitial.base===HAMZAT_WASL)){
        const reason=!sourceBefore||!sourceInitial?"one or both words lack an anchored source":"source begins with neither qaṭʿ nor waṣl alif";
        families["cross-word-naql"].skipped++;families["cross-word-naql"].skippedSites.push({ref,reason});continue;
      }
      const evidence=HAMZA_FAMILY.has(sourceInitial.base)&&originalSakinEvidence(sourceBefore);
      const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]>=before.start&&a.range[0]<after.start&&a.range[1]>=first.end);
      const left=tanwinSkeleton(before),right=tanwinSkeleton(after);
      record("cross-word-naql",ref,predicted,evidence,()=>left==="ان"&&right==="اسر" ?
        "Nāfiʿ reads isri with waṣl, unlike the aligned Ḥafṣ qaṭʿ (765; al-Wāfī f223)" :
        left==="قل"&&right==="اولو" ? "Nāfiʿ has the sākin imperative qul where Ḥafṣ has qāla (1023; al-Wāfī f415)" :
        left==="بلغ"&&right==="امره" ? "Nāfiʿ has tanwīn on bālighun where Ḥafṣ omits it (1074; al-Wāfī f458)" :
        "source and target need an individual farsh or alignment decision (226; al-Wāfī c142)");
      if(predicted&&evidence){
        if(right==="انجيتنا"&&sourceAfter&&tanwinSkeleton(sourceAfter)==="انجينا")
          families["cross-word-naql"].notes.push({ref,reason:"Nāfiʿ reads anjaytanā where Ḥafṣ reads anjānā; both start with fatḥ qaṭʿ (644; al-Wāfī f141)"});
        if(left==="كفاا"&&tanwinSkeleton(sourceBefore)==="كفوا")
          families["cross-word-naql"].notes.push({ref,reason:"Nāfiʿ retains the hamzah in kufuʾan where Ḥafṣ substitutes wāw; both have final tanwīn before aḥad (226, 460–461; al-Wāfī c142, f11)"});
        const sl=sourceBefore.letters.at(-1),sp=sourceBefore.letters.at(-2);
        const sourceTanwin=!!sl?.tanwin||!!sl&&[ALEF,ALEF_MAKSURA].includes(sl.base)&&!!sp?.tanwin;
        const tl=before.letters.at(-1),tp=before.letters.at(-2),carrier=tl?.base===ALEF&&tp?.base===WAW?tp:tl;
        const carrierMismatch=!!first.vowel&&!!sourceInitial.vowel&&first.vowel!==sourceInitial.vowel;
        const precedingMismatch=!sourceTanwin&&!!carrier?.vowel&&!!sourceInitial.vowel&&carrier.vowel!==sourceInitial.vowel;
        const precedingMissing=!sourceTanwin&&!carrier?.vowel;
        if(carrierMismatch||precedingMismatch||precedingMissing){
          const reason=right==="انا"&&carrierMismatch ? "Nāfiʿ reads the second clause declaratively as innā, unlike the aligned Ḥafṣ interrogative; its kasrah transfers (226, 791–792; al-Wāfī c142, f241)" :
            right==="ان"&&left==="صفحا" ? "Nāfiʿ reads in with kasrah where Ḥafṣ has an with fatḥah (1020; al-Wāfī f412)" :
            right==="اسس" ? "Nāfiʿ reads ussisa with ḍammah where Ḥafṣ reads assasa (735; al-Wāfī f200)" :
            right==="احسب"&&left==="الم" ? "opening mīm before aḥasiba has its separate naql and length choices (176, 226; al-Wāfī c142)" :
            "a written transferred vowel is unavailable or differs; the site remains unresolved";
          families["cross-word-naql"].notes.push({ref,reason});
        }
      }
    }
    for(const word of words) {
      const sourceLetters=aligned?.[word.index]?.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
      const target=word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
      const independentWord=independent?.get(`${row.sura_no}:${row.aya_no}`)?.[word.index];
      const independentLetters=independentWord?.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
      if(target[0]?.base===HAMZA&&target[0].vowel==="fatha"&&target[1]?.base===ALEF&&target[2]){
        const ref=`${row.sura_no}:${row.aya_no}@${target[1].start}`;
        const sourcePair=(letters:typeof sourceLetters)=>!!letters&&HAMZA_FAMILY.has(letters[0]?.base??-1)&&letters[0]?.vowel==="fatha"&&
          HAMZA_FAMILY.has(letters[1]?.base??-1)&&letters[1]?.vowel==="fatha"&&!!letters[2]&&letters[2].base===target[2]?.base&&
          (letters[2].shadda||sourceSakin(letters[2]));
        if(!independentLetters){
          families["independent-same-hamza"].skipped++;
          families["independent-same-hamza"].skippedSites.push({ref,reason:"no independently anchored source word"});
        }else{
          const evidence=sourcePair(independentLetters),predicted=annotations.some(a=>a.rule==="hamzatayn-kalima"&&a.range[0]===target[1]!.start);
          record("independent-same-hamza",ref,predicted,evidence,()=>target[2]?.base===LAM&&independentLetters[1]?.base===ALEF ?
            "the interrogative article has waṣl after the first hamzah, not two open qaṭʿ hamzahs (192–194; al-Wāfī c123)" :
            target[2]?.base===DAGGER_ALIF ? "Nāfiʿ's interrogative ā-mantum has an extra hamzah compared with Ḥafṣ (189–191; al-Wāfī c121)" :
            tanwinSkeleton(word)==="ااعجمي" ? "both sources write alif; the interaction of the general two readings and the specific tashīl description remains flagged (183–185; al-Wāfī c119–c120)" :
            "the consonant after the second hamzah is moving, so the ordinary before-sākin test is inapplicable (183–184; al-Wāfī c119)");
          if(sourceLetters)record("same-hamza-source-agreement",ref,sourcePair(sourceLetters),evidence,()=>"the two aligned source forms differ (183–184; al-Wāfī c119)");
          else {families["same-hamza-source-agreement"].skipped++;families["same-hamza-source-agreement"].skippedSites.push({ref,reason:"no anchored Tanzil source word"});}
        }
      }
      const beforeWord=word.index>0?words[word.index-1]:row.aya_no>1&&corpus.get(row.sura_no,row.aya_no-1)?
        tokenize(corpus.get(row.sura_no,row.aya_no-1)!,{profile:"kfgqpc"}).words.at(-1):undefined;
      const previousLast=beforeWord?.letters.at(-1),previousBefore=beforeWord?.letters.at(-2);
      const previousHamza=previousLast?.base===ALEF&&isSakin(previousLast)&&previousBefore&&HAMZA_FAMILY.has(previousBefore.base)?previousBefore:previousLast;
      const initial=word.letters[0];
      if(initial?.base===ALEF&&word.letters[1]&&previousHamza&&HAMZA_FAMILY.has(previousHamza.base)&&previousHamza.vowel){
        const ref=`${row.sura_no}:${row.aya_no}@${initial.start}`;
        const prediction=annotations.find(a=>a.rule==="hamzatayn-kalimatayn"&&a.range[0]<=initial.start&&a.range[1]>=initial.end);
        const original=independentWord?.letters[0];
        const declared=prediction&&/second qaṭʿ hamzah has (fatha|kasra|damma)/u.exec(prediction.derivation)?.[1];
        if(declared){
          const tanzilInitial=aligned?.[word.index]?.letters[0];
          const tanzilMatch=!!tanzilInitial&&HAMZA_FAMILY.has(tanzilInitial.base)&&tanzilInitial.vowel===declared;
          if(!original){
            families["cross-vowel-agreement"].skipped++;
            families["cross-vowel-agreement"].skippedSites.push({ref,reason:
              "the independent source word is not anchored, so source agreement cannot be assessed (206–212; al-Wāfī c129–c131)"});
          }else if(!tanzilInitial){
            families["cross-vowel-agreement"].skipped++;
            families["cross-vowel-agreement"].skippedSites.push({ref,reason:
              "the Tanzil source word is not anchored, so source agreement cannot be assessed (206–212; al-Wāfī c129–c131)"});
          }else{
            const independentMatch=HAMZA_FAMILY.has(original.base)&&original.vowel===declared;
            record("cross-vowel-agreement",ref,tanzilMatch,independentMatch,()=>
              "the two source alignments disagree about the original second-hamzah vowel (206–212; al-Wāfī c129–c131)");
          }
        }
        if(!original){
          families["independent-cross-hamza"].skipped++;
          families["independent-cross-hamza"].skippedSites.push({ref,reason:"no independently anchored source word"});
        }else{
          const evidence=HAMZA_FAMILY.has(original.base)&&!!original.vowel;
          record("independent-cross-hamza",ref,!!prediction,evidence,()=>
            `the second hamzah or its lexical reading needs a source decision (206–212; al-Wāfī c129–c131)`);
          if(declared&&evidence&&original.vowel!==declared)
            families["independent-cross-hamza"].notes.push({ref,reason:"the source hamzah vowel differs from the derived reading (206–212; al-Wāfī c129–c131)"});
        }
      }
      const targetLast=word.letters.at(-1),targetHa=targetLast&&[SMALL_WAW,SMALL_YEH].includes(targetLast.base)?word.letters.at(-2):targetLast;
      const nextWord=words[word.index+1]??(word.index===words.length-1&&corpus.get(row.sura_no,row.aya_no+1)?
        tokenize(corpus.get(row.sura_no,row.aya_no+1)!,{profile:"kfgqpc"}).words[0]:undefined);
      if(targetHa?.base===HEH&&nextWord?.letters[0]&&HAMZA_FAMILY.has(nextWord.letters[0].base)){
        const ref=`${row.sura_no}:${row.aya_no}@${targetHa.start}`;
        const predicted=annotations.some(a=>a.rule==="sila-ha-kinayah"&&a.range[0]===targetHa.start);
        const sourceLast=independentWord?.letters.at(-1),sourceSmall=!!sourceLast&&[SMALL_WAW,SMALL_YEH].includes(sourceLast.base);
        const sourceHa=sourceSmall?independentWord?.letters.at(-2):sourceLast;
        if(!sourceHa||sourceHa.base!==HEH){
          families["independent-sila"].skipped++;
          families["independent-sila"].skippedSites.push({ref,reason:"no independently anchored corresponding final hāʾ"});
        }else{
          // A small yāʾ after the feminine demonstrative's hāʾ is a long
          // vowel, but the hāʾ is not the masculine pronominal hāʾ.
          const sourceDemonstrative=!!independentWord&&/^(?:و|ف|ب|ل|ك)?هذه$/u.test(tanwinSkeleton(independentWord));
          const evidence=sourceSmall&&!sourceDemonstrative&&sourceHa.vowel===targetHa.vowel;
          record("independent-sila",ref,predicted,evidence,()=>tanwinSkeleton(word)==="فالقه"&&sourceHa.sukun ?
            "Ḥafṣ has sukūn in fa-alqih; Warsh links its hāʾ (161–163; al-Wāfī c110)" :
            "the independent Ḥafṣ hāʾ and this Warsh linkage require an individual comparison (158–159; al-Wāfī c109)");
        }
      }
      // Independently compare an article lām and its source spelling. The
      // Ḥafṣ form supplies its original sukūn and following qaṭʿ; the Warsh
      // spelling supplies the transferred vowel. No outcome sign is read.
      for(let j=0;j+2<word.letters.length;j++){
        const alif=word.letters[j]!,lam=word.letters[j+1]!;
        if(alif.base!==ALEF||lam.base!==LAM||!word.letters.slice(0,j).every(l=>[WAW,FEH,BEH,KAF,LAM].includes(l.base)))continue;
        const ref=`${row.sura_no}:${row.aya_no}@${lam.start}`,source=aligned?.[word.index]?.letters;
        const sourceArticle=source?.findIndex(l=>l.base===HAMZAT_WASL)??-1;
        if(!source||sourceArticle<0||source[sourceArticle+1]?.base!==LAM||!source[sourceArticle+2]){
          const reason=!source?"no anchored source word": "source word does not have a corresponding article alif and lām";
          families["article-naql"].skipped++;families["article-naql"].skippedSites.push({ref,reason});continue;
        }
        const sourceLam=source[sourceArticle+1]!,hamza=source[sourceArticle+2]!;
        const evidence=sourceSakin(sourceLam)&&HAMZA_FAMILY.has(hamza.base)&&!!hamza.vowel&&hamza.vowel===lam.vowel;
        const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]===lam.start);
        record("article-naql",ref,predicted,evidence,()=>"the source article and target lām need individual comparison (Shāṭibiyyah 226; al-Wāfī c142)");
      }
      // After li-/la-, the article alif is absent from the written target.
      // Compare its lām and following source hamzah at the aligned position.
      for(let j=0;j+2<word.letters.length;j++){
        const prefix=word.letters[j]!,lam=word.letters[j+1]!,carrier=word.letters[j+2]!;
        if(prefix.base!==LAM||!["kasra","fatha"].includes(prefix.vowel??"")||lam.base!==LAM||
          !word.letters.slice(0,j).every(l=>[WAW,FEH].includes(l.base)))continue;
        const ref=`${row.sura_no}:${row.aya_no}@${lam.start}`,source=aligned?.[word.index]?.letters;
        if(!source||source[j]?.base!==LAM||source[j+1]?.base!==LAM||!source[j+2]){
          const reason=!source?"no anchored source word":"source prefix shape differs";
          families["contracted-article-naql"].skipped++;families["contracted-article-naql"].skippedSites.push({ref,reason});continue;
        }
        const sourceLam=source[j+1]!,hamza=source[j+2]!;
        const evidence=sourceSakin(sourceLam)&&HAMZA_FAMILY.has(hamza.base);
        const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]===lam.start);
        record("contracted-article-naql",ref,predicted,evidence,()=>"source and contracted article require an individual decision (226; al-Wāfī c142)");
        if(predicted&&evidence&&(hamza.vowel!==lam.vowel||carrier.base!==ALEF))
          families["contracted-article-naql"].notes.push({ref,reason:"the target carrier or transferred vowel differs; the site remains unresolved"});
      }
      // Compare only positional alignments whose surrounding letter skeletons
      // agree. The source is also an engine input for some annotations, so
      // this matrix is an audit of consistency, not fully independent proof.
      if(sourceLetters && sourceLetters.length===target.length){
        const canonical=(b:number)=>b===ALEF_MAKSURA?YEH:b===DAGGER_ALIF||b===HAMZAT_WASL||HAMZA_FAMILY.has(b)?ALEF:b;
        for(let j=1;j+1<target.length;j++){
          const letter=target[j]!, original=sourceLetters[j]!;
          if(letter.base!==ALEF || !(original.base===HAMZAT_WASL || HAMZA_FAMILY.has(original.base)) ||
            !target.slice(0,j).every(l=>[WAW,FEH,BEH,KAF,LAM,TEH,ALEF].includes(l.base)) ||
            target.some((l,k)=>k!==j&&canonical(l.base)!==canonical(sourceLetters[k]!.base)))continue;
          const predicted=annotations.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===letter.start);
          const evidence=original.base===HAMZAT_WASL;
          const ref=`${row.sura_no}:${row.aya_no}@${letter.start}`;
          const stem=target.slice(j).map(l=>String.fromCodePoint(l.base)).join("");
          const following=words[word.index+1];
          const isri=stem==="اسر"&&!!following&&["باهلك","بعبادي"].includes(tanwinSkeleton(following));
          const ittaba=stem==="اتبع"&&target[j+1]?.shadda&&!!following&&tanwinSkeleton(following)==="سببا";
          record("prefixed-wasl",ref,predicted,evidence,()=>evidence ?
            "aligned source has waṣl but the engine did not annotate it; assess the individual alignment (Shāṭibiyyah 174; al-Wāfī c114)" :
            isri ? "Nāfiʿ reads this isri imperative with waṣl, unlike the aligned Ḥafṣ form (765; al-Wāfī f223)" :
            ittaba ? "Nāfiʿ reads ittabaʿa with waṣl and doubled tāʾ, unlike the aligned Ḥafṣ form (849; al-Wāfī f283)" :
            "aligned source has qaṭʿ while the engine emits waṣl; assess a possible farsh difference and alignment (174; al-Wāfī c114)");
        }
      }
      for(const letter of word.letters){
        const ref=`${row.sura_no}:${row.aya_no}@${letter.start}`;
        const starts=(rule:string)=>annotations.some(a=>a.rule===rule&&a.range[0]===letter.start);
        const explanation=(rule:string)=>{
          const a=annotations.find(x=>x.rule===rule&&x.range[0]<=letter.start&&x.range[1]>=letter.end);
          return a ? `annotation: ${a.derivation} (${a.citation.text} ${a.citation.lines.join(", ")}); independent sign/source exception not yet adjudicated` :
            "no matching annotation; sign or source position needs an independent decision";
        };
        const iqlabReason=()=>ref==="8:76@208"?"joining into Barāʾah permits iqlāb; default sakt does not (Shāṭibiyyah 105–107, 290; al-Wāfī c73, c172)":
          ref==="43:58@76"?"aligned Tanzil confirms tanwīn before bāʾ although the small mīm is absent (Shāṭibiyyah 290; al-Wāfī c172)":explanation("iqlab");
        record("iqlab",ref,starts("iqlab"),letter.hints.includes(0x06e2),iqlabReason);
        record("silent",ref,starts("silent"),letter.hints.includes(0x06df),()=>explanation("silent"));
        if(letter.base===HEH||letter.base===MEEM){
          const next=word.letters[word.letters.indexOf(letter)+1];
          const small=!!next&&[SMALL_WAW,SMALL_YEH].includes(next.base);
          const sila=annotations.some(a=>(a.rule==="sila-ha-kinayah"||a.rule==="sila-mim-jam")&&a.range[0]===letter.start);
          const boundary = word.index===words.length-1 && corpus.get(row.sura_no,row.aya_no+1)===undefined;
          const demonstrative=letter.base===HEH&&/^(?:و|ف|ب|ل|ك)?هذه$/u.test(tanwinSkeleton(word));
          record("sila",ref,sila,small,()=>demonstrative&&small&&!sila ?
            "the small yāʾ is the long vowel of the feminine demonstrative, not masculine pronominal hāʾ (158–159; al-Wāfī c109)" : boundary && small && !sila ?
            "printed linkage is available on joining the next sūrah; the default is sakt (Shāṭibiyyah 103–104, 112, 158–159; al-Wāfī c73, c80, c109)" : explanation("sila-ha-kinayah"));
        }
        if(letter.base===ALEF){
          const naql=annotations.some(a=>a.rule==="naql"&&a.range[0]<=letter.start&&a.range[1]>=letter.end);
          record("naql-carrier",ref,naql,letter.hints.includes(0x06df),()=>explanation("naql"));
        }
        const index=target.indexOf(letter);
        if(letter.base===ALEF&&index>0&&HAMZA_FAMILY.has(target[index-1]!.base)&&target[index-1]!.vowel==="fatha"){
          const predicted=annotations.some(a=>a.rule==="silent"&&a.range[0]===letter.start&&
            a.derivation.startsWith("the written alif is additional to the source-attested first-person"));
          if(!sourceLetters||sourceLetters.length!==target.length||!aligned?.[word.index]||
            !independentIbdalCorresponds(word,aligned[word.index]!,index)){
            families["source-silent-hamza-seat"].skipped++;
            families["source-silent-hamza-seat"].skippedSites.push({ref,reason:"no anchored, positionally comparable Tanzil word"});
          }else{
            // The engine strips this field before using the source word;
            // here it is independent evidence, not a rule predicate.
            const evidence=sourceLetters[index]?.base===ALEF&&sourceLetters[index]?.silent==="always";
            record("source-silent-hamza-seat",ref,predicted,!!evidence,()=>
              "compare the source's independent silent-alif sign with the aḏbaḥ stem (1000; al-Wāfī f397)");
          }
        }
        if(letter.base===ALEF&&index>0&&target[index+1]?.base===YEH){
          const predicted=annotations.some(a=>a.rule==="silent"&&a.range[0]===letter.start&&a.derivation.startsWith("the written alif before this līn yāʾ"));
          if(!independentLetters||independentLetters.length!==target.length||!independentWord||
            !independentIbdalCorresponds(word,independentWord,index)){
            families["independent-lin-seat"].skipped++;
            families["independent-lin-seat"].skippedSites.push({ref,reason:"no independently anchored, positionally comparable source word"});
          }else{
            const evidence=independentLetters[index]?.base===ALEF&&independentLetters[index]?.sukun&&
              independentLetters[index-1]?.vowel==="fatha"&&independentLetters[index+1]?.base===YEH&&
              independentLetters[index+1]?.sukun&&HAMZA_FAMILY.has(independentLetters[index+2]?.base??-1);
            record("independent-lin-seat",ref,predicted,!!evidence,()=>
              "compare the source's consonant sequence with the explicitly pronounced tayʾasū/shayʾ forms (179–181; al-Wāfī c117)");
          }
        }
        const firstRadical=annotations.find(a=>a.rule==="ibdal-hamzah"&&a.range[0]===letter.start&&
          (a.derivation.startsWith("the aligned original has a sākin first-radical")||
           a.derivation.startsWith("this independently sourced first-radical sākin")));
        if(independentWord&&independentLetters&&independentLetters.length===target.length&&index>=0&&
          independentIbdalCorresponds(word,independentWord,index)){
          const original=independentLetters[index]!;
          const evidence=HAMZA_FAMILY.has(original.base)&&!HAMZA_FAMILY.has(letter.base)&&original.sukun;
          if(firstRadical){
            if(evidence&&index>0&&target[index-1]?.vowel===independentLetters[index-1]?.vowel)independentFirstRadical.checked++;
            else independentFirstRadical.issues.push(ref);
          }
          record("independent-ibdal",ref,starts("ibdal-hamzah"),evidence,()=>{
            const initial=word.letters[0];
            if(evidence&&initial?.base===ALEF&&annotations.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===initial.start))
              return "the substitution is pronounced only when starting on waṣl (173–174, 214; al-Wāfī c114, c133)";
            if(starts("ibdal-hamzah")&&HAMZA_FAMILY.has(original.base)&&original.vowel){
              const a=annotations.find(x=>x.rule==="ibdal-hamzah"&&x.range[0]===letter.start)!;
              return a.citation.lines.includes(1081)?"Nāfiʿ reads sāla with alif, with disputed etymology (1081; al-Wāfī f465)":
                `the independent Ḥafṣ hamzah is moving; the annotation is a different treatment (${a.citation.lines.join(", ")}; al-Wāfī ${wafiSection(a.citation.lines)})`;
            }
            if(starts("ibdal-hamzah")&&original.base===ALEF&&index>0&&HAMZA_FAMILY.has(independentLetters[index-1]!.base)&&
              annotations.some(a=>a.rule==="hamzatayn-kalima"&&a.range[0]===letter.start&&a.citation.lines.includes(183)))
              return "the source writes the softened second hamzah of aʾaʿjamī on alif; Warsh's selected ibdāl and tashīl are the same-word pair (183–184; al-Wāfī c119)";
            return explanation("ibdal-hamzah");
          });
        }else if(starts("ibdal-hamzah")){
          if(firstRadical)independentFirstRadical.issues.push(ref);
          families["independent-ibdal"].skipped++;
          families["independent-ibdal"].skippedSites.push({ref,reason:"no independently anchored, positionally comparable KFGQPC Ḥafṣ source word"});
        }
        if(sourceLetters && sourceLetters.length===target.length && index>=0){
          const original=sourceLetters[index]!;
          // A hamzah's seat can differ while the same hamzah is still read.
          // Count a substitution candidate only if the target is not itself
          // any member of the phonological hamzah family.
          const evidenced=HAMZA_FAMILY.has(original.base) && !HAMZA_FAMILY.has(letter.base) && original.sukun;
          record("aligned-ibdal",ref,starts("ibdal-hamzah"),evidenced,()=>{
            const initial=word.letters[0];
            if(evidenced&&initial?.base===ALEF&&annotations.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===initial.start))
              return "the replacement is pronounced when starting on hamzat al-waṣl; in connection the initial hamzah is omitted (173–174, 214; al-Wāfī c114, c133)";
            if(starts("ibdal-hamzah")&&HAMZA_FAMILY.has(original.base)&&original.vowel){
              const a=annotations.find(x=>x.rule==="ibdal-hamzah"&&x.range[0]===letter.start)!;
              return a.citation.lines.includes(1081)?"Nāfiʿ reads sāla with alif, with disputed etymology (1081; al-Wāfī f465)":
                `aligned source has a moving hamzah, outside the sākin-only evidence predicate; the annotation cites ${a.citation.lines.join(", ")} (al-Wāfī ${wafiSection(a.citation.lines)}); its individual ruling is not established by this comparison`;
            }
            if(starts("ibdal-hamzah")&&original.base===ALEF&&index>0&&HAMZA_FAMILY.has(sourceLetters[index-1]!.base)&&
              annotations.some(a=>a.rule==="hamzatayn-kalima"&&a.range[0]===letter.start&&a.citation.lines.includes(183)))
              return "the source writes the softened second hamzah of aʾaʿjamī on alif; Warsh's selected ibdāl and tashīl are the same-word pair (183–184; al-Wāfī c119)";
            return explanation("ibdal-hamzah");
          });
        } else if(starts("ibdal-hamzah")) {
          const annotation=annotations.find(a=>a.rule==="ibdal-hamzah"&&a.range[0]===letter.start)!;
          families["aligned-ibdal"].skipped++;
          families["aligned-ibdal"].skippedSites.push({ref,reason:
            `no positionally comparable aligned source; annotation cites ${annotation.citation.text} ${annotation.citation.lines.join(", ")}; independent adjudication remains open`});
        }
      }
      const first=word.letters[0]; if(first?.base!==ALEF) continue;
      const signs=first.hints.filter(x=>[0x06ea,0x06ec,0x06df].includes(x));
      const predicted=annotations.some(a=>a.rule==="hamzat-wasl"&&a.range[0]===first.start), evidence=signs.length>0;
      const cell:Cell=`${predicted?"yes":"no"}/${evidence?"yes":"no"}`;cells[cell]++;
      const sourceFirst=aligned?.[word.index]?.letters[0]?.base;
      const source=sourceFirst===undefined?"unaligned":sourceFirst===HAMZAT_WASL?"waṣl":HAMZA_FAMILY.has(sourceFirst)?"qaṭʿ":"other";
      const sourceKey=`${cell}:${source}`;sourceClasses[sourceKey]=(sourceClasses[sourceKey]??0)+1;
      if(predicted&&source!=="waṣl"){
        const key=tanwinSkeleton(word);
        const ref=`${row.sura_no}:${row.aya_no}@${first.start}`;
        const reason=source==="unaligned"&&key.startsWith("ال")&&unalignedArticleWasl.has(ref) ?
          "The target begins with al-; its initial is waṣl (al-Wāfī on Shāṭibiyyah 390–391; for al-ladhīna, also 373). The source word alignment remains unavailable." :
          row.sura_no===9&&row.aya_no===108&&first.start===1&&source==="other"&&key==="الذين" ?
          "The source has a prefixed wāw, while Nāfiʿ reads al-ladhīna without it (Shāṭibiyyah 735; al-Wāfī on 735). The target initial is the article's waṣl alif." :
          source==="qaṭʿ"&&key==="اسر" ? "Nāfiʿ reads this imperative with waṣl (Shāṭibiyyah 765; al-Wāfī f223)" :
          source==="qaṭʿ"&&key==="اتبع" ? "Nāfiʿ reads this ittabaʿa with waṣl and doubled tāʾ (849; al-Wāfī f283)" :
          "source position is unavailable or has another initial; its individual classification remains open";
        sourceExceptions.push({ref,source,reason});
      }
      if(predicted!==evidence) {
        const touches=annotations.filter(a=>a.range[0]<=first.start&&first.start<a.range[1]);
        const candidate=touches.some(a=>a.rule==="naql")?"engine naql candidate":touches.some(a=>a.rule==="hamzatayn-kalima"||a.rule==="hamzatayn-kalimatayn")?"engine changed-hamzah candidate":"unresolved";
        const ref=`${row.sura_no}:${row.aya_no}@${first.start}`;
        const reason=ref==="33:6@14" ? "Nāfiʿ retains the final hamzah of al-nabīʾ (Shāṭibiyyah 458–459; al-Wāfī f10). In connection its ḍammah precedes the fatḥah of awlā, so the second hamzah is replaced by wāw (209–212; al-Wāfī c131)." :
          source==="qaṭʿ" && candidate==="engine naql candidate" ? "Aligned source begins with qaṭʿ; the engine identifies transferred hamzah (Shāṭibiyyah 226, al-Wāfī c142). The source position supports the class, but the individual transfer is not independently proven" :
          source==="qaṭʿ" && candidate==="engine changed-hamzah candidate" ? "Aligned source begins with qaṭʿ; the engine identifies a changed hamzah (Shāṭibiyyah 183–184, 206–212; al-Wāfī c119, c129, c131). The individual treatment needs verification" :
          "Alignment or phonological treatment needs an independent decision";
        mixed.push({ref,cell,sign:signs.map(x=>`U+${x.toString(16).toUpperCase().padStart(4,"0")}`).join(",")||"none",candidate,source,reason});
      }
    }
    if(i%100===99) await new Promise<void>(resolve=>setImmediate(resolve));
  }
  return {verses:rows.length,cells,sourceClasses,sourceExceptions,duplicateNaql,mixed,families,independentFirstRadical};
}
export function renderEvidence(result: EvidenceResult): string {
  return `# Initial alif evidence diagnostic\n\nGenerated with \`node --import tsx tools/riwayat/evidence-audit.ts --write\`. The two axes are the emitted waṣl rule and the presence of U+06EA, U+06EC or U+06DF on a word-initial bare alif in ${result.verses} verses. A rounded zero or dot can instead refer to a changed or transferred qaṭʿ hamzah. Therefore these raw cells and the engine-derived candidate labels **do not prove** waṣl, qaṭʿ, or an exception; each mixed cell needs an independent source decision. The initial-alif table excludes prefixed alifs; a provisional aligned-source comparison appears below.\n\n| Rule / sign | Count |\n| --- | ---: |\n` + Object.entries(result.cells).map(([k,v])=>`| ${k} | ${v} |`).join("\n") + `\n\n## Independent source classification\n\n| Rule / sign / aligned Tanzil initial | Count |\n| --- | ---: |\n` + Object.entries(result.sourceClasses).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>`| ${k} | ${v} |`).join("\n") +
  `\n\n## Duplicate naql spans\n\n${result.duplicateNaql.length} duplicate spans: ${result.duplicateNaql.join(", ") || "none"}.\n` +
  `\n\n## Predicted waṣl with a different or unavailable source initial (${result.sourceExceptions.length})\n\n| Reference | Source | Decision or outstanding question |\n| --- | --- | --- |\n` + result.sourceExceptions.map(x=>`| ${x.ref} | ${x.source} | ${x.reason} |`).join("\n") +
  `\n\n## Mixed cells (${result.mixed.length})\n\n| Reference | Rule / sign | Sign | Candidate, not a verdict | Aligned source initial | Evidence and outstanding decision |\n| --- | --- | --- | --- | --- | --- |\n` + result.mixed.map(x=>`| ${x.ref} | ${x.cell} | ${x.sign} | ${x.candidate} | ${x.source} | ${x.reason} |`).join("\n") +
  `\n\n## Additional raw four-cell comparisons\n\nThese tests deliberately use broad sign or aligned-letter presence, not an adjudicated phonological interpretation. U+06DF has multiple uses, small letters can be lexical, and same-length source alignment does not identify every hamzah; therefore neither mixed cell is automatically an error or a justified exception. The engine itself reads written small letters, so the ṣilah comparison is not independent evidence of the rule. The prefixed-waṣl comparison requires a positionally aligned source with matching surrounding skeleton; the engine also uses that source, so it is not fully independent. Article-naql compares the aligned source's sākin article lām and qaṭʿ vowel with the written transferred vowel, and excludes positions without an anchored article source. Contracted-article-naql makes the analogous positional comparison after li- or la-. The engine now uses that source to assess confidence; the source comparisons were run before those changes. The cross-word and cross-verse naql comparisons check source sukūn or tanwīn and the next source hamzah without consulting outcome signs; their vowel differences are listed separately. The cross-verse comparison covers adjacent verses in the same sūrah, not sūrah boundaries. Unaligned and differently shaped words are outside the respective denominators. Skipped ibdāl predictions have no comparable source position. The independent-ibdal table instead uses the separately supplied KFGQPC Ḥafṣ corpus, which the engine does not read; its U+06E1 sukūn is normalized for this diagnostic. It compares anchored word and letter positions, and excludes all unaligned predictions. The separately counted first-radical annotations require the same preceding vowel in that independent source: ${result.independentFirstRadical.checked} match and ${result.independentFirstRadical.issues.length} remain incomparable or differ${result.independentFirstRadical.issues.length ? ` (${result.independentFirstRadical.issues.join(", ")})` : ""}. The broad naql-carrier comparison considers only alif positions. A complete evidence proof must adjudicate each mixed and skipped site.\n\n` +
  (Object.entries(result.families) as Array<[Family,FamilyResult]>).map(([name,f])=>`### ${name}\n\n| Rule / evidence | Count |\n| --- | ---: |\n${Object.entries(f.cells).map(([k,v])=>`| ${k} | ${v} |`).join("\n")}\n\nUncompared positions: ${f.skipped}.\n\n| Reference | Rule / evidence | Explanation or outstanding decision |\n| --- | --- | --- |\n${f.mixed.map(x=>`| ${x.ref} | ${x.cell} | ${x.reason} |`).join("\n")||"| — | — | No mixed sites. |"}\n${f.notes.length?`\n| Vowel-comparison reference | Evidence or outstanding decision |\n| --- | --- |\n${f.notes.map(x=>`| ${x.ref} | ${x.reason} |`).join("\n")}\n`:""}${f.skippedSites.length?`\n| Uncompared reference | Reason |\n| --- | --- |\n${f.skippedSites.map(x=>`| ${x.ref} | ${x.reason} |`).join("\n")}\n`:""}`).join("\n") + "\n";
}
/** Counts retain both mixed and skipped sites so neither disappears in a summary. */
export function summarizeEvidence(result:EvidenceResult) {
  return {verses:result.verses,cells:result.cells,sourceClasses:result.sourceClasses,
    sourceExceptions:result.sourceExceptions.length,duplicateNaql:result.duplicateNaql.length,
    mixed:result.mixed.length,independentFirstRadical:{checked:result.independentFirstRadical.checked,issues:result.independentFirstRadical.issues.length},
    families:Object.fromEntries(Object.entries(result.families).map(([name,f])=>[name,
      {cells:f.cells,mixed:f.mixed.length,skipped:f.skipped,notes:f.notes.length}]))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await evidenceAudit();const summary=summarizeEvidence(r);if(process.argv.includes("--write"))writeFileSync("reports/warsh-evidence-audit.md",process.argv.includes("--summary")?`# Evidence summary\n\nGenerated by \`node --import tsx tools/riwayat/evidence-audit.ts --summary --write\`. Mixed and skipped counts are not adjudications. Run without --summary for site details.\n\n\`\`\`json\n${JSON.stringify(summary,null,2)}\n\`\`\`\n`:renderEvidence(r));console.log(JSON.stringify(summary,null,2));}
