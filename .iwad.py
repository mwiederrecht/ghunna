from pathlib import Path
p=Path('src/riwayat/common/resolve-reading.ts')
s=p.read_text()
a=s.index('      const hamzaAfterAlif');b=s.index('      if (i === silaAtStop)',a)
s=s[:a]+'''      // Ghayth on bināʾan (2:22). Even after a long alif, a final
      // hamzah bearing fatḥ-tanwīn keeps its fatḥah before unwritten ā.
      const iwadConsonant = stopped && p.tanwin === "fath" && p.base !== TEH_MARBUTA;
'''+s[b:]
p.write_text(s)
p=Path('tools/riwayat/compare-shared.ts')
s=p.read_text().replace('    else if (a.rule === "idgham-mithlayn" && linWawMerger(a))', '''    else if (a.rule === "madd-iwad" && source && HAMZA_FAMILY.has(source.letter.base) &&
      source.letter.tanwin === "fath" && source.index === source.word.letters.length - 1 &&
      source.word.letters[source.index - 1]?.base === ALEF && a.counts === 2 &&
      (source.word.index === stopAt || mode === "stop" && source.word.index === verse.words.length - 1))
      why = "unwritten-iwad-after-hamzah"; // Ghayth, bināʾan at 2:22
    else if (a.rule === "idgham-mithlayn" && linWawMerger(a))''')
p.write_text(s)
