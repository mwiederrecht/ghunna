# Ibn Kathir: source-backed work in progress

This is a partial transcription, not a reader or a complete profile. The
selected usul and two-word hamza entries cite al-Shatibiyyah and al-Wafi by
poem line. They are not inferred from a mushaf's printed marks. General rules
require lexical and phonological classification and do not claim to enumerate
all exceptions. The cross-hamza special cases refine rather than multiply the
general alternatives. The list is not an exhaustive tahrirat table.

`takbir.ts` describes an optional session feature, not a verse label; the
route evidence for the two transmitters is distinguished there.

`alignmentLedger` inventories both sides of a whole-surah pairwise alignment
using the present shared matcher. The corpus test supplies coarse letter-only
skeletons and retains the original whitespace-delimited words as evidence. It preserves every word reference, including
unmatched words. A skeleton match is provisional, and even an exact skeleton
can hide a vowel, length, or reading change. Print inequality includes spelling
and performance marks, not only reading differences. One-to-many segmentation
and the source explanation of each observed difference remain open. No
alignment is itself proof of a reading. No text is embedded in this package.

Still needed: the remaining usul and all remaining farsh, site enumeration and sources,
the permissible combinations, an exhaustive three-edition reconciliation and
print-slip review. Part 2 needs the shared sound stream and cross-verse and
stop handling from wt-q1 and the KFGQPC reader and span-aware alignment from
wt-s1; the current matcher only provides one source index per target word.

`alignment-residuals.json` contains only edition-specific references and
unreviewed skeleton-match classifications; word indices are zero-based within
the cited verse. For each pair, `target` is the first-named edition and
`source` the second. It contains 87, 496 and 427 gap or weak-match rows for
Bazzi–Qunbul, Bazzi–Hafs and Qunbul–Hafs respectively. Regenerate it with
`IBN_KATHIR_WRITE_RESIDUALS=1` and `test/ibn-kathir-alignment.test.ts` through
`bin/heavy`. It does not include the many unreviewed exact-skeleton matches or
prove that either print accurately transmits a reading.
