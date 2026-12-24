import re,json
from pathlib import Path
p=Path('src/riwayat/qalun')
d=json.load(open('.tables'))
f=p/'word-tables.ts'
s=f.read_text()
for file,group in d.items():
 path=p/(file[2:-3]+'.ts')
 s=re.sub('^import .* from "'+re.escape(file)+'";\n|^tables.add\\('+group['constant']+',.*\n','',s,flags=re.M)
 if file=='./mai-ya.js':
  t=path.read_text();path.write_text(t[:t.index('export const QALUN_MAI_FARSH')]+t[t.index('/** Retain'):])
 else:
  if path.exists():path.unlink()
 for t in Path('test').glob('qalun-*.test.ts'):
  text=t.read_text()
  if '/qalun/'+file[2:] not in text:continue
  if 'qalunBaqarahFarsh' in text:
   text=text.replace('qalunBaqarahFarsh','fixedPositions').replace('baqarah-farsh','fixed-readings').replace('vowels: positions','tanwins: positions.map(p => p.tanwin), vowels: positions').replace('positions, false, false','positions, false').replace('expect(reading.some((item) => item.kind === "vowel" && item.quality === "imala")).toBe(false);','expect(reading.map(p => p.vowel)).toEqual(positions.map(p => p.vowel));')
  elif text.count('expect(')==3 and len(text.splitlines())<=26 and 'for (const boundary' in text:
   t.unlink();continue
  else:
   sites=', '.join('"'+str(x['surah'])+':'+str(x['ayah'])+':'+str(x['word'])+'"' for x in group['rows'])
   text=text.replace('import { '+group['constant']+' } from "../src/riwayat/qalun/'+file[2:]+'";','import { FIXED_READINGS } from "../src/riwayat/qalun/fixed-readings.js";\nconst sites = FIXED_READINGS.filter(s => ['+sites+'].includes([s.surah, s.ayah, s.word].join(":")));').replace(group['constant'],'sites')
  t.write_text(text)
s='import { FIXED_READINGS, fixedPositions, type FixedSite } from "./fixed-readings.js";\n'+s
s=s.replace('const tables =','''const fixed = new WordTableIndex<FixedSite, ReadingPosition, ReadingPosition[]>();
fixed.add(FIXED_READINGS, (site, positions, _start, stop) => fixedPositions(site, positions, stop));

/** Normalize before resolving boundaries so a change of final vowel or
 * initial waṣl is visible from both sides of the same junction. */
export function fixedWords(ref: { surah: number; ayah: number } | undefined, words: ReadonlyMap<number, readonly ReadingPosition[]>,
  stops: ReadonlySet<number>) {
  const result = new Map<number, {site: FixedSite; positions: ReadingPosition[]}>();
  if (ref) for (const {site, resolve} of fixed.get(ref.surah, ref.ayah)) {
    const positions = resolve(words.get(site.word) ?? [], false, stops.has(site.word));
    if (!positions) continue;
    if (result.has(site.word)) throw new Error("Conflicting fixed readings");
    result.set(site.word, {site, positions});
  }
  return result;
}

const tables =''')
f.write_text(s)
f=p/'reading.ts';s=f.read_text().replace('import { qalunFarshWords }','import { fixedWords, qalunFarshWords }')
idx=s.index('  for (const [word, positions] of grouped)')
s=s[:idx]+'''  const fixed = fixedWords(opts.verseRef, grouped, stoppedWords);
'''+s[idx:]
s=s.replace('    const source = opts.alignedSourceWords','    if (fixed.has(word)) continue;\n    const source = opts.alignedSourceWords')
s=s.replace('  const normalized = input.flatMap((item): ReadingInputItem[] => item.kind === "position" ?\n    (replacements.get(`${item.position.word}:${item.position.letter}`) ?? [item.position]).map((position) => ({ kind: "position", position })) : [item]);','''  const normalized = input.flatMap((item): ReadingInputItem[] => {
    if (item.kind !== "position") return [item];
    const { word, letter } = item.position;
    const form = fixed.get(word);
    const slots = form ? (letter === 0 ? form.positions : []) : replacements.get(`${word}:${letter}`) ?? [item.position];
    return slots.map(position => ({kind: "position", position}));
  });''')
s=s.replace('of farshWords.values()) if (site.yaIdafah','of fixed.values()) if (site.yaIdafah')
s=s.replace('for (const { site } of farshWords.values()) {','for (const { site } of [...fixed.values(), ...farshWords.values()]) {')
a=s.index('  const seen = new Set');b=s.index('  const lexicalChoices =',a)
s=s[:a]+'''  // Replace a whole pronounced word exactly once, even when several
  // sounds share a single written origin. More specific readings win.
  const overrides = new Map<number, readonly ReadingItem[]>(openings);
  const put = (word: number, sounds?: readonly ReadingItem[]) => { if (sounds) overrides.set(word, sounds); };
  for (const [word, sounds] of haWords) put(word, sounds);
  put(0, maliki);
  for (const group of [allaiWords, haAntumWords, araaytaWords]) for (const [word, value] of group) put(word, value?.items);
  put(8, riyan?.items);
  if (alanSite) put(alanSite.word!, alan?.items);
  for (const [word, sounds] of nabiWords) put(word, sounds);
  if (nabiSite) put(nabiSite.word, nabi?.items);
  for (const [word, value] of farshWords) put(word, value.items);
  for (const [word, sounds] of plainAlanWords) put(word, sounds);
  for (const [word, value] of ziyadaWords) put(word, value.items);
  for (const group of [zakariyyaWords, tadhakkarWords]) for (const [word, sounds] of group) put(word, sounds);
  if (reducedSite) put(reducedSite.word, reduced?.items);
  put(4, mahyaya?.items);
  put(6, sui?.items);
  put(2, ula?.first);
  put(3, ula?.second);
  put(7, atani?.items);
  put(5, ahaba);
  put(QALUN_ASHHADU.word, ashhadu);
  const items: ReadingItem[] = [];
  let replaced = -1;
  for (const item of base.items) {
    if (!("origin" in item)) { items.push(item); continue; }
    const word = item.origin.word;
    if (replaced === word) continue;
    const sounds = overrides.get(word), reason = unresolved.get(word);
    if (sounds) items.push(...sounds);
    else if (reason) for (const { letter, range } of grouped.get(word)!)
      items.push({kind: "unresolved", origin: { word, letter, range }, reason});
    else { items.push(item); continue; }
    replaced = word;
  }
'''+s[b:]
f.write_text(s)
