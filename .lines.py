from pathlib import Path
import sys,re,unicodedata as u
src=Path('src/riwayat/qalun')
n={}
for file in src.glob('*.ts'):
 for m in re.finditer('name: "([^"]+)", option: "[^"]+"[^\n]{0,90}?poemLines: \\[(\\d+)',file.read_text()):
  n.setdefault(int(m[2]),set()).add(m[1])
for l in open('../data/shatibiyyah/shatibiyyah-numbered.md'):
 if not re.match('^[0-9]+',l):continue
 i=int(l.split(':')[0].split(' ')[0])
 if not int(sys.argv[1])<=i<=int(sys.argv[2]) or (len(sys.argv)>3 and i not in n):continue
 print(i,''.join(c for c in l.split(':')[1].strip() if u.category(c)!='Mn' and c!='ـ').replace(' ... ',' '),' '.join(sorted(n.get(i,[]))))
