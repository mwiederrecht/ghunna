# Ibn Kathir: source-backed work in progress

This is a partial transcription, not a reader or a complete profile. The
selected usul, farsh, yāʾ, and two-word hamza entries cite al-Shatibiyyah and al-Wafi by
poem line. They are not inferred from a mushaf's printed marks. General rules
require lexical and phonological classification and do not claim to enumerate
all exceptions. The cross-hamza special cases refine rather than multiply the
general alternatives. The list is not an exhaustive tahrirat table.

`takbir.ts` describes an optional session feature, not a verse label; the
route evidence for the two transmitters is distinguished there.
`source-questions.ts` preserves the unresolved route question for an
intrinsic sakin mim before ba: Ghayth reports ikhfa and izhar, while al-Budur
describes ikhfa. This is separate from plural mim which Ibn Kathir links
before a moving consonant.

`alignmentLedger` inventories both sides of a whole-surah pairwise alignment
using the present shared matcher. The corpus test supplies coarse letter-only
skeletons and retains the original whitespace-delimited words as evidence.
It preserves every word reference, including unmatched words. A skeleton match is provisional, and even an exact skeleton
can hide a vowel, length, or reading change. Print inequality includes spelling
and performance marks, not only reading differences. Reviewed one-to-many
spans account for the structural residuals, but their sound-level encoding
and the source explanation of every observed difference remain open. No
alignment is itself proof of a reading. No text is embedded in this package.

Still needed: proof that the usul and farsh tables cover every source clause,
site enumeration, the permissible combinations, an exhaustive three-edition reconciliation and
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
prove that either print accurately transmits a reading. The conservation test
retains 77,432 Bazzi, 77,433 Qunbul and 77,430 Hafs word references. It also
finds 12,144 Bazzi–Hafs and 12,185 Qunbul–Hafs exact-skeleton pairs with
unequal print strings. Those are observations, not 12,144 or 12,185 proven
reading differences; their sound-level source reconciliation remains open.
After removing only a documented set of printed outcome and stop signs,
3,217 and 3,259 of those respective pairs become textually equal; that
observation does not establish equal sounds. The other 8,927 and 8,926 pairs
still differ textually even under that limited comparison.
`unreviewed-exact-hafs.json` lists every exact-skeleton print inequality in
both comparisons, grouped by surah. Each row contains target ayah and
zero-based word, Hafs ayah and word, and a flag for equality after removal
of the selected signs. It deliberately includes already reviewed words:
the flag is a textual observation, not a classification of a reading.
Regenerate it with `IBN_KATHIR_WRITE_EXACT_REFS=1` and
`test/ibn-kathir-alignment.test.ts` through `bin/heavy`.
`reviewed-exact-sites.ts` identifies eleven additional lexical pairs concealed
by exact-skeleton matches. `buyut-sites.json` records all 37 pairs per
transmitter for the line 503 rule: `test/ibn-kathir-buyut-corpus.test.ts`
selects the written base letters, checks the independently sourced reading
against both prints and conserves the corresponding Hafs sites. The compact
exact-difference inventory remains conservative and still includes these
reviewed pairs. `mim-hamza-sites.json` records a further 97 pairs per
transmitter for five unambiguous pronominal function words before a written
qat hamza within a verse. The lexical letters select the sites; the connected
sila and two-count munfasil are supplied by lines 111 and 168–170. This is a
restricted subset, not a complete plural-mim inventory. `sirat-sites.json`
records all 45 Qunbul–Hafs pairs for the transmitter split in lines 108–109;
the same corpus check witnesses the corresponding Bazzi words. The written
base letters select the lexical sites, and the poem selects the reading.
`ha-hamza-sites.json` records 52 pairs per transmitter for six selected
prepositions with pronominal ha after a sakin, followed within the verse by
written qat hamza. Lines 158–159 and 168–170 supply the connected sila and
two-count length. This is a restricted subset of ha sites.
`ha-moving-sites.json` adds 114 pairs per transmitter for the same selected
pronouns followed within the verse by an initial waw or fa, which is a moving
consonant. The six preposition stems and the following consonant select these
sites; the connected sila follows from lines 158–159.
`ha-extra-sites.json` checks the same prepositions before other written initial
consonants, with the shared *fihi muhanan* reading checked separately.
`ha-neighbor-sites.json` and `ha-overlap-sites.json` resolve its two differing
neighbors and its merger or doubled-ta overlaps, including the six-count
al-Bazzi link and doubled ta in Abasa.
`mim-moving-sites.json` adds 183 pairs per transmitter for the five selected
pronouns followed within the verse by an initial waw or fa.
`mim-extra-sites.json` checks further unambiguous function-word pronouns before
initial consonants or qat hamza. For each transmitter it records 669 pairs
fully accounted for, 193 with further printed differences, four uncertain
following-word correspondences and no selected words without an exact pair.
`mim-neighbor-sites.json` checks those four correspondences and two from the
noun-stem class against their cited farsh readings; one involves the Ghafir
one-to-two-word span. `mim-meeting-sites.json` jointly accounts for 197 of
the remaining pairs when the next word begins with mim. `mim-ba-sites.json`
accounts for 68 further pairs before ba, including the last *buyut* overlap.
`mim-following-sites.json` separately checks 183 following-word print
differences per transmitter in those mim meetings. The remaining 14 are
checked in `mim-following-overlap-sites.json`: two were already accounted for,
and the other twelve combine the merger with a cited second reading.
`mim-overlap-sites.json` checks the last 11 against their preceding mergers or
named vowel readings. The intermediate inventories retain their conservative
`otherDifferences` lists; the final residual subtracts only the checked pairs.
`mim-noun-sites.json` checks possessive suffixes on a fixed set of noun stems:
524 fully accounted pairs per transmitter and 82 with other print differences;
its two differing following words are checked in `mim-neighbor-sites.json`.
`mim-more-sites.json` checks further fixed particle, adverb and noun-stem
spellings: 617 pairs per transmitter have no other print difference, while
156 retain additional differences for review.
`mim-verb-sites.json` checks plural suffixes on fixed verb-stem spellings:
128 exact pairs per transmitter are directly accounted for. The other 46 are
checked in `mim-verb-meeting-sites.json`, which also accounts for 28 following
words; *wa-nadharuhum* is checked against its sourced non-exact alignment.
Some coordinates also match the noun-stem lists and their junction checks;
the aggregate ledger verifies these overlaps and counts each word once.
The selector excludes the adjective *bukm* after *summ* by lexical context.
The *buyut*, mim-before-hamza, and ha-before-waw-or-fa inventories record
respectively 10, 2, and 1 pairs per transmitter with additional differences.
Joint source checks in `buyut-mim-sites.json`, `pronoun-merge-sites.json` and
`mim-ba-sites.json` account for those overlaps.
`munfasil-sites.json` records 462 pairs per transmitter for five lexical
long-vowel particles followed within the verse by written qat hamza. The
source gives Ibn Kathir two counts; 450 pairs per transmitter have no other
printed difference after the specific Hafs maddah is removed. Twelve pairs
per transmitter retain further differences and remain in the residual.
`munfasil-extra-sites.json` adds 430 fully accounted pairs per transmitter
for further lexical long-vowel words; its other differences remain flagged.
The selector excludes the adverb *idhan* before *abadan* by lexical context.
`remaining-exact-hafs.json` records the conservative exact-skeleton residual
after only those fully checked pairs are subtracted; regenerate it with
`IBN_KATHIR_WRITE_EXACT_REMAINDER=1` and
`test/ibn-kathir-exact-sites.test.ts` through `bin/heavy`.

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

`reviewed-hafs-alignments.ts` links source readings to the individual gap
and weak-skeleton references in all three prints, using each edition's verse
numbering. Its reference-only residuals contain ten Qunbul–Hafs and thirteen
Bazzi–Hafs rows. `span-alignment.ts` groups these as four shared multiword
spans plus al-Bazzi's first oath in al-Qiyama. It checks that every referenced
word appears exactly once, and retains the original rows as evidence. The
same structural check groups the three Bazzi–Qunbul oath rows. A structural
span does not decide the Qunbul oath's printed-alif encoding or prove the
sound of an exact-skeleton match. `unreviewed-qunbul-hafs.json` and
`unreviewed-bazzi-hafs.json` preserve the pre-span remainders and can be
regenerated with `IBN_KATHIR_WRITE_HAFS_RESIDUALS=1` and
`test/ibn-kathir-reviewed-alignments.test.ts` through `bin/heavy`.

`bazzi-qunbul-print-differences.json` lists all 216 matched pairs with
unequal print strings. The reviewed overlays identify the 20 weak-skeleton
pairs and 189 of the 196 exact-skeleton pairs, including one documented
Qunbul print slip and two stop-sign-only differences. The remaining seven
pairs are the six mode-sensitive stop-yāʾ questions and the al-Inshiqaq
final-yeh encoding question. A print match can still conceal a reading
change; this inventory does not close the source-to-text proof.

`allai.ts` couples al-Bazzi's vowel length and stop performance for *al-lai*
and records the disagreement on its merger before *yaisna*: al-Wafi on 131
accepts both merger and clear pronunciation, while al-Budur, Surat al-Talaq,
restricts the Hirz route to clear pronunciation. The route conflict remains
unresolved. `print-slips.ts` records the sourced zay-vowel discrepancy in the
supplied Qunbul text at its al-Nisa 4:135 and the extra dad in both Ibn
Kathir JSON texts at al-Takwir 81:24; they are evidence only and do not
select a reading.
For Qunbul's stop on *al-lai*, al-Wafi likens the hamza to *al-sama*;
al-Budur's rule for a stopped muttasil whose connected length is four gives
four or six with sukun, and four with rawm. The hamza here is kasra, so
ishmam does not apply.

For *alladhaynni* and *hataynni*, al-Wafi on 177–178 gives six and four
counts, with six preferred. Ghayth al-Naf 1:517 and al-Budur on Fussilat also
give two for the former; al-Budur on al-Qasas gives two for the latter and
calls it the majority view. `LIN_LENGTH_DISAGREEMENT` preserves this conflict;
the selected table follows al-Wafi pending resolution.
`print-slips.ts` separately lists six Qunbul small-yāʾ print observations on
*hādin*, *wālin*, *wāqin*, and *bāqin*. The source gives yāʾ at a stop and
tanwīn in connection; whether the printed small yāʾ encodes only a stop form
is a mode-aware reader question, so these are not classified as print slips.
`unreviewed-print-differences.json` is the seven-reference remainder after
those reviewed cases. Regenerate it with `IBN_KATHIR_WRITE_PRINT_REVIEW=1`
and `test/ibn-kathir-reviewed-alignments.test.ts` through `bin/heavy`.
The filter is an audit over the two supplied prints, not a rule selector.
