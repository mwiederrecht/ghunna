from pathlib import Path
import json,re,collections
p=Path('src/riwayat/qalun')
data=json.load(open('.tables'))
out=collections.defaultdict(list)
def codes(s):return [ord(x) for x in s]
def add(lines,loc,b,v,name,extra):
 key=(tuple(lines),b,v,name,json.dumps(extra,ensure_ascii=False))
 out[key].append(loc)
V={None:'.','damma':'u','kasra':'i','fatha':'a','fath':'A','kasr':'I','damm':'U'}
for file,d in data.items():
 for x in d['rows']:
  b=''.join(chr(i) for i in x['bases'])
  v=''.join(('*' if i in x['doubled'] else '')+V[t or e] for i,(t,e) in enumerate(zip(x.get('tanwins',[None]*len(b)),x['vowels'])))
  name=x['readings'][0]['name']
  lines=x['poemLines']
  if x['surah']==2 and x['ayah'] in (176,188) and (x['word']!=1):lines=[499]
  if name=='naḥshuruhum' and x['surah']==25:lines=[921]
  extra={k:x[k] for k in ['linkingFinal','wasl','soundBases','yaIdafah','expandHamzaAlif'] if k in x}
  add(lines,(x['surah'],x['ayah'],x['word']),b,v,name,extra)
changes={'18:80:2':'ua*iaua.','25:19:5':'a.ai.u.a','33:40:10':'aa.ia','46:18:4':'aiua*iau.','61:14:5':'i*ai','66:5:5':'ua*iau','79:18:5':'a*a*a..','80:6:2':'a*a*a..','84:12:0':'aua*a..','98:6:15':'..aiai','98:7:8':'..aiai'}
for l in open('.forms'):
 L,w,s,*v,name=l.split();v=changes.get(w,''.join(v))
 if L=='19?':L='778'
 if w.startswith('24:7:'):L='686'
 if w.startswith('33:40:'):s,name='وخاتم','wa-khātima'
 if w.startswith('98:7'):name='al-barīʾati'
 for loc in w.split(','):
  if loc=='64:9:15':s1,v1,n='وندخله','au.i.u','wa-nudkhilhu'
  else:s1,v1,n=s,v,name
  ext={}
  if s1.startswith('ال') or s1=='اتبع':ext['wasl']=[0]
  if s1 in ['فاتبع','فاعتلوه','والخٰمسة']:ext['wasl']=[1]
  if s1=='اني':ext['soundBases']=codes('إني')
  if s1 in ['سءت','البرءة']:ext['expandHamzaYa']=[s1.index('ء')]
  if s1 in ['وفتحت','يتبعهم'] and loc in ['78:19:0','26:223:1']:ext['linkingFinal']=True
  if s1.endswith('ؤا'):ext['silentFinal']=True
  if s1 in ['يبدله','قيله','وقيله','فيضٰعفه','نوره','أمره','وكتٰبه','ونصفه','وثلثه','أنه']:pass
  add([int(t) for t in L.split(',')],tuple(map(int,loc.split(':'))),s1,v1,n,ext)
outlines=[]
for (lines,b,v,name,extra),locs in sorted(out.items(),key=lambda item:item[1][0]):
 assert len(b)==len(v.replace('*','')),(b,v,name)
 sites=', '.join('['+', '.join(map(str,site))+']' for site in locs)
 features=re.sub(r'"(\w+)":',r'\1:',extra)
 outlines.append(f'  ...form({list(lines)}, [{sites}], "{b}", "{v}", "{name}"'+(', '+features if features!='{}' else '')+'),')
print('forms',len(outlines),'sites',sum(len(a) for a in out.values()))
Path('.body').write_text('\n'.join(outlines)+'\n')
