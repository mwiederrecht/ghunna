exec(open('.shared.py').read().split("patch(c+'root-ha'")[0])
patch('riwayah','  rabbiFussilat?:','  rabbiFussilat?:')
patch('riwayah','  nimma?:','''  /** The two added yāʾs of al-dāʿi idhā daʿāni share a reading (436). */
  daaiDaani?: "hadhf" | "ithbat";
  nimma?:''')
patch(q+'ziyada','  readonly doubled?', '  readonly paired?: boolean;\n  readonly doubled?')
patch(q+'ziyada','];\n\nexport function qalunZiyada','''  // Al-Budūr and Ghayth at al-Baqarah 186 explicitly transmit both
  // readings together. Omission is the more widely reported reading.
  { surah: 2, ayah: 185, word: 8, bases: [ALEF, LAM, DAL, ALEF, AIN], vowels: [null, null, "fatha", null, "kasra"], doubled: [2], initialWasl: true, lines: [436], paired: true },
  { surah: 2, ayah: 185, word: 10, bases: [DAL, AIN, ALEF, NOON], vowels: ["fatha", "fatha", null, "kasra"], lines: [436], paired: true },
];

export function qalunZiyada''')
patch(q+'ziyada','stop: boolean):','stop: boolean, pair: "hadhf" | "ithbat" = "hadhf"):')
patch(q+'ziyada','  const extra:', '  const omit = stop || site.paired && pair === "hadhf";\n  const extra:')
patch(q+'ziyada','silent: stop ?', 'silent: omit ?')
patch(q+'ziyada','=> stop && item.kind','=> omit && item.kind')
patch(q+'ziyada','selected: stop ? "hadhf" : "ithbat", options: [stop ? "hadhf" : "ithbat"]','selected: omit ? "hadhf" : "ithbat", options: site.paired && !stop ? ["hadhf", "ithbat"] : [stop ? "hadhf" : "ithbat"]')
patch(q+'ziyada','description: stop ?', 'description: site.paired && !stop ? "The two extra yāʾs in al-dāʿi idhā daʿāni are omitted together or retained together in connection" : stop ?')
patch(q+'reading','const result = qalunZiyada(site, grouped.get(site.word) ?? [], fresh.has(site.word), stoppedWords.has(site.word));','const result = qalunZiyada(site, grouped.get(site.word) ?? [], fresh.has(site.word), stoppedWords.has(site.word), opts.riwayah?.daaiDaani);')
patch(q+'reading','selectedYa === "sukun" && p.letter === inniYah','!stoppedWords.has(word) && selectedYa === "sukun" && p.letter === inniYah')
patch(q+'clear-consonants','  if (first.base === THAL && second.base === TEH', '''  if (first.base === DAL && second.base === THEH && is(YEH, REH, DAL))
    return { poemLines: [282], description: "Nāfiʿ reads dāl clearly in yurid thawāba" };
  if (first.base === THEH && second.base === TEH && bases.some((base, i) =>
      base === LAM && bases[i + 1] === BEH && bases[i + 2] === THEH && bases[i + 3] === TEH))
    return { poemLines: [282], description: "Nāfiʿ reads thāʾ clearly in the singular and plural forms of labithta" };
  if (first.base === THAL && second.base === TEH''')
patch(c+'clear-consonants','if (item.kind !== "consonant" || !item.sakin || item.geminated || item.opening || item.article) return;', 'if (item.kind !== "consonant" || !item.sakin || item.geminated || item.article || item.opening && item.base !== 0x062f) return;')
patch(q+'clear-consonants','  if (first.base === DAL && second.base === THEH', '''  if (first.opening && first.base === DAL && second.base === THAL && reading.verseRef?.surah === 19)
    return { poemLines: [282], description: "Nāfiʿ keeps the final dāl of ṣād distinct before dhikr" };
  if (first.base === DAL && second.base === THEH''')
patch(q+'cross-hamza','reading.verseRef.ayah === 53 && first.origin.word === 6 && first.vowel','''reading.verseRef.ayah === 53 &&
    (first.origin.word === 6 || reading.items.filter(i => i.kind === "consonant" && i.origin.word === first.origin.word)
      .map(i => i.kind === "consonant" ? String.fromCodePoint(i.base) : "").join("") === "بس") && first.vowel''')
