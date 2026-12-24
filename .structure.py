from pathlib import Path
import re
q=Path('src/riwayat/qalun'); c=q.parent/'common'
def change(file,a,b):
 t=file.read_text()
 assert a in t,a
 file.write_text(t.replace(a,b))
def mergefiles(paths,name):
 chars=set();imports=[];bodies=[]
 for p in paths:
  s=p.read_text()
  for l in s.splitlines():
   if l.startswith('import '):
    if 'chars.js' in l:chars.update(l.split('{')[1].split('}')[0].strip().split(', '))
    elif l not in imports:imports.append(l)
  bodies.append(re.sub('^import .*\n','',s,flags=re.M).strip())
 if chars:imports.insert(0,'import { '+', '.join(sorted(chars))+' } from "../../chars.js";')
 name.write_text('\n'.join(imports)+'\n\n'+'\n\n'.join(bodies)+'\n')
 for p in paths:
  if p!=name:p.unlink()
mergefiles([q/(f+'.ts') for f in ['possessive-ya','inni','wasl-ya']],q/'possessive-ya.ts')
mergefiles([q/(f+'.ts') for f in ['ordinary-possessive-ya','mai-ya']],q/'ordinary-possessive-ya.ts')
change(q/'reading.ts','import { qalunAhdiYah, qalunInniYah, qalunMamatiYah } from "./inni.js";\n','')
change(q/'reading.ts','import { qalunPossessiveYah } from "./possessive-ya.js";\nimport { qalunWaslYah } from "./wasl-ya.js";','import { qalunAhdiYah, qalunInniYah, qalunMamatiYah, qalunPossessiveYah, qalunWaslYah } from "./possessive-ya.js";')
change(q/'engine.ts','import { qalunMaiYaPolicy } from "./mai-ya.js";\nimport { qalunOrdinaryPossessiveYa }','import { qalunMaiYaPolicy, qalunOrdinaryPossessiveYa }')
change(Path('test/qalun-mai-ya.test.ts'),'qalun/mai-ya.js','qalun/ordinary-possessive-ya.js')
(q/'word-index.ts').rename(c/'word-index.ts')
change(q/'word-tables.ts','"./word-index.js"','"../common/word-index.js"')
change(Path('test/qalun-word-index.test.ts'),'qalun/word-index.js','common/word-index.js')
Path('test/qalun-word-index.test.ts').rename('test/riwayat-word-index.test.ts')
p=q/'fixed-readings.ts'
rows={};s=p.read_text();i=s.index('  ...form(')
for line in s[i:].splitlines():
 if line=='];':break
 m=re.fullmatch(r'(  \.\.\.form\(\[[\d, ]+\], \[)(.*?)(\], ".*)',line)
 assert m,line
 rows.setdefault((m[1],m[3]),[]).append(m[2])
p.write_text(s[:i]+''.join(a+', '.join(sites)+b+'\n' for (a,b),sites in rows.items())+'];\n')
print(len(rows))
