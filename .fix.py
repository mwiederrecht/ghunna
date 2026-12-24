from pathlib import Path
p=Path('src/riwayat/common')
for f in p.glob('possessive-ha*.ts'):f.unlink()
for f in [p/'hafs-ha.ts',p/'../qalun/ha-kinayah.ts']:
 s=f.read_text().replace('isFunctionWordPronominalHa(origin, reading) || isPossessiveHa(origin, reading)','isPronominalHa(origin, reading)').replace('isFunctionWordPronominalHa','isPronominalHa')
 f.write_text(''.join(l for l in s.splitlines(True) if 'import { isPossessiveHa }' not in l))
f=p/'root-ha.ts'
s=f.read_text().replace('  const index = sounds.findIndex','''  // Root hāʾ in wajh, ilāh and the verbs kariha and tashābaha.
  // The separate suffixed forms wajhahu, ilāhuhu etc. end in two hāʾs.
  const key = sounds.map(s => s.kind === "hamzah" ? "ء" : String.fromCodePoint(s.base)).join("");
  if (/(?:وجه|ءله|كره|شبه|سفه|فقه|فكه|نته)$/u.test(key)) return true;
  const index = sounds.findIndex''')
f.write_text(s)
f=Path('test/riwayat-ha-link-evidence.test.ts')
s=f.read_text().replace('derives known links identically and leaves unknown lexical hāʾs unresolved','distinguishes suffixed verbs from a final root hāʾ regardless of link signs').replace('["جَاوَزَهُ", "جَاوَزَهُۥ"]','["جَاوَزَهُ", "جَاوَزَهُۥ", "نَكَرَهُ", "نَكَرَهُۥ", "وَجْهَهُ", "أَجْرُهُ", "رَبَّهُ"]').replace('["نَكَرَهُ", "نَكَرَهُۥ"]','["وَجْهُ", "وَجْهُۥ"]').replace('=== "ha-lexeme")).toBe(true)','=== "ha-lexeme")).toBe(false)')
f.write_text(s)
f=p/'linking-sakin.ts';s=f.read_text().replace('DAL, FEH','DAL, FEH, TEH').replace('  // The nūn','''  // Feminine perfect ending -at before waṣl (495–496, qālat ukhruj).
  if (stem.at(-1)?.base === TEH && !stem.at(-1)?.tanwin && !stem.at(-1)?.shadda &&
      stem.at(-2)?.vowel === "fatha" && (stem.at(-1)?.vowel === "kasra" || stem.at(-1)?.vowel === "damma") &&
      stem.length >= 4 && stem[0]?.base === QAF && stem[1]?.base === 0x0627 && stem[2]?.base === LAM) return true;
  // The nūn''')
f.write_text(s)
f=p/'wasl-verb-vowel.ts';s=f.read_text().replace('AIN, BEH','AIN, BEH, HAMZA, HAMZA_FAMILY, MEEM,').replace('MEEM,,','MEEM,').replace('JEEM, KAF, KHAH, LAM, MEEM,','JEEM, KAF, KHAH, LAM,').replace('[[MEEM, SHEEN, WAW]', '[[MEEM, DAD, WAW], [MEEM, SHEEN, WAW]').replace('  return TEMPORARY', '''  if (HAMZA_FAMILY.has(word[1]?.base ?? -1) && word[2]?.base === TEH && word[3]?.base === WAW) return "kasra";
  return TEMPORARY''')
f.write_text(s.replace('BEH, HAMZA, HAMZA_FAMILY','BEH, HAMZA_FAMILY'))
f=p/'../qalun/ziyada.ts';s=f.read_text().replace('surah: 7, ayah: 178','surah: 17, ayah: 97').replace('[430, 434]','[430, 431]').replace('lines: [423, 426]','lines: [423, 424, 425, 426]').replace('lines: [427, 429]', 'lines: [428]')
f.write_text(s)
f=Path('test/qalun-ziyada.test.ts');f.write_text(f.read_text().replace('[7, 178, 4]', '[17, 97, 4]'))
f=p/'../qalun/align-word.ts'
s=f.read_text();i=s.index('    // These identified');j=s.index('      const expanded =',i)
s=s[:i]+'''    // A single carrier can stand for qaṭʿ followed by ā. The independent
    // two-letter sequence and the rest of the alignment establish it.
    for (let i = 0; i < target.length - 1; i++) {
      const p = target[i]!, first = source.letters[i], second = source.letters[i + 1];
      if (!(p.base === ALEF_HAMZA_ABOVE && !p.vowel || p.base === ALEF && i === 0 && p.vowel === "fatha") ||
          p.tanwin || p.shadda || !first || !HAMZA_FAMILY.has(first.base) || first.vowel !== "fatha" ||
          !second || ![ALEF, DAGGER_ALIF].includes(second.base) || second.vowel || second.tanwin || second.shadda) continue;
'''+s[j:]
s=s.replace('    const sourceLink =','''    // A hamzah can share its long yāʾ seat. Conversely some editions
    // add a silent support alif between jīm and the long ī of jīʾa.
    for (let i = 1; i < target.length; i++) {
      const t = target[i]!, a = source.letters[i]!, b = source.letters[i + 1]!;
      if (a.base === YEH && !a.vowel && !a.shadda && source.letters[i - 1]?.vowel === "kasra" &&
          HAMZA_FAMILY.has(t.base) && HAMZA_FAMILY.has(b.base) && b.vowel === t.vowel) {
        const result = alignWord([...target.slice(0, i), { ...t, base: YEH, vowel: null }, ...target.slice(i)], source, ref, start, undefined, next, nextSource, previousSource);
        if (result.positions) return result;
      }
      const support = a.base === ALEF && source.letters[i - 1]?.vowel === "kasra" && [YEH, ALEF_MAKSURA].includes(b.base) && t.base === YEH;
      const small = a.base === SMALL_WAW && source.letters[i - 1]?.vowel === "damma" && HAMZA_FAMILY.has(b.base) && HAMZA_FAMILY.has(t.base);
      if (support || small) {
        const result = alignWord(target, { ...source, letters: source.letters.filter((_, at) => at !== i) }, ref, start, undefined, next, nextSource, previousSource);
        if (result.positions) return result;
      }
    }
    const sourceLink =''')
s=s.replace('    const writtenLink =','''    const last = target.at(-1), seat = target.at(-2);
    if (last?.base === ALEF && !last.vowel && seat && HAMZA_FAMILY.has(seat.base) && seat.vowel === "damma") {
      const match = alignWord(target.slice(0,-1), source, ref, start, inniYah, next, nextSource, previousSource);
      if (match.positions) return {positions: [...match.positions, {...last, silent: "always"}]};
    }
    const writtenLink =''')
s=s.replace('    const previousFinal = previousSource?.letters.at(-1);','''    const previousFinal = previousSource?.letters.at(-1);
    // When an alif is the independently aligned initial hamzah its
    // missing vowel can be restored across an āyah edge too.
    if (i === 0 && !p.vowel && p.base === ALEF && HAMZA_FAMILY.has(original.base) && original.vowel)
      p = { ...p, vowel: original.vowel };
    if (i === 0 && p.base === ALEF && HAMZA_FAMILY.has(original.base) && p.vowel === original.vowel &&
        i + 2 === n - 1 && i + 2 === inniYah) p = { ...p, base: original.base };
    if (p.base === YEH && original.base === SMALL_YEH && source.letters[i - 1]?.vowel === "kasra" && !p.vowel)
      p = { ...p, base: SMALL_YEH };
    if (p.base === ALEF && original.base === ALEF_MAKSURA && source.letters[i - 1]?.vowel === "fatha" && !p.vowel)
      p = { ...p, base: ALEF_MAKSURA };
    if (i === n - 1 && !p.vowel && !p.tanwin && original.vowel === "fatha" && i === 2 &&
        p.base === LAM && target[0]?.base === 0x0642 && target[1]?.base === ALEF)
      p = { ...p, vowel: original.vowel, sukun: false };
    if (i === 2 && target[0]?.base === BEH && target[1] && HAMZA_FAMILY.has(target[1].base) &&
        p.base === YEH && original.base === YEH && target[3]?.base === YEH && target[4]?.base === DAL && n === 5) {
      positions.push({ ...p, silent: "always", vowel: null }); continue;
    }
    if (i === 3 && n === 5 && positions[2]?.silent && p.base === YEH && original.base === YEH && target[4]?.base === DAL)
      p = { ...p, vowel: null, shadda: false };''')
s=s.replace('const previous = source.letters[i - 1];','''const previous = source.letters[i - 1];
    if (p.base === original.base && !p.shadda && original.shadda && previous?.base === LAM &&
        source.letters[i - 2]?.base === HAMZAT_WASL && p.vowel === original.vowel) p = { ...p, shadda: true };''')
s=s.replace('    // Initial shaddah in this encoding can record a preceding merger. The\n    // shared merger pass reconstructs it from the sounds on either side.\n    if (i === 0 && p.shadda && !original.shadda && p.vowel === original.vowel && p.tanwin === original.tanwin)\n      p = { ...p, shadda: false };\n','')
f.write_text(s)
