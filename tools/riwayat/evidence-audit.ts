/** Independent-sign diagnostic. The engine never reads these KFGQPC hints.
 * A sign may represent naql or another changed hamzah, so the raw four cells
 * are not by themselves proof of waṣl or qaṭʿ. No corpus text is written. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ALEF, ALEF_MAKSURA, BEH, DAGGER_ALIF, FEH, HAMZA, HAMZA_FAMILY, HAMZAT_WASL, HEH, KAF, LAM, MEEM, SMALL_WAW, SMALL_YEH, TEH, WAW, YEH } from "../../src/chars.js";
import { alignedTanzilGroups, alignedTanzilWords } from "../../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../../src/riwayat/warsh/aligned-farsh.js";
import { isSakin, tokenize, type Word } from "../../src/tokenizer.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { independentHafsMatches, independentIbdalCorresponds } from "./independent-ibdal.js";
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
// These are source decisions, not independent Ḥafṣ alignment claims.
const crossHamzaSourceDecisions:Record<string,string>={
  "15:61@16":"al-Wāfī expressly names jāʾa āla Lūṭ and gives both treatments of the second hamzah (206–207)",
  "21:98@24":"al-Wāfī expressly names hāʾulāʾi ālihatan: the second fatḥah hamzah becomes yāʾ after kasrah (209–212)",
  "54:41@17":"al-Wāfī expressly names jāʾa āla Firʿawn and gives both treatments of the second hamzah (206–207)",
  "26:3@52":"al-Wāfī expressly names al-samāʾi āyatan: the second fatḥah hamzah is replaced by yāʾ after kasrah (209–212)",
  "33:6@14":"Nāfiʿ retains the final hamzah of al-nabīʾ (458–459); its ḍammah precedes the fatḥah of awlā, giving wāw for the second hamzah (209–212; al-Wāfī on both passages)",
};
const sameHamzaSourceDecisions:Record<string,string>={
  "3:80@60":"the initial long vowel belongs to ātaynākum; Nāfiʿ's suffix differs from Ḥafṣ (564–565; al-Wāfī on 564–565)",
  "37:17@7":"the editions divide the words differently; the intervening wāw is moving for Warsh (995–996; al-Wāfī on 995–996)",
  "37:130@18":"Nāfiʿ reads āli yāsīn where Ḥafṣ reads ilyāsīn (999–1000; al-Wāfī on 999–1000)",
};
// These positions cannot be compared letter-for-letter with a single Ḥafṣ
// word. The cited readings establish the sounded vowel at each position;
// they do not turn the skipped comparison into an alignment claim.
const silentSeatSourceDecisions:Record<string,string>={
  ...Object.fromEntries(["2:90@214","3:112@279","3:181@152","4:154@93","5:22@119"].map(ref=>
    [ref,"Nāfiʿ retains the hamzah in the plural Prophet form; the following alif is a long vowel (458–459, 168–170; al-Wāfī on those lines)"])),
  "3:80@60":"Nāfiʿ reads ātaynākum with its initial long vowel, although the suffix differs from Ḥafṣ (564–565, 168–170; al-Wāfī on those lines)",
  ...Object.fromEntries(["7:122@19","20:70@8","26:48@8"].map(ref=>
    [ref,"the interrogative āmantum has a long alif from the third hamzah, unlike the Ḥafṣ form (189–191; al-Wāfī on those lines)"])),
  ...Object.fromEntries(["10:51@45","10:91@2"].map(ref=>
    [ref,"the interrogative āl-āna has a treated waṣl hamzah, with the stated long and short alternatives after naql (192–194; al-Wāfī on those lines)"])),
  "37:17@7":"the moving wāw precedes ābāʾunā; the initial alif is a long vowel (995–996, 168–170; al-Wāfī on those lines)",
  "37:130@18":"Nāfiʿ reads āli yāsīn with a long alif where Ḥafṣ reads ilyāsīn (999–1000; al-Wāfī on those lines)",
};
const finalAlifFarsh:Record<string,string>={
  "3:115@16":"Nāfiʿ reads the plural verb with tāʾ where Ḥafṣ reads yāʾ; its plural ending remains (566; al-Wāfī on 566)",
  "30:38@40":"Nāfiʿ reads the plural second-person verb with sākin wāw where Ḥafṣ reads a third-person verb with moving wāw (959; al-Wāfī on 959)",
};
const articleSourceDecisions:Record<string,string>={
  "7:1@2":"this lām names a disconnected opening letter in alif-lām-mīm-ṣād, not an article (177–178; al-Wāfī on 177–178)",
  "32:1@2":"this lām names a disconnected opening letter in alif-lām-mīm, not an article (177–178; al-Wāfī on 177–178)",
  "21:98@27":"al-Wāfī expressly identifies the two-word hamzah treatment in hāʾulāʾi ālihatan (209–212), rather than article-lām transfer",
  "27:63@137":"the initial belongs to the two-hamzah interrogative a-ilāhun, not an article (183–184, 195; al-Wāfī on those lines)",
  "54:25@3":"al-Wāfī expressly names a-ulqiya as a same-word two-hamzah interrogative (183–184, 195), not an article",
};
for(const ref of ["6:97@3","31:32@85","31:32@142","47:2@173","47:6@28","83:3@11","90:3@5"])
  articleSourceDecisions[ref]="the source alif is a medial long vowel before a lexical lām, not an article (226; al-Wāfī on 226)";
const skippedIbdalSourceDecisions:Record<string,string>={
  "3:13@178":"al-Wāfī explicitly includes yuʾayyid among first-radical fatḥah hamzahs replaced by wāw after ḍammah (215)",
  "4:151@111":"the verb has nūn for Nāfiʿ versus yāʾ for Ḥafṣ (611–612), with first-radical substitution (214–215; al-Wāfī on both passages)",
  "9:37@19":"al-Wāfī explicitly gives the replacement and assimilation in al-nasīʾ (224)",
  "10:15@99":"al-Wāfī explicitly gives liqāʾanā iʾti as a first-radical hamzah after waṣl (214–215)",
  "20:63@34":"al-Wāfī explicitly gives thumma iʾtū ṣaffan as a first-radical hamzah after waṣl (214–215)",
  "26:9@40":"the imperative of iʾtī has a sākin first-radical hamzah after waṣl, covered by al-Wāfī on 214–215",
  "41:10@83":"the dual imperative of iʾtī has a sākin first-radical hamzah after waṣl, covered by al-Wāfī on 214–215",
  "45:24@104":"the imperative iʾtū has a sākin first-radical hamzah after waṣl, covered by al-Wāfī on 214–215",
  "33:53@275":"al-Wāfī gives replacement of a sākin first-radical hamzah (214–215); the following Prophet word has a separate Nāfiʿ reading (458–459)",
  "48:10@206":"the verb has nūn for Nāfiʿ versus yāʾ for Ḥafṣ (1041), with first-radical substitution (214–215; al-Wāfī on both passages)",
  "90:20@20":"al-Wāfī records the hamzah-derived and wāw-derived analyses (220) and the different transmitted forms (1114); the origin remains disputed",
  "104:8@22":"al-Wāfī records the hamzah-derived and wāw-derived analyses (220) and the different transmitted forms (1114); the origin remains disputed",
};

/** Source-side check implemented independently of the naql pass. It uses
 * letters, vowels, tanwīn and explicit sukūn, never source outcome signs. */
const sourceSakin=(l:Word["letters"][number])=>l.sukun||(!l.vowel&&!l.tanwin&&!l.shadda);
const wafiSection=(lines:readonly number[])=>lines.includes(1081)?"f465":lines.includes(977)?"f377":
  lines.includes(862)?"f290":lines.includes(224)?"c140":lines.includes(183)?"c119":"c133";
/** A moving hamzah is outside the sākin-only matrix predicate. Check the
 * separately transmitted treatment before describing its mixed cell. */
function movingIbdalReason(word:Word,source:Word,index:number,lines:readonly number[],derivation:string,hasPair:boolean):string|undefined {
  const t=word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
  const s=source.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
  const letter=t[index],original=s[index];
  if(!letter||!original||!HAMZA_FAMILY.has(original.base)||!original.vowel)return undefined;
  if(lines.includes(215)&&derivation.startsWith("in this listed fāʾ-hamzah family")&&
    original.vowel==="fatha"&&s[index-1]?.vowel==="damma"&&letter.base===WAW&&letter.vowel==="fatha"&&
    t[index-1]?.vowel==="damma"&&independentIbdalCorresponds(word,source,index))
    return "the listed first radical is open after ḍammah and is replaced by a moving wāw; the sākin-only predicate does not cover it (215; al-Wāfī on 214–215)";
  if(lines.includes(183)&&hasPair&&index===1&&HAMZA_FAMILY.has(s[0]?.base??-1)&&
    s[0]?.vowel==="fatha"&&original.vowel==="fatha"&&[ALEF,DAGGER_ALIF].includes(letter.base))
    return "the source has two open hamzahs in one word; the selected ibdāl of the second is outside the sākin-only predicate (183–184; al-Wāfī on 183–184)";
  if(lines.includes(183)&&hasPair&&index===0&&letter.base===ALEF&&t[1]?.base===DAGGER_ALIF&&
    s[0]?.vowel==="fatha"&&HAMZA_FAMILY.has(s[1]?.base??-1)&&s[1]?.vowel==="fatha"&&
    !!s[2]&&(s[2].shadda||sourceSakin(s[2])))
    return "one written long alif represents the selected ibdāl of two open hamzahs before a sākin (183–184; al-Wāfī on 183–184)";
  if(lines.includes(224)&&letter.base===YEH&&independentIbdalCorresponds(word,source,index))
    return "the word is among the three lialla sites explicitly read with yāʾ in place of hamzah (224; al-Wāfī on 224)";
  if(lines.includes(862))return "Nāfiʿ reads li-ahaba with yāʾ in place of the moving hamzah (862; al-Wāfī on 862)";
  if(lines.includes(977))return "Nāfiʿ reads the hamzah of minsaʾatah as alif (977; al-Wāfī on 977)";
  return undefined;
}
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
  const independentPositions=existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")?independentHafsMatches(corpus):undefined;
  const independent=independentPositions&&new Map([...independentPositions].map(([ref,words])=>[ref,words.map(match=>match?.word)]));
  for (const [i,row] of rows.entries()) {
    const text=corpus.get(row.sura_no,row.aya_no)!, words=tokenize(text,{profile:"kfgqpc"}).words;
    const annotations=annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus}).annotations;
    const checkedCrossWordNaql=new Map<number,string>();
    const naqlRanges=new Set<string>();
    for(const a of annotations)if(a.rule==="naql"){
      const range=a.range.join(":");
      if(naqlRanges.has(range))duplicateNaql.push(`${row.sura_no}:${row.aya_no}@${range}`);
      else naqlRanges.add(range);
    }
    const aligned=alignedTanzilWords(corpus,tanzil,row.sura_no,row.aya_no,NAFI_ALIGNMENT_POLICY);
    const groups=alignedTanzilGroups(corpus,tanzil,row.sura_no,row.aya_no,NAFI_ALIGNMENT_POLICY);
    // A verse-start carrier is checked against the previous verse's final
    // aligned word. This is the connected reading within one sūrah.
    const first=words[0]?.letters[0],previousText=row.aya_no>1?corpus.get(row.sura_no,row.aya_no-1):undefined;
    if(first?.base===ALEF&&previousText){
      const before=tokenize(previousText,{profile:"kfgqpc"}).words.at(-1)!;
      const sourceBefore=alignedTanzilWords(corpus,tanzil,row.sura_no,row.aya_no-1,NAFI_ALIGNMENT_POLICY)?.[before.index]??
        independent?.get(`${row.sura_no}:${row.aya_no-1}`)?.[before.index];
      const sourceInitial=(aligned?.[0]??independent?.get(`${row.sura_no}:${row.aya_no}`)?.[0])?.letters[0],ref=`${row.sura_no}:${row.aya_no}@${first.start}`;
      const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]<=first.start&&a.range[1]>=first.end);
      if(sourceInitial?.base===HAMZAT_WASL){
        record("cross-verse-naql",ref,predicted,false,()=>"the following source initial is waṣl, so no qaṭʿ vowel transfers across this boundary (226; al-Wāfī on 226)");
      }else if(!sourceBefore||!sourceInitial||!(HAMZA_FAMILY.has(sourceInitial.base)||sourceInitial.base===HAMZAT_WASL)){
        const reason=ref==="9:108@1"?"Nāfiʿ reads al-ladhīna without the Ḥafṣ prefixed wāw (735; al-Wāfī on 735); its article begins with waṣl":
          !sourceBefore||!sourceInitial?"one or both boundary words lack an anchored source":"source begins with neither qaṭʿ nor waṣl alif";
        families["cross-verse-naql"].skipped++;families["cross-verse-naql"].skippedSites.push({ref,reason});
      }else{
        const evidence=HAMZA_FAMILY.has(sourceInitial.base)&&originalSakinEvidence(sourceBefore);
        record("cross-verse-naql",ref,predicted,evidence,()=>"the source and verse-boundary transfer require an individual decision (226; al-Wāfī c142)");
        if(predicted&&evidence){
          checkedCrossWordNaql.set(first.start,
            "the aligned Ḥafṣ words across the verse boundary have initial qaṭʿ after a sākin or tanwīn; al-Wāfī gives its transfer in connection (226)");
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
      const other=independent?.get(`${row.sura_no}:${row.aya_no}`);
      const sourceBefore=aligned?.[j-1]??other?.[j-1],sourceAfter=aligned?.[j]??other?.[j],ref=`${row.sura_no}:${row.aya_no}@${first.start}`;
      const sourceInitial=sourceAfter?.letters[0];
      const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]>=before.start&&a.range[0]<after.start&&a.range[1]>=first.end);
      if(sourceInitial?.base===HAMZAT_WASL){
        record("cross-word-naql",ref,predicted,false,()=>"the following source initial is waṣl, so the original qaṭʿ needed for transfer is absent (226; al-Wāfī on 226)");
        continue;
      }
      if(!sourceBefore||!sourceInitial||!(HAMZA_FAMILY.has(sourceInitial.base)||sourceInitial.base===HAMZAT_WASL)){
        const reason=!sourceBefore||!sourceInitial?"one or both words lack an anchored source":"source begins with neither qaṭʿ nor waṣl alif";
        families["cross-word-naql"].skipped++;families["cross-word-naql"].skippedSites.push({ref,reason});continue;
      }
      const evidence=HAMZA_FAMILY.has(sourceInitial.base)&&originalSakinEvidence(sourceBefore);
      const left=tanwinSkeleton(before),right=tanwinSkeleton(after);
      if(predicted&&evidence)checkedCrossWordNaql.set(first.start,
        "the aligned Ḥafṣ source words have initial qaṭʿ after a sākin or tanwīn; al-Wāfī gives its transfer in connection (226)");
      else if(predicted&&left==="قل"&&right==="اولو")checkedCrossWordNaql.set(first.start,
        "Nāfiʿ has the sākin imperative qul where Ḥafṣ has qāla, followed by qaṭʿ (226, 1023; al-Wāfī on those lines)");
      else if(predicted&&left==="بلغ"&&right==="امره")checkedCrossWordNaql.set(first.start,
        "Nāfiʿ has tanwīn on bālighun where Ḥafṣ omits it, before qaṭʿ (226, 1074; al-Wāfī on those lines)");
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
      const independentPosition=independentPositions?.get(`${row.sura_no}:${row.aya_no}`)?.[word.index];
      const independentWord=independent?.get(`${row.sura_no}:${row.aya_no}`)?.[word.index];
      const independentLetters=independentWord?.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
      if(target[0]?.base===HAMZA&&target[0].vowel==="fatha"&&target[1]?.base===ALEF&&target[2]){
        const ref=`${row.sura_no}:${row.aya_no}@${target[1].start}`;
        const sourcePair=(letters:typeof sourceLetters)=>!!letters&&HAMZA_FAMILY.has(letters[0]?.base??-1)&&letters[0]?.vowel==="fatha"&&
          HAMZA_FAMILY.has(letters[1]?.base??-1)&&letters[1]?.vowel==="fatha"&&!!letters[2]&&letters[2].base===target[2]?.base&&
          (letters[2].shadda||sourceSakin(letters[2]));
        if(!independentLetters){
          families["independent-same-hamza"].skipped++;
          families["independent-same-hamza"].skippedSites.push({ref,reason:sameHamzaSourceDecisions[ref]??"no independently anchored source word"});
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
              crossHamzaSourceDecisions[ref]?`${crossHamzaSourceDecisions[ref]}; independent Ḥafṣ source agreement is unavailable`:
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
          families["independent-cross-hamza"].skippedSites.push({ref,reason:crossHamzaSourceDecisions[ref]??"no independently anchored source word"});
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
        // The second edition can supply the same source word when Tanzil's
        // conservative API declines it; it is never passed to the engine.
        const ref=`${row.sura_no}:${row.aya_no}@${lam.start}`,source=(aligned?.[word.index]??independentWord)?.letters;
        const sourceArticle=source?.findIndex(l=>l.base===HAMZAT_WASL)??-1;
        if(!source||sourceArticle<0||source[sourceArticle+1]?.base!==LAM||!source[sourceArticle+2]){
          // A broad bare-alif/lām scan also finds lexical qaṭʿ words and
          // medial long alifs followed by lām. If all other consonants
          // and the lām's features agree, and the next source consonant is
          // not hamzah, this is not a candidate for article-lām transfer.
          const original=source?.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
          const candidate=word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
          const canonical=(base:number)=>HAMZA_FAMILY.has(base)||base===HAMZAT_WASL?ALEF:base===ALEF_MAKSURA?YEH:base;
          const lexicalQat=!!original&&HAMZA_FAMILY.has(original[j]?.base??-1);
          const medialLongAlif=!!original&&j>0&&original[j]?.base===ALEF&&!original[j]?.vowel&&original[j-1]?.vowel==="fatha";
          const comparable=!!original&&original.length===candidate.length&&(lexicalQat||medialLongAlif)&&
            original[j+1]?.base===LAM&&!!original[j+2]&&!HAMZA_FAMILY.has(original[j+2]!.base)&&original[j+2]!.base!==HAMZAT_WASL&&
            original[j+1]!.vowel===lam.vowel&&original[j+1]!.shadda===lam.shadda&&
            candidate.every((letter,index)=>canonical(letter.base)===canonical(original[index]!.base));
          if(comparable){
            const predicted=annotations.some(a=>a.rule==="naql"&&a.range[0]===lam.start);
            record("article-naql",ref,predicted,false,()=>
              `${lexicalQat?"the source has lexical qaṭʿ":"the source has a medial long alif"} and no hamzah after this matching lām; article-lām transfer is inapplicable (226; al-Wāfī on 226)`);
            continue;
          }
          const reason=articleSourceDecisions[ref]??(!source?"no anchored source word": "source word does not have a corresponding article alif and lām");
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
        const ref=`${row.sura_no}:${row.aya_no}@${lam.start}`,source=(aligned?.[word.index]??independentWord)?.letters;
        if(!source||source[j]?.base!==LAM||source[j+1]?.base!==LAM||!source[j+2]){
          const reason=ref==="61:14@57"?"Nāfiʿ reads anṣāran lillāh, while Ḥafṣ reads anṣāra llāh; the prefix division differs (1071; al-Wāfī on 1071)":
            !source?"no anchored source word":"source prefix shape differs";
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
        const sourceBackedSilence=(a:typeof annotations[number]):string|undefined=>{
          const independentLettersForSilence=independentWord?.letters;
          const sourceRef=independentPosition?`${row.sura_no}:${independentPosition.ayah}:${independentPosition.word.index}`:undefined;
          if(a.derivation.startsWith("this final alif, written as maqṣūrah") && letter===word.letters.at(-1) &&
            letter.base===ALEF_MAKSURA && word.letters.at(-2)?.vowel==="fatha" &&
            a.citation.lines.includes(335) && a.citation.lines.includes(336)) {
            const next=words[word.index+1];
            const independentNext=next&&independent?.get(`${row.sura_no}:${row.aya_no}`)?.[next.index]?.letters[0];
            const tanzilNext=next&&aligned?.[next.index]?.letters[0];
            if(independentNext?.base===HAMZAT_WASL && tanzilNext?.base===HAMZAT_WASL)
              return "both independently aligned source editions identify the following waṣl; al-Wāfī on 335–336 explains omission of the final alif before its sākin";
          }
          if(a.derivation.startsWith("the linking vowel of this ending is omitted at a stop") && letter===words.at(-1)?.letters.at(-1))
            return "the sūrah ends here and sakt, the chosen way between two sūrahs, ends the word as a stop does (al-Wāfī on 101–103 and 111); the sign shows the ending joined to what follows";
          if(ref==="7:97@4" && a.citation.lines.includes(692) && a.derivation.startsWith("the hamzah following aw") &&
             tanwinSkeleton(word)==="اوامن" && annotations.some(x=>x.rule==="naql"&&x.range[0]===word.letters[1]?.start&&x.range[1]===letter.end))
            return "al-Wāfī on 692 and al-Budūr on al-Aʿrāf name Nāfiʿ's sākin wāw in aw-amina and Warsh's transfer of the following hamzah";
          if(a.derivation.startsWith("this word-final long vowel is omitted before the following connecting hamzah") &&
            a.citation.lines.includes(168) && a.citation.lines.includes(226))
            return "al-Wāfī on 168 and 226 and al-Budūr on qālū al-āna describe omission of a final long vowel before a connecting hamzah, including after naql";
          if(a.derivation.startsWith("the final long vowel is omitted in connection before the next word's connecting hamzah") &&
            a.citation.lines.includes(335) && a.citation.lines.includes(336))
            return "al-Wāfī on 335–336 describes omission of the final long vowel before the next connecting hamzah";
          if((a.derivation.startsWith("in yā ulī, al-Nashr") ||
              a.derivation.startsWith("the written yāʾ is the seat of the preceding kasrah hamzah") ||
              a.derivation.startsWith("this written yāʾ is not pronounced; retain the hamzah") ||
              a.derivation.startsWith("the written wāw is not pronounced here; retain the preceding hamzah")) &&
              a.citation.text==="jazariyyah" && a.citation.lines.includes(7))
            return `${a.derivation}; al-Wāfī on 168–170 describes the sounded long-vowel conditions`;
          if(a.derivation.startsWith("this alif after the hamzah written on wāw") &&
            letter===word.letters.at(-1) && letter.base===ALEF && word.letters.at(-2)?.base===0x0624) {
            const original=independentLettersForSilence?.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
            if (["39:33@57","55:20@32"].includes(ref) && HAMZA_FAMILY.has(original?.at(-1)?.base ?? -1))
              return `the independent Ḥafṣ word ${sourceRef} has the corresponding final hamzah without the additional alif; al-Nashr I:448, 451–452 describes the spelling and al-Wāfī on 168–170 describes sounded long alifs`;
            return "al-Nashr I:448, 451–452 treats this as an unpronounced spelling alif after hamzah on wāw, including singular forms; al-Wāfī on 168–170 describes sounded long alifs";
          }
          if(a.derivation.startsWith("this final alif is an unpronounced orthographic separator")&&
            letter===word.letters.at(-1)&&letter.base===ALEF){
            if(finalAlifFarsh[ref])return finalAlifFarsh[ref];
            const original=(independentLettersForSilence??aligned?.[word.index]?.letters)?.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
            const targetLetters=word.letters.filter(l=>![DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base));
            const last=original?.at(-1),before=original?.at(-2);
            if(last?.base===ALEF&&(last.sukun||last.silent==="always")&&before&&
              [WAW,0x0624].includes(before.base)&&targetLetters.at(-2)?.base===before.base)
              return independentLettersForSilence?`the independent KFGQPC Ḥafṣ word ${sourceRef} marks the final alif after ${before.base===WAW?"wāw":"a hamzah on wāw"} as non-vocalic; al-Wāfī describes the conditions for a sounded long alif (168–170)`:
                "the aligned Tanzil source marks the final alif after wāw as non-vocalic; al-Wāfī describes the conditions for a sounded long alif (168–170)";
            if(["39:33@57","55:20@32"].includes(ref)&&targetLetters.at(-2)?.base===0x0624&&last&&HAMZA_FAMILY.has(last.base))
              return `the independent Ḥafṣ word ${sourceRef} has the corresponding final hamzah without the additional alif; al-Wāfī describes the conditions for a sounded long alif (168–170)`;
          }
          if(a.derivation.startsWith("the first written wāw")&&independentLettersForSilence&&
            independentLettersForSilence.some((l,i)=>l.base===WAW&&l.sukun&&
              HAMZA_FAMILY.has(independentLettersForSilence[i-1]?.base??-1)&&independentLettersForSilence[i+1]?.base===LAM))
            return `the independent KFGQPC Ḥafṣ word ${sourceRef} marks the first wāw as non-vocalic before the vowelled lām; the long-vowel conditions are described by al-Wāfī (168–170)`;
          if(a.derivation.startsWith("the first written wāw")&&aligned?.[word.index]?.letters.some((l,i,ls)=>
            l.base===WAW&&l.silent==="always"&&HAMZA_FAMILY.has(ls[i-1]?.base??-1)&&ls[i+1]?.base===LAM))
            return "the aligned Tanzil source marks the first wāw as non-vocalic before the vowelled lām; al-Wāfī describes the long-vowel conditions (168–170)";
          if(a.derivation.startsWith("the historical alif in miʾah")&&independentLettersForSilence&&
            independentLettersForSilence.some((l,i)=>l.base===ALEF&&l.sukun&&
              independentLettersForSilence[i-1]?.base===MEEM&&independentLettersForSilence[i-1]?.vowel==="kasra"&&
              HAMZA_FAMILY.has(independentLettersForSilence[i+1]?.base??-1)))
            return `the independent KFGQPC Ḥafṣ word ${sourceRef} marks the historical alif as non-vocalic (168–170, 837; al-Wāfī on those lines)`;
          if(a.derivation.startsWith("the written alif is additional to the first-person") ||
             a.derivation.startsWith("the written alif is additional to the source-attested first-person"))
            return "al-Wāfī gives the original first-person aḏbaḥ form without a sounded alif after its initial hamzah (1000)";
          if(a.derivation.startsWith("the alif of anā is omitted"))
            return "al-Wāfī specifies omission of anā's alif in connection and its stated hamzah exceptions, with restoration at a stop (521)";
          if(a.derivation.startsWith("Warsh omits the final alif of lākinnā"))
            return "al-Wāfī specifies omission of lākinnā's alif in connection and restoration at a stop (839)";
          if(a.derivation.startsWith("the written alif before this līn yāʾ"))
            return "the independent source distinguishes the orthographic seat from the pronounced līn yāʾ (179–181; al-Wāfī on 179–181)";
          if(a.derivation.includes("initial hamzah is omitted after naql")&&letter===word.letters[0]&&independentWord){
            const initial=independentWord.letters[0],previous=word.index>0?words[word.index-1]:beforeWord;
            const previousAyah=word.index>0?row.aya_no:row.aya_no-1;
            const originalPrevious=previous&&independent?.get(`${row.sura_no}:${previousAyah}`)?.[previous.index];
            const transferred=annotations.some(x=>x.rule==="naql"&&x.range[0]<=letter.start&&x.range[1]>=letter.end);
            if(initial&&HAMZA_FAMILY.has(initial.base)&&initial.vowel&&originalPrevious&&originalSakinEvidence(originalPrevious)&&transferred)
              return `the independent Ḥafṣ word ${sourceRef} and its predecessor confirm the original qaṭʿ after a sākin or tanwīn; al-Wāfī gives its transfer and omission in connection (226)`;
          }
          if(a.derivation.includes("initial hamzah is omitted after naql")&&letter===word.letters[0])
            return checkedCrossWordNaql.get(letter.start);
          return undefined;
        };
        const sourceBackedNaql=():string|undefined=>{
          const companion=annotations.find(x=>x.rule==="silent"&&x.range[0]<=letter.start&&letter.start<x.range[1]&&
            x.derivation.includes("initial hamzah is omitted after naql"));
          const paired=companion&&sourceBackedSilence(companion);
          if(paired)return paired;
          const naqlAnnotation=annotations.find(x=>x.rule==="naql"&&x.range[0]<=letter.start&&letter.start<x.range[1]);
          if(ref==="7:97@4" && naqlAnnotation?.citation.lines.includes(692) && tanwinSkeleton(word)==="اوامن")
            return "al-Wāfī on 692 and al-Budūr on al-Aʿrāf name Nāfiʿ's sākin wāw in aw-amina and Warsh's transfer of the following hamzah";
          if(naqlAnnotation?.derivation.startsWith("the following verse begins with qaṭʿ hamzah; its vowel transfers to the preceding tanwīn") &&
            naqlAnnotation.citation.lines.includes(226) && independentWord && originalSakinEvidence(independentWord)) {
            const next=independent?.get(`${row.sura_no}:${row.aya_no+1}`)?.[0]?.letters[0];
            if(next && HAMZA_FAMILY.has(next.base) && next.vowel)
              return "the independently aligned preceding tanwīn and next verse's vowelled qaṭʿ confirm the cross-verse transfer (226; al-Wāfī on 226)";
          }
          const following=naqlAnnotation&&words.find(w=>w.letters[0]?.base===ALEF&&
            w.letters[0].start>=naqlAnnotation.range[0]&&w.letters[0].end<=naqlAnnotation.range[1]);
          const crossWordDecision=following&&checkedCrossWordNaql.get(following.letters[0]!.start);
          if(crossWordDecision)return crossWordDecision;
          const sourceWord=independentWord??aligned?.[word.index];
          if(!sourceWord)return undefined;
          const index=word.letters.indexOf(letter),targetLam=index>0?word.letters[index-1]:undefined;
          const original=sourceWord.letters,article=original.findIndex(l=>l.base===HAMZAT_WASL);
          // In contracted li-/la- articles the written waṣl alif is absent.
          const sourceLam=article>=0?original[article+1]:original[index-1],hamza=article>=0?original[article+2]:original[index];
          const prefix=article<0?original[index-2]:undefined;
          const hamzaVowel=hamza?.vowel??(hamza?.hints.includes(0x0653)?"fatha":undefined);
          if(targetLam?.base===LAM&&sourceLam?.base===LAM&&sourceSakin(sourceLam)&&
            (article>=0||prefix?.base===LAM&&["kasra","fatha"].includes(prefix.vowel??""))&&
            hamza&&HAMZA_FAMILY.has(hamza.base)&&hamzaVowel&&targetLam.vowel===hamzaVowel)
            return independentPosition?`the independent Ḥafṣ word ${row.sura_no}:${independentPosition.ayah}:${independentPosition.word.index} confirms a sākin article lām before the transferred qaṭʿ vowel (226; al-Wāfī on 226)`:
              "the aligned Tanzil source confirms a sākin article lām before the transferred qaṭʿ vowel (226; al-Wāfī on 226)";
          return undefined;
        };
        const explanation=(rule:string)=>{
          const a=annotations.find(x=>x.rule===rule&&x.range[0]<=letter.start&&x.range[1]>=letter.end);
          const decision=a&&rule==="silent"?sourceBackedSilence(a):a&&rule==="naql"?sourceBackedNaql():undefined;
          return decision??(a ? `annotation: ${a.derivation} (${a.citation.text} ${a.citation.lines.join(", ")}); independent sign/source exception not yet adjudicated` :
            "no matching annotation; sign or source position needs an independent decision");
        };
        // A rounded sign is not exclusive to an always-silent letter or
        // naql carrier. All three cases below are already named by a
        // phonological annotation at this exact position.
        const otherSignTreatment=():string|undefined=>{
          const touches=(rule:string)=>annotations.find(a=>a.rule===rule&&a.range[0]<=letter.start&&letter.start<a.range[1]);
          if(touches("hamzat-wasl"))return "the marked initial is hamzat al-waṣl, omitted in connection; this is not an independently established silent-letter or naql-carrier site (495–498; al-Wāfī on 495–498)";
          const same=touches("hamzatayn-kalima");
          if(same)return `the mark accompanies a same-word two-hamzah treatment, not an independently established silent-letter site (${same.citation.lines.join(", ")}; al-Wāfī on those lines)`;
          if(touches("hamzatayn-kalimatayn")){
            const lines=ref==="15:61@16"||ref==="54:41@17"?"206–207":"209–212";
            return `the mark accompanies the two-word hamzah treatment, not an independent naql or always-silent-letter site (${lines}; al-Wāfī on ${lines})`;
          }
          return undefined;
        };
        const iqlabReason=()=>ref==="8:76@208"?"joining into Barāʾah permits iqlāb; default sakt does not (Shāṭibiyyah 105–107, 290; al-Wāfī c73, c172)":
          ref==="43:58@76"?"aligned Tanzil confirms tanwīn before bāʾ although the small mīm is absent (Shāṭibiyyah 290; al-Wāfī c172)":explanation("iqlab");
        record("iqlab",ref,starts("iqlab"),letter.hints.includes(0x06e2),iqlabReason);
        const marked=letter.hints.includes(0x06df),silent=starts("silent");
        record("silent",ref,silent,marked,()=>marked&&!silent?otherSignTreatment()??explanation("silent"):explanation("silent"));
        if(silent&&letter===word.letters.at(-1)&&word.letters.at(-2)?.base===0x0624&&
          annotations.some(a=>a.rule==="silent"&&a.range[0]===letter.start&&a.derivation.startsWith("this alif after the hamzah written on wāw")))
          families.silent.notes.push({ref,reason:"orthographic-silence.ts cites al-Nashr I:448, 451–452 for the unpronounced spelling alif after hamzah on wāw, including singular words"});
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
          record("naql-carrier",ref,naql,marked,()=>marked&&!naql?otherSignTreatment()??explanation("naql"):explanation("naql"));
        }
        const index=target.indexOf(letter);
        if(letter.base===ALEF&&index>0&&HAMZA_FAMILY.has(target[index-1]!.base)&&target[index-1]!.vowel==="fatha"){
          const predicted=annotations.some(a=>a.rule==="silent"&&a.range[0]===letter.start&&
            a.citation.text==="shatibiyyah"&&a.citation.lines.includes(1000));
          if(!sourceLetters||sourceLetters.length!==target.length||!aligned?.[word.index]||
            !independentIbdalCorresponds(word,aligned[word.index]!,index)){
            families["source-silent-hamza-seat"].skipped++;
            families["source-silent-hamza-seat"].skippedSites.push({ref,reason:silentSeatSourceDecisions[ref]??"no anchored, positionally comparable Tanzil word"});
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
              const decision=movingIbdalReason(word,independentWord,index,a.citation.lines,a.derivation,
                annotations.some(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===letter.start));
              if(decision)return decision;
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
          families["independent-ibdal"].skippedSites.push({ref,reason:
            `no independently anchored, positionally comparable KFGQPC Ḥafṣ source word${skippedIbdalSourceDecisions[ref]?`; ${skippedIbdalSourceDecisions[ref]}`:""}`});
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
              const decision=movingIbdalReason(word,aligned![word.index]!,index,a.citation.lines,a.derivation,
                annotations.some(x=>x.rule==="hamzatayn-kalima"&&x.range[0]===letter.start));
              if(decision)return decision;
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
          const group=groups?.find(g=>g.kind==="orthographic"&&g.target.length===1&&g.source.length===1&&
            g.target[0]?.ayah===row.aya_no&&g.target[0]?.index===word.index);
          const original=group?.source[0]?.word, originalLetters=original?.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
          const sourceHamza=originalLetters?.[index];
          const confirmed=!!original&&!!sourceHamza&&HAMZA_FAMILY.has(sourceHamza.base)&&sourceHamza.sukun&&
            index>0&&target[index-1]?.vowel===originalLetters?.[index-1]?.vowel&&independentIbdalCorresponds(word,original,index);
          if(confirmed){
            record("aligned-ibdal",ref,true,true,()=>"");
            families["aligned-ibdal"].notes.push({ref,reason:"the anchored spelling group supplies the source word; matching surrounding letters and the preceding vowel establish the sākin first-radical hamzah (214–215; al-Wāfī on 214–215)"});
          }else{
            families["aligned-ibdal"].skipped++;
            families["aligned-ibdal"].skippedSites.push({ref,reason:
              `no positionally comparable aligned source; annotation cites ${annotation.citation.text} ${annotation.citation.lines.join(", ")}; ${skippedIbdalSourceDecisions[ref]??"independent adjudication remains open"}`});
          }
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
        const crossHamza=touches.find(a=>a.rule==="hamzatayn-kalimatayn");
        const declared=crossHamza&&/second qaṭʿ hamzah has (fatha|kasra|damma)/u.exec(crossHamza.derivation)?.[1];
        const independentInitial=independentWord?.letters[0],tanzilInitial=aligned?.[word.index]?.letters[0];
        const confirms=(letter:typeof independentInitial)=>!!declared&&!!letter&&HAMZA_FAMILY.has(letter.base)&&letter.vowel===declared;
        const crossDecision=crossHamza&&previousHamza&&HAMZA_FAMILY.has(previousHamza.base)&&previousHamza.vowel&&
          (confirms(independentInitial)||confirms(tanzilInitial)) ?
          `${confirms(independentInitial)?"the independently aligned KFGQPC Ḥafṣ":"the aligned Tanzil"} initial confirms the second qaṭʿ vowel after the preceding ${previousHamza.vowel} hamzah; ${crossHamza.derivation} (Shāṭibiyyah ${crossHamza.citation.lines.join(", ")}; al-Wāfī on those lines)` :
          crossHamzaSourceDecisions[ref];
        const reason=ref==="33:6@14" ? "Nāfiʿ retains the final hamzah of al-nabīʾ (Shāṭibiyyah 458–459; al-Wāfī f10). In connection its ḍammah precedes the fatḥah of awlā, so the second hamzah is replaced by wāw (209–212; al-Wāfī c131)." :
          candidate==="engine naql candidate"&&checkedCrossWordNaql.has(first.start) ? checkedCrossWordNaql.get(first.start)! :
          candidate==="engine changed-hamzah candidate"&&crossDecision ? crossDecision :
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
