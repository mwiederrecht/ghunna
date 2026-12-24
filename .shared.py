from pathlib import Path
def patch(p,a,b):
 p=Path('src/'+p+'.ts')
 t=p.read_text()
 assert a in t,a
 p.write_text(t.replace(a,b))
c='riwayat/common/'
q='riwayat/qalun/'
patch(c+'root-ha','/(?:وجه|ءله|كره|شبه|سفه|فقه|فكه|نته)$/u','/^[وف]?[بلك]?(?:ل?وجه|ل?ءله|كره|تشبه|سفه)$/u')
patch(c+'merger-reading','item.kind === "consonant" || item.kind === "omitted").at(-1)','item.kind === "consonant" || item.kind === "omitted" && item.reason !== "idgham-kabir-vowel").at(-1)')
patch(c+'merger-reading','geminated: true,','geminated: merger.rule !== "idgham-bighunnah" || [MEEM, NOON].includes(target.base),')
patch(c+'great-merger','import type { Merger, Reading, Sound }','import type { Annotation } from "../../annotation.js";\nimport type { Merger, Reading, Sound }')
patch(c+'great-merger','import { nextConsonant }','import { emitRule, localEnd, nextConsonant }')
patch(c+'great-merger','Merger["rule"] | undefined','Extract<Merger["rule"], "idgham-mithlayn" | "idgham-mutajanisayn" | "idgham-mutaqaribayn"> | undefined')
patch(c+'great-merger','if (first.kind !==','if ((items[index] as Consonant).mergedInto || first.kind !==')
patch(c+'great-merger','items[index] = { ...first, mergedInto: second.origin };','items[index] = { ...first, mergedInto: second.origin };')
with Path('src/'+c+'great-merger.ts').open('a') as f:f.write('''
/** A great merger suppresses a vowel. The small-merger pass deals only
 * with an already still first consonant, so the two cannot duplicate. */
export function greatMergerRules(reading: Reading): Annotation[] {
  const annotations: Annotation[] = [];
  for (const [index, first] of reading.items.entries()) {
    if (first.kind !== "consonant" || !first.mergedInto) continue;
    const omitted = reading.items[index + 1];
    if (omitted?.kind !== "omitted" || omitted.reason !== "idgham-kabir-vowel") continue;
    const merger = reading.mergers?.find(m => m.first === first.origin);
    const next = nextConsonant(reading, index + 1);
    if (!merger || !next || next.sound.kind !== "consonant") continue;
    const annotation = emitRule(reading, merger.rule, first.origin, localEnd(first.origin, next), next.sound.base);
    annotation.derivation = "The first moving consonant loses its vowel and merges into the second.";
    annotation.citation = { text: "shatibiyyah", lines: [116, 117, 118] };
    annotations.push(annotation);
  }
  return annotations;
}
''')
patch(c+'core','import { withMergerPartners }','import { greatMergerRules } from "./great-merger.js";\nimport { withMergerPartners }')
patch(c+'core','articulationRules, saktRules, taamannaRules,','articulationRules, saktRules, taamannaRules, greatMergerRules,')
patch(q+'ordinary-possessive-ya','sound.kind === "consonant" && sound.stopTail','sound.stopTail || reading.items.some(i => "origin" in i && i.origin.word === sound.origin.word && i.origin.letter > sound.origin.letter)')
patch(q+'ordinary-possessive-ya','poemLines: [390, 391]','poemLines: [387, 388, 389]')
patch(q+'engine','  if ((params.noonYasin','''  if (![2, 4].includes(params.maddMunfasil) || params.maddMuttasil !== 4 || params.maddLazim !== 6)
    throw new RangeError("Qālūn requires munfaṣil 2 or 4, muttaṣil 4 and lāzim 6");
  if (params.surahBoundary && params.surahBoundary !== "basmalah") throw new RangeError("Qālūn separates ordinary sūrahs with the basmalah");
  if ((params.noonYasin''')
patch('riwayah','  nimma?:','''  /** Al-Ghayth at Āl ʿImrān 66 and 119. Short hā is also possible with four-count munfaṣil. */
  haAntum?: 2 | 4;
  /** Al-Wāfī on 1017, in connection before inna. */
  rabbiFussilat?: "fath" | "sukun";
  nimma?:''')
patch(q+'ha-antum','  const normalized =','''  // Ghayth, Āl ʿImrān 66 and 119. The two hāʾs can be short/short,
  // short/medium or medium/medium. A linked mīm follows munfaṣil.
  const length = params.haAntum ?? params.maddMunfasil;
  if (length !== 2 && length !== 4) throw new RangeError("Invalid length for hā antum");
  const normalized =''')
patch(q+'ha-antum','selected: params.maddMunfasil,','selected: length,')
patch(q+'reading','    if (fixed.has(word)) continue;','''    if (fixed.has(word)) continue;''')
patch(q+'reading','  const normalized = input.flatMap','''  // Ghayth, Āl ʿImrān 66, 119. A medium hā cannot precede a
  // short hā of hāʾulāʾi or a short linked mīm before ulāʾi.
  const normalized = input.flatMap''')
patch(q+'reading','  // Ghayth, Āl ʿImrān 66, 119. A medium hā cannot precede a\n  // short hā of hāʾulāʾi or a short linked mīm before ulāʾi.\n','')
patch(q+'reading','  const maddOverrides =','''  const params = opts.riwayah ?? QALUN;
  for (const [word, result] of haAntumWords) {
    const following = grouped.get(word + 1);
    if (!stoppedWords.has(word) && params.maddMunfasil === 2 && following &&
        (following[0]?.base === 0x647 || params.mimJam === "sila" && following[0]?.base === 0x623)) {
      if (result.madd.selected === 4) throw new RangeError("Medium hā antum cannot precede short hāʾulāʾi or short linked mīm");
      haAntumWords.set(word, { ...result, madd: { ...result.madd, options: [2] } });
    }
  }
  const maddOverrides =''')
