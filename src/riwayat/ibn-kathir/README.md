# Ibn Kathir: source-backed work in progress

This is a partial transcription, not a reader or a complete profile. The
selected usul, farsh, yāʾ, and two-word hamza entries cite al-Shatibiyyah and al-Wafi by
poem line. They are not inferred from a mushaf's printed marks. General rules
require lexical and phonological classification and do not claim to enumerate
all exceptions. The cross-hamza special cases refine rather than multiply the
general alternatives. The list is not an exhaustive tahrirat table.

`takbir.ts` describes an optional session feature, not a verse label; the
route evidence for the two transmitters is distinguished there.

`alignmentLedger` inventories both sides of a whole-surah pairwise alignment
using the present shared matcher. The corpus test supplies coarse letter-only
skeletons and retains the original whitespace-delimited words as evidence.
It preserves every word reference, including unmatched words. A skeleton match is provisional, and even an exact skeleton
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

`ya-idafa.ts` gives the cited general contexts and named exceptions as
continuation readings; `ya-zawaid.ts` separates continuation from stop. They
do not yet provide automatic lexical identification or occurrence-level proof
for every general-rule site. Al-Wafi reports that the poem's apparent Qunbul
alternative for *yarta* is outside its route. For *raahu* in al-Alaq, it
accepts both Qunbul lengths even though Ibn Mujahid declined to teach the
short form he reported.

`reviewed-alignments.ts` supplies an overlay on the raw Bazzi–Qunbul residuals.
It links the identified lexical and two-hamza cases to source entries and
checks that each original gap or weak pair is present before subtracting it.
The remaining one-to-two word split is the first oath in al-Qiyama. This
overlay does not review the exact-skeleton population, decide which alternative
a print encodes, or settle the pairings with Hafs.

`bazzi-qunbul-print-differences.json` lists references for all 216 matched
pairs with unequal print strings. Twenty are weak-skeleton pairs represented
in the reviewed overlay. Of the 196 identical-skeleton print differences,
45 sirat pairs, all 31 source-named doubled-ta pairs, the 13 preceding
long-vowel differences, the two al-Araf nun/lanata words, 43 following words
of source-identified hamza junctions, and 11 khutuwat, ha antum, yabsut and
bastatan pairs have been checked against the source rules. One Qunbul print
slip is recorded. The other 50 still need sound-level review. Print inequality can be a sign or spelling difference,
and print equality can still conceal a difference in the reading. The list
therefore does not close the source-to-text proof.

`allai.ts` couples al-Bazzi's vowel length and stop performance for *al-lai*
and records the disagreement on its merger before *yaisna*: al-Wafi on 131
accepts both merger and clear pronunciation, while al-Budur, Surat al-Talaq,
restricts the Hirz route to clear pronunciation. The route conflict remains
unresolved. `print-slips.ts` records the sourced zay-vowel discrepancy in the
supplied Qunbul text at its al-Nisa 4:135; it is evidence only and does not
select a reading.
The same file separately lists six Qunbul small-yāʾ print observations on
*hādin*, *wālin*, *wāqin*, and *bāqin*. The source gives yāʾ at a stop and
tanwīn in connection; whether the printed small yāʾ encodes only a stop form
is a mode-aware reader question, so these are not classified as print slips.
`unreviewed-print-differences.json` is the 50-reference remainder after
those reviewed cases. Regenerate it with `IBN_KATHIR_WRITE_PRINT_REVIEW=1`
and `test/ibn-kathir-reviewed-alignments.test.ts` through `bin/heavy`.
The filter is an audit over the two supplied prints, not a rule selector.
