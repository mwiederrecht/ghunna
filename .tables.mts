import {readFileSync,writeFileSync} from 'node:fs'
const table=readFileSync("src/riwayat/qalun/word-tables.ts","utf8")
const grouped={}
for(const [,constant] of table.matchAll(/tables.add\((\w+), qalunBaqarahFarsh\)/g)){
const file=table.split('\n').find(l=>l.startsWith("import { "+constant+" ")||l.startsWith("import { "+constant+",")).split('"')[1]
const rows=(await import('./src/riwayat/qalun/'+file))[constant]
grouped[file]={constant,rows}
}
writeFileSync('.tables',JSON.stringify(grouped))
