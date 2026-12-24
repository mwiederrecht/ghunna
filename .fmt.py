import sys,collections
d=collections.defaultdict(list)
def ar(t):
 if t=='-': return t
 return ''.join(chr(int(c.split(',')[0]))+('ّ' if c.split(',')[3]=='1' else '')+{'':'','damma':'ُ','kasra':'ِ','fatha':'َ','kasr':'ٍ','damm':'ٌ','fath':'ً'}[c.split(',')[1] or c.split(',')[2]] for c in t.split('/'))
for line in open(sys.argv[1]):
 if not line.startswith('? '):continue
 _,site,why,a,b=line.split()
 d[why].append((site,ar(a),ar(b)))
for k,v in d.items():
 print(k,len(v)); print(' '.join(f'{s} {a}'+('='+b if b!='-' else '') for s,a,b in v[:int(sys.argv[2])]))
