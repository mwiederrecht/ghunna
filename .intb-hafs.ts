import {pathToFileURL} from 'node:url';import {createHash} from 'node:crypto';import {CORPUS_LINES} from './src/corpus-data.js';import {annotateVerse} from './src/verse.js';
const old=await import(pathToFileURL('/private/tmp/ghunna-hafs-original/src/verse.ts').href),refs=CORPUS_LINES.split('\n').map(x=>x.split('|')).filter(x=>x.length>=3);
const options=[{mode:'continue' as const},{mode:'stop' as const},{mode:'both' as const},{startFresh:true},{stopAt:0}];const a=createHash('sha256'),b=createHash('sha256'),changed:string[]=[];let records=0;
for(const [s,v] of refs)for(const opts of options){const x=JSON.stringify(old.annotateVerse(Number(s),Number(v),opts)),y=JSON.stringify(annotateVerse(Number(s),Number(v),opts));a.update(x+'\n');b.update(y+'\n');if(x!==y&&changed.length<30)changed.push(`${s}:${v}:${JSON.stringify(opts)}`);records++}
console.log(JSON.stringify({records,before:a.digest('hex'),after:b.digest('hex'),changed},null,2));
