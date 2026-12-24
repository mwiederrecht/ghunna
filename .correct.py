exec(open('.resolve.py').read().split("edit('test/riwayat-reading")[0])
patch(q+'align-word','const sourceExpanded: Word = { ...source, letters: [...source.letters.slice(0, i), placeholder, secondSource, ...source.letters.slice(i + 1)]','const sourceExpanded: Word = { ...source, letters: [...source.letters.slice(0, i), placeholder, ...source.letters.slice(i)]')
patch(q+'reading','!source && opts.verseRef ?','!source && opts.verseRef && opts.alignedSourceWords ?')
patch(q+'align-word','if (i === 0 && !p.vowel && p.base === ALEF && HAMZA_FAMILY.has(original.base) && original.vowel)','if (i === 0 && !previousSource && !p.vowel && p.base === ALEF && HAMZA_FAMILY.has(original.base) && original.vowel)')
patch(q+'separators','prior?.vowel === "damma";','(prior?.vowel === "damma" || prior?.vowel === "fatha");')
patch(c+'root-ha','  // Root hāʾ','''  // min-hu and ʿan-hu have a still nūn. Do not read an invented
  // moving-nūn form of these particles as a linked pronoun.
  if (sounds.length === 3 && sounds[0]?.kind === "consonant" && [0x645, 0x639].includes(sounds[0].base) &&
      sounds[1]?.kind === "consonant" && sounds[1].base === NOON && sounds[1].sourceVowel) return true;
  // Root hāʾ''')
edit('test/qalun-independent-words.test.ts','{ verseRef: { surah: 2, ayah','{ alignedSourceWords: verse.words.map(() => undefined), verseRef: { surah: 2, ayah')
edit('test/qalun-baqarah-farsh.test.ts','poemLines: [498]', 'poemLines: [word === 1 ? 498 : 499]')
edit('test/qalun-repeated-verb-farsh.test.ts','[25, 17, 1, 920]', '[25, 17, 1, 921]')
edit('test/qalun-profile.test.ts','annotate, DerivationError','annotate')
edit('test/qalun-profile.test.ts','without claiming an annotation pass exists','and uses the registered annotation pass')
edit('test/qalun-profile.test.ts','expect(() => annotate("بِسْمِ", { riwayah: QALUN })).toThrow(DerivationError);','expect(annotate("هَٰا۬نتُمْ", { riwayah: QALUN })).toContainEqual(expect.objectContaining({rule: "tashil-hamzah"}));')
edit('test/qalun-reading.test.ts','    expect(read("اَلْأٓكِلُ", "ٱلْـَٔاكِلُ").items.some((item) => item.kind === "unresolved")).toBe(true);','''    // A different stem can share the same hamzah + ā carrier (e.g. 37:66).
    expect(maddRules(read("اَلْأٓكِلُ", "ٱلْـَٔاكِلُ"), QALUN)).toContainEqual(expect.objectContaining({rule: "madd-badal", counts: 2}));
    expect(read("اَلْأٓكِلُ", "ٱلْـَٔاخِرُ").items.some(item => item.kind === "unresolved")).toBe(true);''')
edit('test/qalun-reading.test.ts','derives initial yāʾ gemination from a merger and removes it at a fresh start','keeps the partner of an incomplete nūn–yāʾ merger without lexical gemination')
edit('test/qalun-reading.test.ts','base: 0x064a, geminated: true, mergedFrom:', 'base: 0x064a, geminated: false, mergedFrom:')
edit('test/riwayat-consonants.test.ts','does not merge a final līn wāw into a following wāw','merges a final līn wāw into a following wāw (Ghayth, ʿaṣaw wa-kānū)')
edit('test/riwayat-consonants.test.ts','tokenize("عَصَوا۟ وَّكَانُوا۟")).some((a) => a.rule === "idgham-mithlayn")).toBe(false);','tokenize("عَصَوا۟ وَّكَانُوا۟")).some((a) => a.rule === "idgham-mithlayn")).toBe(true);')
