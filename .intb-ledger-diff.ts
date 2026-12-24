import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';import {letterLedger,renderLedger} from './tools/riwayat/letter-ledger.js';
const old=await import(pathToFileURL('/private/tmp/ghunna-intb-ledger-before/tools/riwayat/letter-ledger.ts').href);
const a=await old.letterLedger(),b=await letterLedger();
const flatten=(r:any)=>{const m=new Map<string,string>();for(const [kind,refs] of Object.entries(r.locations) as any)for(const [ref,offsets] of Object.entries(refs) as any)for(const offset of offsets)m.set(`${ref}@${offset}`,kind);return m};
const x=flatten(a),y=flatten(b),groups:Record<string,{n:number,examples:string[]}>={};for(const [ref,k] of x){const to=y.get(ref);if(k===to)continue;const key=`${k} -> ${to}`,g=groups[key]??={n:0,examples:[]};g.n++;if(g.examples.length<8)g.examples.push(ref)}
console.log(JSON.stringify({before:createHash('sha256').update(old.renderLedger(a)).digest('hex'),after:createHash('sha256').update(renderLedger(b)).digest('hex'),beforeIssues:a.issues.length,afterIssues:b.issues.length,groups},null,2));
