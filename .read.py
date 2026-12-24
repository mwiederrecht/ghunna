import json,re,sys,unicodedata as u
def strip(x): return ''.join(c for c in x if u.category(c)!='Mn').replace('ـ','')
ns=set()
for a in sys.argv[2].split(','):
 p=list(map(int,a.split('-')));ns.update(range(p[0],p[-1]+1))
if sys.argv[1]=='p':
 for l in open('../data/shatibiyyah/shatibiyyah-numbered.md'):
  if l.split(':')[0].replace(' [!]','').isdigit() and int(l.split(':')[0].replace(' [!]','')) in ns:print(strip(l).strip().replace(' ... ',' '))
elif sys.argv[1]=='d':
 for l in json.load(open('../data/durar/durar.json'))['lines']:
  if l['n'] in ns: print(l['n'],strip(l['a']+' '+l['b']))
else:
 for l in open('../data/shatibiyyah/wafi-commentary.md'):
  if not l.startswith('{'):continue
  j=json.loads(l);a,b=j['range']
  if not ns.intersection(range(a,b+1)):continue
  s=strip(j['full' if sys.argv[1]=='w' else 'summary'])
  if len(sys.argv)>3:s=' '.join(m.group(0) for m in re.finditer('.{0,55}(?:'+sys.argv[3]+').{0,120}',s))
  if s:print(a,s)
