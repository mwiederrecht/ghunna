import re,json
V={None:'.','damma':'u','kasra':'i','fatha':'a','fath':'A','kasr':'I','damm':'U'}
def standard(t):
 a=''
 for x in t.split('/'):
  b,v,n,d=x.split(',');a+=('*' if d=='1' else '')+V[v or n or None]
 return ''.join(chr(int(x.split(',')[0])) for x in t.split('/')),a.lstrip('*')
u={l.split()[1]:standard(l.split()[3]) for l in open('.before') if l.split()[2]!='ha-lexeme'}
for l in open('.forms'):
 L,w,s,*v,name=l.split();a=''.join(v)
 for loc in w.split(','):
  if loc not in u:print('MISSING',loc);continue
  t,b=u.pop(loc)
  if s!=t.rstrip('ۥۦ') or a!=b[:len(b)-(len(t)-len(s))] or len(s)!=len(a.replace('*','')):print(loc,s,a,t,b)
print(len(u), ' '.join(loc+'='+s for loc,(s,_) in u.items()))
