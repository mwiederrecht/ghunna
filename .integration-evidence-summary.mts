import { evidenceAudit } from './tools/riwayat/evidence-audit.js';
const r=await evidenceAudit(),out:any={verses:r.verses,mixed:r.mixed.length,sourceExceptions:r.sourceExceptions,families:{},independentFirstRadical:r.independentFirstRadical};
for(const [name,f] of Object.entries(r.families)){
 const unmatched=f.mixed.filter(x=>x.reason.includes('not yet adjudicated')||x.reason.includes('needs verification')||x.reason.includes('needs an independent decision'));
 const reasons:Record<string,{count:number;examples:string[]}>={};
 for(const x of unmatched){const key=x.reason.split('; independent sign/source exception')[0]!.replace(/annotation: /,'');const g=reasons[key]??(reasons[key]={count:0,examples:[]});g.count++;if(g.examples.length<4)g.examples.push(x.ref);}
 out.families[name]={cells:f.cells,skipped:f.skipped,skippedSites:f.skippedSites,mixedCount:f.mixed.length,unmatched:reasons,notes:f.notes};
}
console.log(JSON.stringify(out));
