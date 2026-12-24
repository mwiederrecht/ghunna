exec(open('.shared.py').read().split("patch(c+'root-ha'")[0])
patch(q+'fixed-readings','  ...form([498]', '  ...form([493], [[2, 164, 17]], "ترى", "aa.", "tarā"),\n  ...form([498]')
patch(q+'wasl-ya','import type { Word }','import { tanwinSkeleton } from "../common/tanwin-key.js";\nimport type { Word }')
patch(q+'wasl-ya',' || original.vowel ||',' ||')
patch(q+'wasl-ya',' || word[last]?.vowel !== "fatha" ||',' ||')
patch(q+'wasl-ya','  const offsets = [0];','''  // 407–410. The opening applies to this entire group even when
  // the other edition agrees, and to the two agreed massanī forms.
  if (next?.letters[0]?.base === HAMZAT_WASL && next.letters[1]?.base === LAM &&
      /^(?:[وف])?(?:[لي]?عبادي|ارادني|ربي|ااتيني|ايتي|اهلكني|مسني)$/u.test(tanwinSkeleton(source)))
    return { index: last, lines: [407,408,409,410] };
  const offsets = [0];''')
patch(q+'possessive-ya','const STEMS: readonly Stem[] = [','''const STEMS: readonly Stem[] = [
  { bases: [YEH, DAL], next: "kasra", lines: [402] },
  { bases: [0x0623, MEEM], next: "kasra", lines: [403], doubled: [1] },
  { bases: [MEEM, AIN], next: "fatha", lines: [398,399] },''')
patch(q+'possessive-ya','[0x0623, MEEM]','[ALEF_HAMZA_ABOVE, MEEM]')
patch(q+'possessive-ya','|| original.vowel || source.letters[last - 1]','|| original.shadda || source.letters[last - 1]')
patch(q+'reading','    if (inniYah !== undefined && !stoppedWords.has(word)) {','    if (inniYah !== undefined) {')
patch(q+'reading','selected: selectedYa, options: fussilat ? ["fath", "sukun"] : ["fath"],\n        description: fussilat ?', '''selected: stoppedWords.has(word) ? "sukun" : selectedYa, options: stoppedWords.has(word) ? ["sukun"] : fussilat ? ["fath", "sukun"] : ["fath"],
        description: stoppedWords.has(word) ? "The possessive yāʾ is sākin at this stop" : fussilat ?''')
patch(q+'reading','if (site.yaIdafah && !stoppedWords.has(site.word))', 'if (site.yaIdafah)')
patch(q+'reading','selected: "fath", options: ["fath"], description: "Nāfiʿ opens this possessive', '''selected: stoppedWords.has(site.word) ? "sukun" : "fath", options: [stoppedWords.has(site.word) ? "sukun" : "fath"],
      description: stoppedWords.has(site.word) ? "The possessive yāʾ is sākin at this stop" : "Nāfiʿ opens this possessive''')
patch(q+'ordinary-possessive-ya','  if (!known) return undefined;', '''  const key = stem.map(i => i.kind === "hamzah" ? "ء" : String.fromCodePoint(i.base)).join("");
  // 391–392, 402, 404–406 name the exceptions to opening before qaṭʿ.
  // Distinguish an object suffix -nī from the final radical of a verb.
  const lines = /^(?:[وف])?(?:ءرن|تفتن|تبعن|ترحمن)$/u.test(key) ? [391] :
    /^(?:[وف])?(?:ذرون|دعُون|ذكرون|ءوزعن)$/u.test(key) ? [392] :
    key === "ءخوت" ? [402] :
    /^(?:[وف])?(?:يصدقن|ءنظرن|ءخرتن|ذريت|يدعونن)$/u.test(key) ? [404,405] :
    key === "بعهد" || key === "ءتون" ? [406] : undefined;
  if (!known && !lines) return undefined;'''.replace('دعُون','دعون'))
patch(q+'ordinary-possessive-ya','poemLines: [387, 388, 389]','poemLines: lines ?? [387, 388, 389]')
patch(q+'independent-words','    if (ref.surah === 112 && ref.ayah === 4 && word.length === 3','    if (word.length === 3 && p.vowel === "damma"')
patch(q+'independent-words','word: readonly ReadingPosition[], ref: {surah: number; ayah: number}','word: readonly ReadingPosition[]')
patch(q+'reading','qalunIndependentWord(positions, opts.verseRef)','qalunIndependentWord(positions)')
patch(q+'reading','    const previousSource = previous && HAMZA_FAMILY.has(previous.base) && previous.vowel ? undefined : opts.alignedSourceWords?.[word - 1];','''    const previousSource = opts.alignedSourceWords?.[word - 1];''')
patch(q+'reading','opts.alignedSourceWords?.[word + 1], previousSource);','opts.alignedSourceWords?.[word + 1], previousSource, previous);')
patch(q+'align-word','nextSource?: Word, previousSource?: Word):', 'nextSource?: Word, previousSource?: Word, previousTarget?: ReadingPosition):')
patch(q+'align-word','next, nextSource, previousSource);','next, nextSource, previousSource, previousTarget);')
patch(q+'align-word','if (i === 0 && !previousSource && !p.vowel', 'if (i === 0 && (!previousSource || previousTarget && HAMZA_FAMILY.has(previousTarget.base) && previousTarget.vowel) && !p.vowel')
patch(q+'reading','import { HAMZA_FAMILY, LAM }','import { LAM }')
p=Path('test/qalun-fa-akharan.test.ts');p.write_text(p.read_text().replace('base: ALEF }, ...positions.slice(1)], {surah: 5, ayah: 109})','base: ALEF }, ...positions.slice(1)])'))
p=Path('test/qalun-performance.test.ts');p.write_text(p.read_text().replace('expect(at(41,49,18,{rabbiFussilat:selected},18).some(i=>i.rule==="ya-idafah")).toBe(false);','expect(at(41,49,18,{rabbiFussilat:selected},18)).toContainEqual(expect.objectContaining({rule:"ya-idafah",wajh:{selected:"sukun",options:["sukun"]}}));'))
