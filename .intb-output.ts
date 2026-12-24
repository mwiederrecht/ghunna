import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {loadRiwayahCorpus} from './src/riwayat/common/kfgqpc-corpus.js';
import {WARSH_AZRAQ} from './src/riwayah.js';
import {annotateVerse} from './src/verse.js';
const rows=JSON.parse(readFileSync('vendor/riwayat/kfgqpc/warsh/warshData_v10.json','utf8'));
const corpus=loadRiwayahCorpus(rows);
const opts=[WARSH_AZRAQ,{...WARSH_AZRAQ,maddBadal:2 as const,maddLinMahmuz:4 as const,dhawatAlYa:'fath' as const},{...WARSH_AZRAQ,maddBadal:6 as const,maddLinMahmuz:6 as const,dhawatAlYa:'taqlil' as const,maddArid:2 as const,stricterTahrirat:false}];
const out:Record<string,{hash:string,rules:Record<string,number>} >={};
for(const row of rows)for(const [i,riwayah] of opts.entries())for(const mode of ['continue','stop','both'] as const){
 const annotations=annotateVerse(row.sura_no,row.aya_no,{corpus,riwayah,mode}).annotations;
 const rules:Record<string,number>={};for(const x of annotations)rules[x.rule]=(rules[x.rule]??0)+1;
 out[`${row.sura_no}:${row.aya_no}:${i}:${mode}`]={hash:createHash('sha256').update(JSON.stringify(annotations)).digest('hex'),rules};
}
writeFileSync(process.argv[2]!,JSON.stringify(out));console.log(`saved ${Object.keys(out).length} records`);
