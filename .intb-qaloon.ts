import {pathToFileURL} from 'node:url';
import {alignmentCorpusSummaries} from './tools/riwayat/alignment-corpus-summary.js';
const old=await import(pathToFileURL('/private/tmp/ghunna-intb-preqal/tools/riwayat/alignment-corpus-summary.ts').href);
const a=old.alignmentCorpusSummaries(true,['qaloon'])[0],b=alignmentCorpusSummaries(true,['qaloon'])[0];
const before=new Set(a.apiUnaligned),after=new Set(b.apiUnaligned);
console.log(JSON.stringify({before:a.counts,after:b.counts,added:b.apiGapDetails.filter((x:any)=>!before.has(x.ref)),removed:a.apiGapDetails.filter((x:any)=>!after.has(x.ref))},null,2));
