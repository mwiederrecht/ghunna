exec(open('.shared.py').read().split("patch(c+'root-ha'")[0])
patch(c+'core','  readonly alignedSourceGroups?', '''  readonly precedingRef?: {surah: number; ayah: number};
  readonly followingRef?: {surah: number; ayah: number};
  readonly joinBasmalah?: boolean;
  readonly alignedSourceGroups?''')
patch(c+'core','const boundaryChoice = opts.nextSurah === 9 ? params.beforeBaraa : params.surahBoundary;', '''const boundaryChoice = opts.nextSurah === 9 ? params.beforeBaraa ?? "waqf" : params.surahBoundary;
    const surahPerformance = acrossSurah && !boundaries.isStopAfter(verse.words.length - 1);
    // Resolve the actual end vowel, even in continue mode. Selecting
    // basmalah alone separates the two sūrahs unless a join is specified.
    if (surahPerformance && boundaryChoice && boundaryChoice !== "wasl" && !opts.joinBasmalah)
      boundaries = boundariesFor(verse, opts, "stop");''')
patch(c+'core','(!acrossSurah || boundaryChoice === "wasl")','(!acrossSurah || boundaryChoice === "wasl" || opts.joinBasmalah)')
patch(c+'core','verseRef: acrossSurah ?', 'verseRef: opts.followingRef ?? (acrossSurah ?')
patch(c+'core','ayah: opts.verseRef.ayah + 1 } }', 'ayah: opts.verseRef.ayah + 1 }) }')
patch(c+'core','...(following ? { following } : {}), saktAfterWord', '...(following ? { following } : {}), ...(surahPerformance ? {surahPerformance} : {}), saktAfterWord')
patch(c+'core','!opts.startFresh && opts.verseRef?.ayah !== 1','!opts.startFresh && (opts.precedingRef || opts.verseRef?.ayah !== 1)')
patch(c+'core','...(opts.verseRef && opts.verseRef.ayah > 1 ?', '...(opts.precedingRef ? {verseRef: opts.precedingRef} : opts.verseRef && opts.verseRef.ayah > 1 ?')
patch(c+'surah-join','|| finalBoundary.stop)', '|| finalBoundary.stop && !reading.surahPerformance)')
patch('verse','import { HAFS_SHATIBIYYAH, type','import { withBasmalah, type BasmalahPerformance, type BasmalahResult } from "./riwayat/common/basmalah.js";\nimport { HAFS_SHATIBIYYAH, QALUN, type')
patch('verse','  riwayah: string;', '  riwayah: string;\n  basmalah?: BasmalahResult;')
patch('verse','  startFresh?: boolean;', '''  startFresh?: boolean;
  basmalah?: BasmalahPerformance;
  previousSurahWasl?: boolean;
  /** Optional externally established split or joined word correspondences. */
  alignedSourceGroups?: SharedAnnotateOptions["alignedSourceGroups"];
  alignedFollowingGroups?: SharedAnnotateOptions["alignedFollowingGroups"];
  alignedPrecedingGroups?: SharedAnnotateOptions["alignedPrecedingGroups"];''')
patch('verse','  const precedingText =','''  const shared = riwayah.id === QALUN.id;
  let previousLast = 0;
  if (shared && opts.previousSurahWasl) {
    if (ayah !== 1 || opts.startFresh || surah !== 9 || riwayah.beforeBaraa !== "wasl" || !opts.corpus)
      throw new RangeError("Qālūn permits direct waṣl only into Barāʾah");
    while (opts.corpus.get(surah - 1, previousLast + 1) !== undefined) previousLast++;
    if (!previousLast) throw new RangeError("The previous sūrah is missing");
  }
  const precedingText = previousLast ? opts.corpus?.get(surah - 1, previousLast) :''')
patch('verse','precedingText && ayah > 1 ? alignedTanzilWords(opts.corpus, loadCorpus(), surah, ayah - 1)', 'precedingText && (ayah > 1 || previousLast) ? alignedTanzilWords(opts.corpus, loadCorpus(), previousLast ? surah - 1 : surah, previousLast || ayah - 1)')
patch('verse','opts.corpus && followingText ? alignedTanzilWords','opts.corpus && (followingText || shared && opts.basmalah) ? alignedTanzilWords')
patch('verse','    ...(alignedPrevious ?', '''    ...(previousLast ? {precedingRef: {surah: surah - 1, ayah: previousLast}} : {}),
    ...(shared && opts.alignedSourceGroups ? {alignedSourceGroups: opts.alignedSourceGroups} : {}),
    ...(shared && opts.alignedFollowingGroups ? {alignedFollowingGroups: opts.alignedFollowingGroups} : {}),
    ...(shared && opts.alignedPrecedingGroups ? {alignedPrecedingGroups: opts.alignedPrecedingGroups} : {}),
    ...(alignedPrevious ?''')
patch('verse','  return {\n    surah,','''  const edge = shared && opts.basmalah ? withBasmalah(opts.basmalah, text, nextSurahText, getVerseText(1, 1), engineOpts) : undefined;
  return {
    ...(edge ? {basmalah: edge.basmalah} : {}),
    surah,''')
patch('verse','annotateTokens(prepared.tokens, engineOpts)', 'annotateTokens(prepared.tokens, edge?.current ?? engineOpts)')
