exec(open('.shared.py').read().split("patch(c+'root-ha'")[0])
Path('src/'+c+'wasl-verb-vowel.ts').write_text('''import { DAD, HAMZA_FAMILY, MEEM, QAF, SHEEN, TEH, WAW } from "../../chars.js";
import type { ReadingPosition } from "./reading-input.js";

/** Al-Wāfī 495–498. A ḍammah on the third letter requires initial
 * ḍammah unless it arose before the plural wāw of the defective verb.
 * Count from waṣl itself, including after a prefixed conjunction. */
export function waslVerbVowel(word: readonly ReadingPosition[]): "damma" | "kasra" | undefined {
  if (word[2]?.vowel !== "damma") return undefined;
  const a = word[1]?.base, b = word[2]?.base;
  if (word[3]?.base === WAW &&
      (a === MEEM && (b === DAD || b === SHEEN) || (a === QAF && b === DAD) ||
       a === TEH && b === QAF || HAMZA_FAMILY.has(a ?? -1) && b === TEH)) return "kasra";
  return "damma";
}
''')
def edit(path,a,b):
 p=Path(path);s=p.read_text();assert a in s,a;p.write_text(s.replace(a,b))
edit('test/riwayat-reading.test.ts','expect(read("ٱفْعُلْ", "continue", { startFresh: true }).items).toContainEqual(expect.objectContaining({ kind: "unresolved", reason: "wasl-verb-original-vowel" }));','''// 495–496. The third letter's original ḍammah governs the start.
    for (const verb of ["ٱفْعُلْ", "ٱعْبُدُوا۟", "ٱكْتُبْ", "ٱرْزُقْ"])
      expect(read(verb, "continue", { startFresh: true }).items).toContainEqual(expect.objectContaining({ kind: "wasl", state: "realized", vowel: "damma" }));''')
edit('test/riwayat-farsh-initial-shadda.test.ts',']]) {',']] as const) {')
edit('test/qalun-fa-akharan.test.ts','import { WAW }','import { ALEF }')
edit('test/qalun-fa-akharan.test.ts','base: WAW }, ...positions.slice(1)])','base: ALEF }, ...positions.slice(1)], {surah: 5, ayah: 109})')
patch(q+'align-word','      const separator = target[i]!, second = target[i + 1]!, firstSource = source.letters[i - 1], secondSource = source.letters[i];','''      const separator = target[i]!, second = target[i + 1]!, firstSource = source.letters[i - 1];
      // 183, 185, 196. In a-aʿjamiyyun the aligned edition uses bare
      // alif for the softened second hamzah. It is a moving qaṭʿ.
      const aligned = source.letters[i];
      const secondSource = i === 1 && ref?.surah === 41 && ref.ayah === 43 && aligned?.base === ALEF &&
        source.letters[i + 1]?.base === AIN ? { ...aligned, base: ALEF_HAMZA_ABOVE, vowel: "fatha" as const } : aligned;''')
patch(q+'align-word','placeholder, ...source.letters.slice(i)]','placeholder, secondSource, ...source.letters.slice(i + 1)]')
patch(q+'align-word','      if (support || small) {','''      if (small) {
        // 816–817, li-yasūʾū. The missing ū before hamzah shares the
        // sīn's range, independently of the final plural wāw.
        const carrier = { ...target[i - 1]!, base: WAW, vowel: null, shadda: false };
        const letters = source.letters.map((letter, j) => j === i ? { ...letter, base: WAW } : letter);
        const match = alignWord([...target.slice(0, i), carrier, ...target.slice(i)], { ...source, letters }, ref, start, undefined, next, nextSource, previousSource);
        if (match.positions) return match;
      }
      if (support) {''')
patch(q+'cross-hamza','reading.verseRef.ayah === 53 && first.vowel','reading.verseRef.ayah === 53 && first.origin.word === 6 && first.vowel')
patch(q+'alan','171–175','192–193')
patch(q+'alan','171, 175, 229','192, 193, 229')
patch(q+'reading','    if (inniYah !== undefined && !stoppedWords.has(word)) {','''    const fussilat = inniYah !== undefined && opts.verseRef?.surah === 41 && opts.verseRef.ayah === 49 && word === 18;
    const selectedYa = fussilat ? opts.riwayah?.rabbiFussilat ?? "fath" : "fath";
    if (inniYah !== undefined && !stoppedWords.has(word)) {''')
patch(q+'reading','selected: "fath", options: ["fath"], description: ahdiYah','''selected: selectedYa, options: fussilat ? ["fath", "sukun"] : ["fath"],
        description: fussilat ? "Qālūn permits fatḥ and sukūn on rabbī before inna in Fuṣṣilat" : ahdiYah''')
patch(q+'reading','poemLines: ahdiYah','poemLines: fussilat ? [1017] : ahdiYah')
patch(q+'reading','list.push(p); replacements.set','list.push(selectedYa === "sukun" && p.letter === inniYah ? { ...p, vowel: null } : p); replacements.set')
patch(q+'possessive-ya','|| word[last]?.vowel !== "fatha" ||','||')
patch(c+'lin','next.sound.kind !== "consonant" || next.sound.origin.word','next.sound.origin.word')
patch(c+'lin','next.sound.geminated || next.sound.originalSakin','next.sound.kind === "consonant" && (next.sound.geminated || next.sound.originalSakin) || next.sound.kind === "hamzah" && !next.sound.sourceVowel && !next.sound.sourceTanwin')
patch(c+'phonology','readonly quality?: "imala" | "taqlil"','readonly quality?: "imala" | "taqlil" | "ishmam"')
patch(c+'phonology','readonly nextSurah?: number;', 'readonly nextSurah?: number;\n  readonly surahPerformance?: boolean;')
p=Path('tools/riwayat/qalun-reading-audit.ts')
s=p.read_text().replace('let words = 0','const missing = new Set<string>();\nlet words = 0')
i=s.index('      for (const [word, reason]');j=s.index('      // Outcome signs',i)
a=s[i:j].replace('        reasons.set', '''        const key = ref + ":" + word + ":" + reason;
        if (missing.has(key)) continue;
        missing.add(key);
        reasons.set''').replace('unresolved.push({ ref,','unresolved.push({ ref, mode, ...boundaries,')
s=s[:i]+s[j:];s=s.replace('    readings++;',a+'    readings++;').replace('Array<{ ref: string;', 'Array<{ mode: string; ref: string;')
s=s.replace('      for (const [word, reason]', '    for (const [word, reason]')
p.write_text(s)
