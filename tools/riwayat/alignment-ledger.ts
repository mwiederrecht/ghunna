/** Compare length-rule positions in independently aligned word streams.
 * The comparison is a diagnostic, not proof that either engine is correct. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { ALEF, ALEF_HAMZA_ABOVE, ALEF_MAKSURA, BEH, DAGGER_ALIF, HAMZA_FAMILY, HAMZAT_WASL, HEH, MEEM, SMALL_WAW, SMALL_YEH, WAW, YEH } from "../../src/chars.js";
import { isMaddLetter, isSakin, tokenize, type Word } from "../../src/tokenizer.js";
import { alignWords } from "../../src/riwayat/common/word-alignment.js";
import { tanwinSkeleton } from "../../src/riwayat/common/tanwin-key.js";
import { loadRiwayahCorpus } from "../../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../../src/verse.js";
import { WARSH_AZRAQ } from "../../src/riwayah.js";
import type { Annotation } from "../../src/annotation.js";
import { independentHafsWords, independentIbdalCorresponds } from "./independent-ibdal.js";

interface IndexedWord { ayah:number; word:Word; }
interface Difference { ref:string; source:string; target:number; hafs:number; evidence:string; }
type SourceProof="exact"|"iqlab-sign"|"maddah-sign"|"both-signs"|"different"|"unavailable";
export interface AlignmentLedger { compared:number; unaligned:number; differences:Difference[]; weakSource:{available:boolean;counts:Record<SourceProof,number>; exceptions:Array<{ref:string;kind:SourceProof}>}; }
const lengthCount = (word:Word, annotations:readonly Annotation[]) => new Set(annotations.filter(a => a.rule.startsWith("madd-") && a.range[0] >= word.start && a.range[0] < word.end).map(a=>a.range[0])).size;
const inclinationRules=new Set(["taqlil","dhawat-al-ya","fath-ra","imala-kubra"]);
const weakSound=(cp:number)=>[ALEF,ALEF_MAKSURA,DAGGER_ALIF,SMALL_WAW,SMALL_YEH,WAW,YEH,HAMZAT_WASL].includes(cp)||HAMZA_FAMILY.has(cp);
const strongPrefix=(word:Word,end:number)=>word.letters.slice(0,end).filter(l=>!weakSound(l.base)).map(l=>l.base).join(",");
const canonicalLetter=(cp:number)=>cp===ALEF_MAKSURA?YEH:cp===HAMZAT_WASL||HAMZA_FAMILY.has(cp)?ALEF:cp;
// Unlike the loose word skeleton, a source comparison must distinguish a
// hamzah from an ordinary alif; only different hamzah seats are equivalent.
const sourceLetter=(cp:number)=>HAMZA_FAMILY.has(cp)?0x0621:cp===HAMZAT_WASL?ALEF:cp===ALEF_MAKSURA?YEH:cp;

/** Compare two Ḥafṣ source spellings, never a Warsh rule input. The two
 * source signs are consulted only here as evidence for their orthography. */
export function compareHafsSources(tanzil:Word,independent:Word,nextIsBa:boolean):SourceProof {
  type Unit={base:number;vowel:string|null;tanwin:string|null;shadda:boolean};
  const model=(word:Word,sourceSigns:boolean):{units:Unit[];iqlab:boolean;maddah:boolean}=>{
    const units:Unit[]=[], out={units,iqlab:false,maddah:false};
    for(const l of word.letters){
      if([DAGGER_ALIF,SMALL_WAW,SMALL_YEH].includes(l.base))continue;
      if(sourceSigns&&l.base===ALEF_HAMZA_ABOVE&&!l.vowel&&l.hints.includes(0x0653)){
        units.push({base:0x0621,vowel:"fatha",tanwin:null,shadda:l.shadda},{base:ALEF,vowel:null,tanwin:null,shadda:false});out.maddah=true;continue;
      }
      if(sourceSigns&&nextIsBa&&l.hints.includes(0x06e2)&&l.vowel&& !l.tanwin){
        const tanwin=l.vowel==="fatha"?"fath":l.vowel==="damma"?"damm":"kasr";
        units.push({base:sourceLetter(l.base),vowel:null,tanwin,shadda:l.shadda});out.iqlab=true;continue;
      }
      units.push({base:sourceLetter(l.base),vowel:l.vowel,tanwin:l.tanwin,shadda:l.shadda});
    }
    return out;
  };
  const expected=model(tanzil,false).units,plain=model(independent,false);
  if(JSON.stringify(expected)===JSON.stringify(plain.units))return "exact";
  const normalized=model(independent,true);
  if(JSON.stringify(expected)!==JSON.stringify(normalized.units))return "different";
  return normalized.iqlab&&normalized.maddah?"both-signs":normalized.iqlab?"iqlab-sign":normalized.maddah?"maddah-sign":"different";
}

/** Nine verse ends (20:7 wa-akhfā) are written with a bare final yāʾ whose
 * long ā Ḥafṣ sounds at the stop. */
const isBareFinalYa=(word:Word,index:number)=>index===word.letters.length-1&&
  [ALEF_MAKSURA,YEH].includes(word.letters[index]!.base)&&!word.letters[index]!.vowel&&word.letters[index-1]?.vowel==="fatha";
const isLongVowel=(word:Word,index:number)=>isMaddLetter(word.letters,index)||isBareFinalYa(word,index);

/** Find an inclination-family vowel at the same consonantal position as a
 * counted Ḥafṣ long vowel. This does not assert that the inclination rule is
 * correct; it separates the two engines' annotation conventions. */
function matchingInclinedVowel(target:Word,source:Word,wa:readonly Annotation[],ha:readonly Annotation[]):Annotation|undefined {
  if(tanwinSkeleton(target)!==tanwinSkeleton(source)||strongPrefix(target,target.letters.length)!==strongPrefix(source,source.letters.length))return undefined;
  const targetShape=target.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
  const sourceShape=source.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
  const exactShape=targetShape.length===sourceShape.length&&targetShape.every((l,i)=>canonicalLetter(l.base)===canonicalLetter(sourceShape[i]!.base));
  for(const a of wa){
    if(!inclinationRules.has(a.rule)||a.range[0]>=target.end||a.range[1]<=target.start)continue;
    for(let i=0;i<target.letters.length;i++){
      const l=target.letters[i]!;
      if(!([ALEF,ALEF_MAKSURA,DAGGER_ALIF].includes(l.base)||isBareFinalYa(target,i))||target.letters[i+1]?.base===DAGGER_ALIF||
        a.range[0]>l.start||a.range[1]<l.end||wa.some(m=>m.rule.startsWith("madd-")&&m.range[0]<=l.start&&m.range[1]>=l.end))continue;
      const position=targetShape.indexOf(l),direct=exactShape&&position>=0?sourceShape[position]:undefined;
      const directIndex=direct?source.letters.indexOf(direct):-1;
      if(direct&&directIndex>=0&&isLongVowel(source,directIndex)&&
        ha.some(m=>m.rule.startsWith("madd-")&&m.range[0]>=source.start&&m.range[0]<=direct.start&&m.range[1]>=direct.end))return a;
      const prefix=strongPrefix(target,i);
      const matches:number[]=[];
      for(let j=0;j<source.letters.length;j++){
        const original=source.letters[j]!;
        if(strongPrefix(source,j)!==prefix||!isLongVowel(source,j))continue;
        if(ha.some(m=>m.rule.startsWith("madd-")&&m.range[0]>=source.start&&m.range[0]<=original.start&&m.range[1]>=original.end))matches.push(j);
      }
      if(matches.length===1)return a;
    }
  }
  return undefined;
}

/** Farsh differences explicitly described in al-Wāfī. These labels require
 * the named word and the expected direction of the length difference. */
function sourceFarsh(surah:number,word:Word,mode:"continue"|"stop",warsh:number,hafs:number,previous?:Word):string|undefined {
  const key=tanwinSkeleton(word);
  if(surah===1&&key==="ملك"&&warsh===0&&hafs===1)return "farsh 108 (al-Wāfī c77): maliki";
  if(surah===2&&key==="يخدعون"&&warsh===2&&hafs===1)return "farsh 445 (al-Wāfī f1): yukhādiʿūn";
  if(surah===2&&key==="خطياته"&&warsh===3&&hafs===2)return "farsh 463 (al-Wāfī f13): plural khaṭīʾātuhu";
  if(surah===2&&key==="مسكين"&&warsh===2&&hafs===1)return "farsh 500–501 (al-Wāfī f34): plural masākīn";
  if([2,22].includes(surah)&&key==="دفع"&&warsh===1&&hafs===0)return "farsh 518 (al-Wāfī f49): difāʿ";
  if(surah===4&&key==="السلم"&&warsh===0&&hafs===1)return "farsh 605 (al-Wāfī f116): al-salam";
  if(surah===4&&key==="عقدت"&&warsh===1&&hafs===0)return "farsh 599 (al-Wāfī f110): ʿāqadat";
  if(surah===4&&key==="يصلحا"&&warsh===2&&hafs===1)return "farsh 608 (al-Wāfī f118): yaṣṣālaḥā";
  if(surah===5&&key==="رسالته"&&warsh===3&&hafs===2)return "farsh 623–624 (al-Wāfī f128): plural risālātihi";
  if(surah===6&&key==="وجعل"&&warsh===1&&hafs===0)return "farsh 655–656 (al-Wāfī f146): wa-jāʿilu";
  if(surah===7&&key==="علي"&&previous&&tanwinSkeleton(previous)==="حقيق"&&warsh===0&&hafs===1)return "farsh 693 (al-Wāfī f168): ḥaqīqun ʿalayya";
  if(surah===18&&key==="زكية"&&warsh===1&&hafs===0)return "farsh 846–847 (al-Wāfī f281): zākiyah";
  if([20,43].includes(surah)&&key==="مهدا"&&warsh===1&&hafs===0)return "farsh 874 (al-Wāfī f299): mihādan";
  if([20,79].includes(surah)&&key==="طوي"&&mode==="stop"&&warsh===0&&hafs===1)return "farsh 872–873 and inclination 306–308, 315 (al-Wāfī f298, c177): ṭuwā at a stop";
  if(surah===21&&key==="للكتب"&&warsh===1&&hafs===0)return "farsh 892 (al-Wāfī f311): singular kitāb";
  if(surah===21&&key==="قل"&&warsh===0&&hafs===1)return "farsh 887 (al-Wāfī f307): qul";
  if(surah===31&&key==="تصعر"&&warsh===1&&hafs===0)return "farsh 961 (al-Wāfī f366): tuṣāʿir";
  if(surah===42&&key==="فيوحي"&&warsh===2&&hafs===1)return "farsh 1020 (al-Wāfī f412): sākin fayūḥī";
  if(surah===43&&key==="قل"&&warsh===0&&hafs===1)return "farsh 1023 (al-Wāfī f415): qul rather than qāla";
  if(surah===47&&key==="قتلوا"&&warsh===2&&hafs===1)return "farsh 1038 (al-Wāfī f430): qātalū";
  if(surah===89&&key==="تحضون"&&warsh===1&&hafs===2)return "farsh 1111 (al-Wāfī f488): taḥuḍḍūn";
  if(surah===3&&key==="قتل"&&warsh===0&&hafs===1)return "farsh 571 (al-Wāfī f85): qutila";
  if(surah===4&&key==="قيما"&&warsh===0&&hafs===1)return "farsh 588 (al-Wāfī f100): qiyaman qaṣr";
  if([7,36,52].includes(surah)&&key==="ذريتهم"&&warsh===1&&hafs===0)return "farsh 706 (al-Wāfī f176): plural offspring";
  if(surah===8&&key==="موهن"&&warsh===0&&hafs===1)return "farsh 717 (al-Wāfī f185): muwahhin";
  if(surah===10&&key==="لسحر"&&warsh===0&&hafs===1)return "farsh 742 (al-Wāfī f204): siḥr";
  if([6,10,40].includes(surah)&&key==="كلمت"&&warsh===1&&hafs===0)return "farsh 661 (al-Wāfī f150): plural words";
  if(surah===12&&key==="غيبت"&&warsh===2&&hafs===1)return "farsh 773 (al-Wāfī f229): plural depths";
  if(surah===12&&key==="هيت"&&warsh===1&&hafs===0)return "farsh 777 (al-Wāfī f230): hīta";
  if(surah===12&&key==="حفظا"&&warsh===0&&hafs===1)return "farsh 780 (al-Wāfī f233): ḥifẓan";
  if(surah===17&&key==="خلفك"&&warsh===0&&hafs===1)return "farsh 826 (al-Wāfī f266): khalfaka";
  if(surah===18&&key==="عوجا"&&warsh===0&&hafs===1)return "farsh 830–831 (al-Wāfī f269): Ḥafṣ sakt";
  if(surah===23&&key==="سيناا"&&warsh===2&&hafs===1)return "farsh 904 (al-Wāfī f318): sīnāʾ";
  if([7,9,18,21,26,28].includes(surah)&&key==="معي"&&warsh===1&&hafs===0)return "farsh 417 (al-Wāfī c230): sākin maʿī";
  if([14,38,71].includes(surah)&&["لي","ولي","بيتي"].includes(key)&&warsh===1&&hafs===0)return "farsh 416–417 (al-Wāfī c230): sākin possessive yāʾ";
  if(surah===27&&key==="لي"&&warsh===1&&hafs===0)return "farsh 416 (al-Wāfī c230): sākin lī";
  if(surah===27&&key==="اتوه"&&warsh===2&&hafs===0)return "farsh 943 (al-Wāfī f348): ātūhu";
  if(surah===25&&key==="فيه"&&warsh===1&&hafs===2)return "farsh 159 (al-Wāfī c109): Ḥafṣ ṣilah in fīhi muhānan";
  if(surah===26&&["حذرون","فرهين"].includes(key)&&warsh===1&&hafs===2)return "farsh 927–928 (al-Wāfī f335): qaṣr forms";
  if((surah===33||surah===58)&&["تظهرون","يظهرون"].includes(key)&&warsh===1&&hafs===2)return "farsh 967–968 (al-Wāfī f371): doubled ẓāʾ";
  if(surah===33&&mode==="continue"&&["الظنونا","الرسولا","السبيلا"].includes(key)&&warsh===2&&hafs===1)return "farsh 969 (al-Wāfī f372): alif in connection";
  if(surah===35&&key==="بينت"&&warsh===1&&hafs===0)return "farsh 985 (al-Wāfī f385): plural bayyināt";
  if(surah===34&&key==="منساته"&&warsh===2&&hafs===1)return "farsh 977 (al-Wāfī f377): minsātahu";
  if(surah===41&&key==="ااعجمي"&&warsh===1&&hafs===0)return "farsh 183–185 (al-Wāfī c119–c120): aʿjamiyyun options remain flagged";
  if(surah===43&&key==="اسورة"&&warsh===1&&hafs===0)return "farsh 1024 (al-Wāfī f416): asāwirah";
  if(surah===43&&key==="جاانا"&&warsh===3&&hafs===2)return "farsh 1024 (al-Wāfī f416): jāʾānā";
  if(surah===58&&key==="المجلس"&&warsh===0&&hafs===1)return "farsh 1066 (al-Wāfī f450): singular majlis";
  if(surah===66&&key==="وكتبه"&&warsh===2&&hafs===1)return "farsh 544 (al-Wāfī f64): singular kitābihi";
  if(surah===70&&key==="بشهدتهم"&&warsh===1&&hafs===2)return "farsh 1082 (al-Wāfī f466): singular testimony";
  if(surah===70&&key==="سال"&&warsh===1&&hafs===0)return "farsh 1081 (al-Wāfī f465): sāla; hamzah origin remains flagged";
  if(surah===76&&key==="عليهم"&&warsh===2&&hafs===1)return "farsh 1096 (al-Wāfī f477): sākin yāʾ";
  if(surah===77&&key==="جملت"&&warsh===2&&hafs===1)return "farsh 1098 (al-Wāfī f477): plural camels";
  if(surah===83&&key==="فكهين"&&warsh===2&&hafs===1)return "farsh 1105 (al-Wāfī f484): fākihīn";
  return undefined;
}

export async function alignmentLedger():Promise<AlignmentLedger> {
  const rows:Array<{sura_no:number;aya_no:number;aya_text:string}>=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
  const corpus=loadRiwayahCorpus(rows), tanzil=new Map<string,string>();
  const independent=existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")?independentHafsWords(corpus):undefined;
  const weakSource:AlignmentLedger["weakSource"]={available:!!independent,counts:{exact:0,"iqlab-sign":0,"maddah-sign":0,"both-signs":0,different:0,unavailable:0},exceptions:[]};
  for(const line of readFileSync("vendor/quran-uthmani-current.txt","utf8").split("\n")) { const [s,a,t]=line.split("|"); if(s&&a&&t)tanzil.set(`${s}|${a}`,t); }
  let compared=0,unaligned=0;
  const differences:Difference[]=[];
  for(let surah=1;surah<=114;surah++) {
    const target:IndexedWord[]=[], source:IndexedWord[]=[];
    for(let ayah=1;;ayah++){const text=corpus.get(surah,ayah);if(text===undefined)break;for(const word of tokenize(text,{profile:"kfgqpc"}).words)target.push({ayah,word});}
    for(let ayah=1;;ayah++){const text=tanzil.get(`${surah}|${ayah}`);if(text===undefined)break;for(const word of tokenize(text).words)source.push({ayah,word});}
    const matches=alignWords(target.map(x=>x.word),source.map(x=>x.word));
    const warshAnns=new Map<string,Annotation[]>(), hafsAnns=new Map<string,Annotation[]>();
    for(let i=0;i<target.length;i++) {
      if(i%200===199)await new Promise<void>(resolve=>setImmediate(resolve));
      const pair=matches[i], w=target[i]!;
      // As in the API alignment, avoid treating an isolated weak match as fact.
      const left=matches[i-1],right=matches[i+1];
      const anchored=pair && (pair.strength==="exact" ? left?.strength==="exact"&&left.sourceIndex===pair.sourceIndex-1 || right?.strength==="exact"&&right.sourceIndex===pair.sourceIndex+1 :
        left?.strength==="exact"&&left.sourceIndex===pair.sourceIndex-1 && right?.strength==="exact"&&right.sourceIndex===pair.sourceIndex+1);
      if(!pair || !anchored){unaligned++;continue;}
      const h=source[pair.sourceIndex]!;
      for(const mode of ["continue","stop"] as const){
        const wk=`${w.ayah}:${mode}`, hk=`${h.ayah}:${mode}`;
        if(!warshAnns.has(wk))warshAnns.set(wk,annotateVerse(surah,w.ayah,{riwayah:WARSH_AZRAQ,corpus,mode}).annotations);
        if(!hafsAnns.has(hk))hafsAnns.set(hk,annotateVerse(surah,h.ayah,{mode}).annotations);
        const wa=warshAnns.get(wk)!,ha=hafsAnns.get(hk)!, wn=lengthCount(w.word,wa),hn=lengthCount(h.word,ha); compared++;
        if(wn!==hn){
          const independentWord=independent?.get(`${surah}:${w.ayah}`)?.[w.word.index];
          const nextTargetForProof=target[i+1],nextIndependent=nextTargetForProof&&independent?.get(`${surah}:${nextTargetForProof.ayah}`)?.[nextTargetForProof.word.index];
          const nextAligned=matches[i+1]?.sourceIndex===pair.sourceIndex+1;
          const nextIsBa=!!nextAligned&&source[pair.sourceIndex+1]?.word.letters[0]?.base===BEH&&nextIndependent?.letters[0]?.base===BEH;
          const sourceProof:SourceProof=pair.strength!=="weak"||!independentWord?"unavailable":compareHafsSources(h.word,independentWord,nextIsBa);
          if(pair.strength==="weak"){
            weakSource.counts[sourceProof]++;
            if(sourceProof!=="exact")weakSource.exceptions.push({ref:`${surah}:${w.ayah}:${w.word.index}:${mode}`,kind:sourceProof});
          }
          const present=wa.filter(a=>a.range[0]<w.word.end&&a.range[1]>w.word.start).map(a=>a.rule);
          const hafsPresent=ha.filter(a=>a.range[0]<h.word.end&&a.range[1]>h.word.start).map(a=>a.rule);
          const divine=present.some(x=>x.startsWith("lam-jalalah-"))&&hafsPresent.some(x=>x.startsWith("lam-jalalah-"));
          const key=tanwinSkeleton(w.word),inclined=present.some(x=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(x));
          const mimLink=present.includes("sila-mim-jam"),sameWordHamza=present.some(x=>["ibdal-hamzah","hamzatayn-kalima"].includes(x));
          const movingYa=wa.some(a=>a.rule==="ya-idafah"&&a.range[0]>=w.word.start&&a.range[0]<w.word.end&&a.wajh?.selected==="fath");
          const originalYa=h.word.letters.at(-1),originalYaLong=!!originalYa&&[YEH,ALEF_MAKSURA].includes(originalYa.base)&&isMaddLetter(h.word.letters,h.word.letters.length-1);
          // A single label must not hide a second independent cause. These
          // cases have two distinct length-position differences in the word.
          const multiple=wn===2&&hn===0&&mimLink&&key==="عسيتم"&&[2,47].includes(surah) ?
            "farsh 516–517 and mīm ṣilah 112 (al-Wāfī f48, c80): ʿasītum" :
            wn===2&&hn===0&&mimLink&&key==="مسكنهم"&&surah===34 ?
            "farsh 978 and mīm ṣilah 112 (al-Wāfī f378, c80): masākinihim" :
            wn===hn+2&&mimLink&&sameWordHamza ?
            "changed hamzah and mīm ṣilah (112, 183–184, 214; al-Wāfī c80, c119, c133)" :
            hn===wn+2&&inclined&&movingYa&&originalYaLong ?
            "inclination and opened possessive yāʾ (314–315, 390–399; al-Wāfī c180, yāʾāt al-iḍāfah)" : undefined;
          const openedPossessive=hn===wn+1&&movingYa&&originalYaLong&&!!originalYa&&
            ha.some(a=>a.rule.startsWith("madd-")&&a.range[0]<=originalYa.start&&a.range[1]>=originalYa.end);
          const matchingInclination=hn===wn+1&&inclined?matchingInclinedVowel(w.word,h.word,wa,ha):undefined;
          const end=w.word.letters.at(-1),beforeEnd=w.word.letters.at(-2),sourceEnd=h.word.letters.at(-1);
          const addedYa=wn===hn+1&&end?.base===SMALL_YEH&&!!beforeEnd&&!!sourceEnd&&
            sourceLetter(beforeEnd.base)===sourceLetter(sourceEnd.base)&&beforeEnd.vowel==="kasra"&&sourceEnd.vowel==="kasra"&&
            tanwinSkeleton(w.word)===tanwinSkeleton(h.word)?wa.find(a=>a.rule==="ya-zaidah"&&a.wajh?.selected==="ithbat"&&
              a.range[0]<=end.start&&a.range[1]>=end.end&&wa.some(m=>m.rule.startsWith("madd-")&&m.range[0]<=end.start&&m.range[1]>=end.end)):undefined;
          const haLink=wn===hn+1&&!!end&&[SMALL_WAW,SMALL_YEH].includes(end.base)&&beforeEnd?.base===HEH&&sourceEnd?.base===HEH?
            wa.find(a=>a.rule==="sila-ha-kinayah"&&a.range[0]<=beforeEnd.start&&a.range[1]>=end.end&&
              wa.some(m=>m.rule.startsWith("madd-")&&m.range[0]<=end.start&&m.range[1]>=end.end)):undefined;
          const nextSourceWord=source[pair.sourceIndex+1]?.word;
          const sourceQa=nextSourceWord?.letters[0];
          const targetNextQa=target[i+1]?.word.letters[0];
          const mimLength=wn===hn+1&&mimLink&&end?.base===SMALL_WAW&&beforeEnd?.base===MEEM&&sourceEnd?.base===MEEM&&
            (matches[i+1]?.sourceIndex===pair.sourceIndex+1||!!targetNextQa&&HAMZA_FAMILY.has(targetNextQa.base))&&
            !!sourceQa&&HAMZA_FAMILY.has(sourceQa.base)&&
            wa.some(a=>a.rule.startsWith("madd-")&&a.range[0]<=end.start&&a.range[1]>=end.end);
          const targetLetters=w.word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
          const sourceLetters=h.word.letters.filter(l=>![SMALL_WAW,SMALL_YEH].includes(l.base));
          const sakinIbdalEvidence=wa.some(a=>{
            if(a.rule!=="ibdal-hamzah"||a.range[0]<w.word.start||a.range[0]>=w.word.end)return false;
            const j=targetLetters.findIndex(l=>l.start===a.range[0]),t=targetLetters[j],s=sourceLetters[j];
            return j>0&&!!t&&[ALEF,YEH,0x0648].includes(t.base)&&!!s&&HAMZA_FAMILY.has(s.base)&&s.sukun&&
              targetLetters[j-1]?.vowel===sourceLetters[j-1]?.vowel&&independentIbdalCorresponds(w.word,h.word,j)&&
              wa.some(m=>m.rule.startsWith("madd-")&&m.range[0]<=t.start&&m.range[1]>=t.end);
          });
          const sakinIbdal=wn===hn+1&&sakinIbdalEvidence;
          const ibdalAndAddedYa=wn===hn+2&&sakinIbdalEvidence&&!!end&&end.base===SMALL_YEH&&!!beforeEnd&&!!sourceEnd&&
            sourceLetter(beforeEnd.base)===sourceLetter(sourceEnd.base)&&beforeEnd.vowel==="kasra"&&sourceEnd.vowel==="kasra"&&
            wa.some(a=>a.rule==="ya-zaidah"&&a.wajh?.selected==="ithbat"&&a.range[0]<=end.start&&a.range[1]>=end.end&&
              wa.some(m=>m.rule.startsWith("madd-")&&m.range[0]<=end.start&&m.range[1]>=end.end));
          const sourceFirst=h.word.letters[0],sourceSecond=h.word.letters[1],targetFirst=w.word.letters[0];
          const crossIbdal=wn===hn+1&&!!sourceFirst&&HAMZA_FAMILY.has(sourceFirst.base)&&!!sourceSecond&&
            (sourceSecond.shadda||isSakin(sourceSecond))&&!isMaddLetter(h.word.letters,1)&&!!targetFirst&&
            wa.some(a=>a.rule==="hamzatayn-kalimatayn"&&a.range[0]<=targetFirst.start&&a.range[1]>=targetFirst.end&&
              a.wajh?.selected.startsWith("ibdal")&&a.counts===6)&&
            wa.some(a=>a.rule.startsWith("madd-lazim-")&&a.range[0]===targetFirst.start&&a.counts===6);
          const crossIbdalShort=wn===hn+1&&!!sourceFirst&&HAMZA_FAMILY.has(sourceFirst.base)&&!!sourceSecond&&
            !!sourceSecond.vowel&&!sourceSecond.shadda&&!!targetFirst&&
            wa.some(a=>a.rule==="hamzatayn-kalimatayn"&&a.range[0]<=targetFirst.start&&a.range[1]>=targetFirst.end&&
              a.wajh?.selected==="ibdal"&&a.counts===2)&&
            wa.some(a=>a.rule==="madd-tabii"&&a.range[0]===targetFirst.start&&a.counts===2);
          const crossBeforeSilent=wn===hn+1&&!!sourceFirst&&HAMZA_FAMILY.has(sourceFirst.base)&&sourceSecond?.base===WAW&&!!targetFirst&&
            w.word.letters[1]?.base===WAW&&ha.some(a=>a.rule==="silent"&&a.range[0]===sourceSecond.start)&&
            wa.some(a=>a.rule==="silent"&&a.range[0]===w.word.letters[1]!.start)&&
            wa.some(a=>a.rule==="hamzatayn-kalimatayn"&&a.range[0]<=targetFirst.start&&a.range[1]>=targetFirst.end&&a.wajh?.selected==="ibdal"&&a.counts===2)&&
            wa.some(a=>a.rule==="madd-tabii"&&a.range[0]===targetFirst.start&&a.counts===2);
          const previousKey=target[i-1]?tanwinSkeleton(target[i-1]!.word):"",followingKey=target[i+1]?tanwinSkeleton(target[i+1]!.word):"";
          const movingContext=["البغاا|اردن","النساا|اتقيتن","للنبيا|اراد"].includes(`${previousKey}|${followingKey}`);
          const crossMoving=wn===hn+1&&movingContext&&key==="ان"&&!!sourceFirst&&HAMZA_FAMILY.has(sourceFirst.base)&&!!sourceSecond?.vowel&&!!targetFirst&&
            wa.some(a=>a.rule==="hamzatayn-kalimatayn"&&a.range[0]<=targetFirst.start&&a.range[1]>=targetFirst.end&&
              a.wajh?.selected==="ibdal-6"&&a.wajh.options.includes("ibdal-2")&&a.counts===6)&&
            wa.some(a=>a.rule.startsWith("madd-lazim-")&&a.range[0]===targetFirst.start&&a.counts===6);
          const targetSecond=targetLetters[1],originalSecond=sourceLetters[1],originalFollowing=sourceLetters[2];
          const sameIbdal=wn===hn+1&&!!targetSecond&&!!sourceFirst&&HAMZA_FAMILY.has(sourceFirst.base)&&
            !!originalSecond&&HAMZA_FAMILY.has(originalSecond.base)&&originalSecond.vowel==="fatha"&&!!originalFollowing&&
            (originalFollowing.shadda||isSakin(originalFollowing))&&!isMaddLetter(h.word.letters,h.word.letters.indexOf(originalFollowing))&&
            independentIbdalCorresponds(w.word,h.word,1)&&
            wa.some(a=>a.rule==="hamzatayn-kalima"&&a.range[0]===targetSecond.start&&a.wajh?.selected==="ibdal"&&a.counts===6)&&
            wa.some(a=>a.rule.startsWith("madd-lazim-")&&a.range[0]===targetSecond.start&&a.counts===6);
          const weakNabi=wn===2&&hn===0&&mimLink&&key==="نبياهم"&&tanwinSkeleton(h.word)==="نبيهم"&&
            w.word.letters.some((l,j)=>l.base===YEH&&!!w.word.letters[j+1]&&HAMZA_FAMILY.has(w.word.letters[j+1]!.base))&&
            h.word.letters.some(l=>l.base===YEH&&l.shadda);
          const ana=/^(?:و|ف)?انا$/u.test(tanwinSkeleton(w.word)) && present.includes("madd-munfasil") && hafsPresent.includes("silent");
          const farsh=sourceFarsh(surah,w.word,mode,wn,hn,target[i-1]?.word);
          const boundaryIwad=mode==="continue"&&present.includes("madd-iwad")&&
            wa.some(a=>a.rule==="surah-boundary"&&a.wajh?.selected==="sakt");
          const boundarySila=mode==="continue"&&wn<hn&&
            (target[i+1]?.ayah!==w.ayah) && wa.some(a=>a.rule==="surah-boundary"&&a.wajh?.selected==="sakt") &&
            h.word.letters.at(-1)?.base===SMALL_WAW;
          const boundaryLin=mode==="continue"&&wn>hn&&present.includes("madd-lin")&&
            wa.some(a=>a.rule==="surah-boundary"&&a.wajh?.selected==="sakt");
          const stopYa=mode==="stop"&&wn>hn&&wa.some(a=>a.rule==="madd-tabii"&&a.range[0]>=w.word.start&&
            a.range[0]<w.word.end&&a.derivation.startsWith("at the stop, the final yāʾ"));
          const stopIwad=mode==="stop"&&wn>hn&&present.includes("madd-iwad")&&present.includes("madd-muttasil");
          const tLast=w.word.letters.at(-1),tBefore=w.word.letters.at(-2),nextTarget=target[i+1],nextSource=source[pair.sourceIndex+1];
          const droppedBeforeWasl=mode==="continue"&&wn<hn&&tLast?.base===YEH&&tBefore?.vowel==="kasra"&&
            nextTarget?.ayah!==w.ayah&&nextTarget?.word.letters[0]?.base===ALEF&&
            matches[i+1]?.sourceIndex===pair.sourceIndex+1&&nextSource?.word.letters[0]?.base===HAMZAT_WASL;
          const differentStopPosition=mode==="stop"&&
            (target[i+1]?.ayah!==w.ayah)!==(source[pair.sourceIndex+1]?.ayah!==h.ayah);
          const hLast=h.word.letters.at(-1),hPrevious=h.word.letters.at(-2);
          // The source spelling establishes the long alif even when its
          // Ḥafṣ output supplies no length. Verify the two word endings,
          // the next waṣl and both target annotations independently.
          const restoredAlif = mode==="stop" && wn===hn+1 && !differentStopPosition &&
            nextTarget?.ayah!==w.ayah && nextSource?.word.letters[0]?.base===HAMZAT_WASL &&
            tLast?.base===YEH && tBefore?.vowel==="fatha" && hLast?.base===ALEF_MAKSURA &&
            hPrevious?.vowel==="fatha" && tBefore.base===hPrevious.base &&
            wa.some(a=>a.rule==="taqlil" && a.range[1]===tLast.end && a.citation.lines.includes(335)) &&
            wa.some(a=>a.rule==="madd-tabii" && a.range[0]===tLast.start && a.counts===2) &&
            !ha.some(a=>a.rule.startsWith("madd-") && a.range[0]<=hLast.start && a.range[1]>=hLast.end);
          const hafsStopSila=mode==="stop"&&wn<hn&&target[i+1]?.ayah!==w.ayah&&source[pair.sourceIndex+1]?.ayah!==h.ayah&&
            !!hLast&&[SMALL_WAW,SMALL_YEH].includes(hLast.base)&&hPrevious?.base===HEH&&
            ha.some(a=>a.rule==="madd-tabii"&&a.range[0]===hLast.start);
          const weakCandidate=differentStopPosition?"candidate different verse-ending stop position":
            weakNabi?"candidate farsh 458–459 and mīm ṣilah 112 (al-Wāfī f10, c80)":
            multiple?`candidate ${multiple}`:farsh?`candidate ${farsh}`:
            openedPossessive?"candidate opened possessive yāʾ (390–399; al-Wāfī yāʾāt al-iḍāfah)":
            mimLength?"candidate mīm ṣilah (112; al-Wāfī c80)":
            addedYa?`candidate additional yāʾ (Shāṭibiyyah ${addedYa.citation.lines.join(", ")})`:
            haLink?`candidate hāʾ linkage (Shāṭibiyyah ${haLink.citation.lines.join(", ")})`:
            ibdalAndAddedYa?"candidate sākin hamzah replacement and additional yāʾ (214–215, 420–424)":
            sakinIbdal?"candidate sākin first-radical hamzah replacement (214–215; al-Wāfī c133)":
            crossIbdal?"candidate cross-word hamzah replacement before sākin (176, 206–207; al-Wāfī c129)":
            crossIbdalShort?"candidate cross-word hamzah replacement before a moving consonant (206–207; al-Wāfī c129)":
            crossBeforeSilent?"candidate cross-word replacement before a silent wāw (206–207; al-Wāfī c129)":
            crossMoving?"candidate cross-word replacement before temporarily moving sākin (206–207; al-Wāfī c129)":
            sameIbdal?"candidate same-word hamzah replacement before sākin (176, 183–184; al-Wāfī c119)":
            matchingInclination?`candidate same inclined vowel (Shāṭibiyyah ${matchingInclination.citation.lines.join(", ")})`:undefined;
          const weakEvidence=sourceProof==="unavailable"?"":sourceProof==="different"?"; Ḥafṣ source forms differ":
            sourceProof==="exact"?"; Ḥafṣ normalized source features agree":`; Ḥafṣ source sign explains spelling (${sourceProof})`;
          const evidence=pair.strength==="weak"?`weak alignment${weakEvidence}${weakCandidate?`; ${weakCandidate}`:""}`:
            restoredAlif?"restored alif on full yāʾ with two counts and verse-ending taqlīl (168, 307, 315, 335–336)":
            differentStopPosition?"different stop position in verse":multiple ?? farsh ?? (divine && wn>hn?"divine-name written-length convention":
            boundaryIwad?"sakt boundary with stop ʿiwaḍ (Shāṭibiyyah 103–104)":
            boundarySila?"sakt boundary suppresses ṣilah (Shāṭibiyyah 103–104, 158–159)":
            boundaryLin?"sakt boundary with stop līn annotation (103–104, 168)":
            stopYa?"moving final yāʾ receives stop length annotation (168, 365)":
            stopIwad?"stop ʿiwaḍ after connected madd annotation (168, 365)":
            droppedBeforeWasl?"Ḥafṣ output retains final yāʾ before next-verse waṣl (168, 365)":
            hafsStopSila?"Ḥafṣ output retains a small-ṣilah madd at a stop (158–159; al-Wāfī c109)":
            ana?"anā before qaṭʿ difference":
            present.includes("madd-lin-mahmuz") && wn>hn?"līn-mahmūz lengthening present":
            openedPossessive?"opened possessive yāʾ before qaṭʿ (390–399; al-Wāfī yāʾāt al-iḍāfah)":
            mimLength?"mīm ṣilah before qaṭʿ (112; al-Wāfī c80)":
            addedYa?`additional yāʾ in connection (Shāṭibiyyah ${addedYa.citation.lines.join(", ")})`:
            haLink?`pronominal hāʾ linkage (Shāṭibiyyah ${haLink.citation.lines.join(", ")}; al-Wāfī c109–c112)`:
            ibdalAndAddedYa?"sākin hamzah replacement and additional yāʾ (214–215, 420, 422, 424; al-Wāfī c133, yāʾāt al-zawāʾid)":
            sakinIbdal?"sākin first-radical hamzah replaced by a long vowel (214–215; al-Wāfī c133)":
            crossIbdal?"second cross-word hamzah replaced before an original sākin (176, 206–207; al-Wāfī c115, c129)":
            crossIbdalShort?"second cross-word hamzah replaced before a moving consonant (206–207; al-Wāfī c129)":
            crossBeforeSilent?"second cross-word hamzah replaced before a silent wāw (206–207; al-Wāfī c129)":
            crossMoving?"second cross-word hamzah before a temporarily moving sākin (206–207; al-Wāfī c129)":
            sameIbdal?"second same-word hamzah replaced before an original sākin (176, 183–184; al-Wāfī c115, c119)":
            matchingInclination?`same long vowel, represented by an inclination-family annotation (Shāṭibiyyah ${matchingInclination.citation.lines.join(", ")})`:
            present.some(x=>["taqlil","dhawat-al-ya","fath-ra","imala-kubra"].includes(x)) && hn>wn?"inclination annotation present":
            present.some(x=>["naql","ibdal-hamzah","hamzatayn-kalima","hamzatayn-kalimatayn"].includes(x))?"changed hamzah annotation present":
            present.some(x=>["ya-idafah","ya-zaidah","sila-ha-kinayah","sila-mim-jam"].includes(x))?"ṣilah or yāʾ annotation present":
            w.ayah!==h.ayah?"different verse numbering; cause unresolved":"unclassified");
          differences.push({ref:`${surah}:${w.ayah}:${w.word.index}:${mode}`,source:`${surah}:${h.ayah}:${h.word.index}`,target:wn,hafs:hn,evidence});
        }
      }
    }
    await new Promise<void>(resolve=>setImmediate(resolve));
  }
  return {compared,unaligned,differences,weakSource};
}
export function renderAlignmentLedger(result:AlignmentLedger):string {
  const counts:Record<string,number>={};for(const d of result.differences)counts[d.evidence]=(counts[d.evidence]??0)+1;
  const reasons:Record<SourceProof,string>={exact:"matching source letters and vowels", "iqlab-sign":"the KFGQPC Ḥafṣ small mīm before bāʾ represents the tanwīn written by Tanzil (290; al-Wāfī c172)","maddah-sign":"a KFGQPC Ḥafṣ precomposed hamzah with maddah corresponds to Tanzil's hamzah and alif", "both-signs":"both the small-mīm and precomposed-maddah source conventions apply",different:"the source forms still differ; the alignment requires a decision",unavailable:"no independently aligned Ḥafṣ source word was available"};
  const corroboration=`## Ḥafṣ source corroboration for weak rows\n\n${result.weakSource.available?"The KFGQPC Ḥafṣ file is consulted only by this diagnostic. Exact agreement compares canonicalized base letters, vowels, tanwīn and shaddah; the comparison folds hamzah seats, waṣl alif and yāʾ/maqṣūrah, and excludes dagger alif, small wāw/yāʾ and sukūn. It neither proves the weak Warsh-to-source correspondence nor independently accounts for every long vowel. Its small mīm and maddah are read only as source evidence, never as engine rule predicates.":"The optional KFGQPC Ḥafṣ source is unavailable, so the weak rows have no second-source comparison."}\n\n| Source comparison | Word/mode rows |\n| --- | ---: |\n`+
    Object.entries(result.weakSource.counts).map(([kind,count])=>`| ${kind} | ${count} |`).join("\n")+
    `\n\n| Warsh reference / word / mode | Comparison | Explanation |\n| --- | --- | --- |\n`+
    (result.weakSource.exceptions.map(x=>`| ${x.ref} | ${x.kind} | ${reasons[x.kind]} |`).join("\n")||"| — | — | No exceptional source comparisons. |");
  return `# Warsh–Tanzil length-alignment diagnostic\n\nGenerated by \`node --import tsx tools/riwayat/alignment-ledger.ts --write\`. Each row compares distinct annotated madd positions in an aligned word, in both continuation and stop modes. The alignment is approximate and two engines can miss the same vowel. Farsh labels identify the named word and direction described by their cited sources; the other labels are evidence to investigate, not accepted exceptions. The divine-name category captures an existing annotation convention, līn mahmūz indicates Warsh-specific lengthening, and the anā class refers to Shāṭibiyyah 521. For the same-inclination-vowel class, matching canonical spellings and preceding consonants place the inclination annotation on the same vowel as a counted Ḥafṣ madd; this does not establish the correctness of the inclination rule. Weak-alignment candidate labels remain unresolved. No KFGQPC text is included.\n\nCompared word/mode pairs: ${result.compared}; unaligned Warsh words: ${result.unaligned}; differences: ${result.differences.length}.\n\n${corroboration}\n\n## Annotation differences\n\n| Evidence class | Occurrences |\n| --- | ---: |\n`+Object.entries(counts).sort().map(([k,v])=>`| ${k} | ${v} |`).join("\n")+`\n\n| Warsh reference / word / mode | Tanzil reference / word | Warsh positions | Ḥafṣ positions | Evidence |\n| --- | --- | ---: | ---: | --- |\n`+result.differences.map(d=>`| ${d.ref} | ${d.source} | ${d.target} | ${d.hafs} | ${d.evidence} |`).join("\n")+"\n";
}
/** Compact, reproducible counts; the detailed ledger remains available for investigation. */
export function summarizeAlignmentLedger(result:AlignmentLedger) {
  const counts:Record<string,number>={};
  for(const difference of result.differences)counts[difference.evidence]=(counts[difference.evidence]??0)+1;
  return {compared:result.compared,unaligned:result.unaligned,differences:result.differences.length,
    weakSource:result.weakSource,counts:Object.fromEntries(Object.entries(counts).sort(([a],[b])=>a.localeCompare(b)))};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const r=await alignmentLedger();const summary=summarizeAlignmentLedger(r);if(process.argv.includes("--write"))writeFileSync("reports/warsh-alignment-ledger.md",process.argv.includes("--summary")?`# Alignment summary\n\nGenerated by \`node --import tsx tools/riwayat/alignment-ledger.ts --summary --write\`. Counts are diagnostic, not adjudications. Run without --summary for site details.\n\n\`\`\`json\n${JSON.stringify(summary,null,2)}\n\`\`\`\n`:renderAlignmentLedger(r));console.log(JSON.stringify(summary,null,2));}
