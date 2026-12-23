import { readFileSync } from 'node:fs';
import { WARSH_AZRAQ } from './src/riwayah.js';
import { annotateVerse } from './src/verse.js';
import { loadRiwayahCorpus } from './src/riwayat/common/kfgqpc-corpus.js';
const rows:{sura_no:number;aya_no:number}[]=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'));
const corpus=loadRiwayahCorpus(rows);
const variants:[string,string|number, 'continue'|'stop'][]=[
 ['maddBadal',2,'continue'],['maddBadal',4,'continue'],['maddLinMahmuz',6,'continue'],['dhawatAlYa','fath','continue'],
 ['noonQalam','izhar','continue'],['nakhluqkum','partial','continue'],['doubleHamzaFath','tashil','continue'],
 ['doubleHamzaWords','ibdal','continue'],['doubleHamzaWords','tashil','continue'],['haulaiIn','ibdal-ya','continue'],['bighaiIn','ibdal-ya','continue'],['bighaiIn','ibdal-2','continue'],['bighaiIn','ibdal-6','continue'],
 ['sameHamzaMovingSakin',2,'continue'],['differentHamzaDammKasr','ibdal','continue'],['jaaAlHamza','tashil','continue'],['jaaAlHamza','ibdal-6','continue'],['allaiWasl',2,'continue'],
 ['araayta','tashil','continue'],['haantum','tashil','continue'],['interrogativeWasl','tashil','continue'],['alanIbdalLength',6,'continue'],['alanBadal','three-lengths','continue'],['ulaBadal','three-lengths','continue'],
 ['fawatihAyn',4,'continue'],['openingMimNaql',2,'continue'],['jarJabbar','fath','continue'],['arakahum','fath','continue'],['lamAlifSeparated','tarqiq','continue'],['mahyaya','fath','continue'],['kitabiyahHa','naql','continue'],['maliyahHa','idgham','continue'],['raTanwinFath','tarqiq','continue'],['raHayran','tarqiq','continue'],['raFirq','tafkhim','continue'],['taamanna','ikhtilas','continue'],
 ['maddArid',2,'stop'],['maddArid',4,'stop'],['maddLinStop','qasr','stop'],['maddLinStop',4,'stop'],['lamStop','tarqiq','stop'],['raMisrStop','tarqiq','stop'],['raQitrStop','tarqiq','stop'],['allaiStop','rawm-tashil-2','stop'],['allaiStop','rawm-tashil-6','stop'],['araaytaStop','ibdal-dani','stop'],['stopHaKinayah','allow-all','stop'],['stopVowel','rawm','stop'],['stopVowel','ishmam','stop']
];
const base={...WARSH_AZRAQ,maddBadal:6 as const,stricterTahrirat:false};
type State={key:string;value:string|number;mode:string;verses:number;ranges:number;rules:Record<string,number>;errors:number;errorExamples:string[];examples:string[]};
const stats:State[]=variants.map(([key,value,mode])=>({key,value,mode,verses:0,ranges:0,rules:{},errors:0,errorExamples:[],examples:[]}));
const annotationCounts={continue:0,stop:0,both:0};
function map(a:readonly any[]){return new Map(a.map(x=>[`${x.rule}:${x.range[0]}:${x.range[1]}`,JSON.stringify(x)]));}
for(const row of rows){
 const ref=`${row.sura_no}:${row.aya_no}`;
 const bases={continue:map(annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,mode:'continue'}).annotations),stop:map(annotateVerse(row.sura_no,row.aya_no,{riwayah:base,corpus,mode:'stop'}).annotations)};
 for(const mode of ['continue','stop','both'] as const)
  annotationCounts[mode]+=annotateVerse(row.sura_no,row.aya_no,{riwayah:WARSH_AZRAQ,corpus,mode}).annotations.length;
 for(const [i,[key,value,mode]] of variants.entries()){
  const stat=stats[i]!;
  try{
   const next=map(annotateVerse(row.sura_no,row.aya_no,{riwayah:{...base,[key]:value},corpus,mode}).annotations);
   const prior=bases[mode];let changed=false; const ranges=new Set<string>();
   for(const k of new Set([...prior.keys(),...next.keys()]))if(prior.get(k)!==next.get(k)){
    changed=true;const [rule,start,end]=k.split(':');ranges.add(`${start}:${end}`);stat.rules[rule!]=(stat.rules[rule!]??0)+1;
   }
   if(changed){stat.verses++;stat.ranges+=ranges.size;if(stat.examples.length<5)stat.examples.push(ref);}
  }catch(e){stat.errors++;if(stat.errorExamples.length<3)stat.errorExamples.push(`${ref}: ${String(e)}`);}
 }
}
console.log(JSON.stringify({annotationCounts,stats},null,2));
