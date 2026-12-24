from pathlib import Path
p=Path('src/riwayat/common')
def edit(name,changes):
 f=p/(name+'.ts');s=f.read_text()
 for a,b in changes:
  assert a in s,a;s=s.replace(a,b)
 f.write_text(s)
edit('merger-reading',[('const mergers = [...nasalAnalysis','const mergers = [...(reading.mergers ?? []), ...nasalAnalysis'),('  for (const merger of mergers) {','''  // A merger at the left edge was chosen by the preceding verse. Its
  // source range is external, its receiving sound belongs to this verse.
  for (const merger of reading.preceding?.mergers ?? []) {
    if (merger.second.source !== "following") continue;
    const i = items.findIndex(x => x.kind === "consonant" && same(x.origin, merger.second));
    const target = items[i];
    if (target?.kind === "consonant") items[i] = { ...target, geminated: true,
      mergedFrom: [...(target.mergedFrom ?? []), { ...merger.first, source: "preceding" }] };
  }
  for (const merger of mergers) {''')])
edit('ha-kinayah',[('  readonly treatment?', '''  /** Ibn Kathīr also links after a still letter (Shāṭibiyyah 159). */
  readonly linkAfterSakin?: boolean;
  readonly treatment?'''),('override === "regular" && beforeMoving','override === "regular" && (beforeMoving || policy.linkAfterSakin)')])
edit('core',[('import type { Annotation }','import { spanSources, type WordSpan } from "./word-spans.js";\nimport type { Annotation }'),('  readonly alignedFollowingWords?', '''  readonly alignedSourceGroups?: readonly WordSpan[];
  readonly alignedFollowingGroups?: readonly WordSpan[];
  readonly alignedPrecedingGroups?: readonly WordSpan[];
  readonly alignedFollowingWords?'''),('  const params = opts.riwayah ?? HAFS_SHATIBIYYAH;', '''  const params = opts.riwayah ?? HAFS_SHATIBIYYAH;
  if (opts.verseRef) {
    const { ayah } = opts.verseRef;
    const current = spanSources(ayah, opts.alignedSourceWords, opts.alignedSourceGroups);
    const following = spanSources(opts.nextSurah ? 1 : ayah + 1, opts.alignedFollowingWords, opts.alignedFollowingGroups);
    const preceding = spanSources(ayah - 1, opts.alignedPrecedingWords, opts.alignedPrecedingGroups);
    opts = { ...opts, ...(current ? {alignedSourceWords: current} : {}), ...(following ? {alignedFollowingWords: following} : {}),
      ...(preceding ? {alignedPrecedingWords: preceding} : {}) };
  }'''),('const { alignedSourceWords: _aligned,','const { alignedSourceGroups: _groups, nextSurah: _nextSurah, alignedSourceWords: _aligned,')])
edit('reading-exceptions',[('  taamanna: (word, index) =>','  taamanna: isTaamanna,\n};\n\nexport function isTaamanna(word: readonly ReadingPosition[], index: number): boolean {\n  return'),('word[4]?.base === ALEF,\n};','word[4]?.base === ALEF;\n}')])
edit('../qalun/reading-exceptions',[('import type { ReadingExceptions }','import { isTaamanna, type ReadingExceptions }'),('  waslVerbVowel,','  waslVerbVowel,\n  taamanna: isTaamanna,')])
edit('../qalun/engine',[('import { stopPerformance }','import { taamannaReading } from "../common/taamanna.js";\nimport { stopPerformance }'),('    stopPerformance,','    stopPerformance, taamannaReading,')])
edit('../qalun/inclination',[('on Shāṭibiyyah 323 and','on Shāṭibiyyah 323–324 and'),('poemLines: [323]', 'poemLines: [323, 324]')])
