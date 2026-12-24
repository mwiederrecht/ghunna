import re,json
from pathlib import Path
t=Path('test')
paths=sorted([p for m in ['riwayat-ha-*.test.ts','riwayat-more-ha-*.test.ts'] for p in t.glob(m) if 'link-evidence' not in p.name])
stems=[];negative=[]
for p in paths:
 s=p.read_text()
 stems+=json.loads(re.search(r'for \(const \w+ of (\[.*?\])\)',s,re.S)[1])
 negative+=re.findall('"([\u0600-\u06ff]+ [\u0600-\u06ff]+)"',s)
stems=list(dict.fromkeys(stems));negative=list(dict.fromkeys(negative))
print(len(stems),negative)
prefix=(t/'riwayat-ha-object-families.test.ts').read_text().split('describe(')[0]
def lines(xs):
 return '\n'.join('  '+', '.join(json.dumps(s,ensure_ascii=False) for s in xs[i:i+7])+',' for i in range(0,len(xs),7))
out=prefix+'''// Shāṭibiyyah 158. These include possessive nouns, prepositions and
// verb objects. All have a moving preceding consonant.
const suffixes = [
'''+lines(stems)+'''
];
const controls = [
'''+lines(negative)+'''
];

function verify(text: string, expected: boolean) {
  const verse = tokenize(text);
  for (const boundary of [{}, {startFresh:true}, {stopAt:0}]) {
    const reading = withHaKinayah(resolveReading(text, readingInput(verse, boundariesFor(verse, boundary, "continue"))), qalunHaPolicy(QALUN));
    const linked = expected && !("stopAt" in boundary);
    expect(reading.items.some(i => i.kind === "vowel" && i.cause === "sila-ha"),text).toBe(linked);
    expect(haKinayahRules(reading).some(i => i.rule === "sila-ha-kinayah"),text).toBe(linked);
  }
}
describe("Hāʾ al-kināyah between moving consonants", () => {
  it("links after a moving consonant, including after a restart", () => {
    for (const stem of suffixes) verify(stem + " كِتَابٌ",true);
  });
  it("excludes root hāʾ, long preceding vowels and other endings", () => {
    for (const text of controls) verify(text,false);
  });
});
'''
assert len(stems)>130 and len(negative)>6
(t/'riwayat-ha-families.test.ts').write_text(out)
for p in paths:
 if p.name!='riwayat-ha-families.test.ts':p.unlink()
def combine(target,others):
 p=t/(target+'.test.ts');s=p.read_text()
 for other in others:
  f=t/(other+'.test.ts');text=f.read_text()
  header,body=text.split('describe(',1)
  for l in header.splitlines():
   if not l:continue
   assert l.startswith('import '), l
   if l not in s:
    if l.startswith('import { '):
     mod=l.split(' from ')[1]
     dupe=next((x for x in s.splitlines() if x.startswith('import { ') and x.endswith(mod)),None)
     if dupe:
      s=s.replace(dupe,'import { '+', '.join(sorted(set((dupe.split('{ ')[1].split(' }')[0]+', '+l.split('{ ')[1].split(' }')[0]).split(', '))))+' } from '+mod)
      continue
    s=l+'\n'+s
  s+='\ndescribe('+body
  p.write_text(s);f.unlink()
combine("qalun-independent-words",["qalun-independent-more","qalun-unaligned-words","qalun-fa-akharan","qalun-kalimatu"])
combine("qalun-fixed-readings",["qalun-more-cited-words","qalun-repeated-verb-farsh"])
