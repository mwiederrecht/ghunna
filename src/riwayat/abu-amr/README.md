# Abū ʿAmr: source-backed components in progress

Part 1 is isolated from annotation. The tests distinguish positional
alignment, comparison of written forms and proof of individual readings.
The farsh citation inventory spans lines 445–1120. The shared-skeleton
Ḥafṣ contrasts and the converse check from each source entry to every
occurrence still need work.

## Whole-text checks

`greatIdghamSites` yields the two word references, two letter positions,
resolved input, lines and ordered performances of each applicable site.
In the private reader the references use Basran Dūrī numbers, with zero-based
word indices. Iterate the generator once per sūrah, as in
`test/abu-amr-census.test.ts`. The list is generated from the underlying
words so it need not be stored as another edition-dependent snapshot.

The census distinguishes 40 sites within words (2 kāf–kāf, 37 qāf–kāf
before plural mīm and 1 ṭallaqakunna) from 749 identical and 515 near
pairs between words. It includes 78 mīm–bāʾ concealments in the chapter,
11 sites with an iẓhār option and the shared *bayyata ṭāʾifatun* (602).
At a word stop the junction disappears. A merger within the word remains.

The identical pairs between words are ب 57, ت 13, ث 3, ح 2, ر 35, س 3,
ع 18, غ 1, ف 23, ق 5, ك 37, ل 220, م 140, ن 71, ه 95, و 18, ي 8.
Al-Nashr I 280–295 gives ت 14, م 139, ن 70. Its kāf total of 36 precedes
the disputed *yak kādhiban*. The comparison includes that site. The
pairwise assertions give the independent near-letter counts.

Ghayth al-Nafʿ I 663–664 includes all three possible inter-sūrah sites in
1,307. Two are before basmala after 13 and 14. The third joins 97 to 98
directly. They belong to different ways of reading. The earlier aggregate
in al-Nashr I 295 is lower by one at sakt (1,303), direct joining (1,304)
and basmala (1,305). Counting *bayyata* separately accounts numerically
for that difference. Ghayth discusses the classification of that one
junction at the end of al-Nisāʾ and in the final notes. This observation
does not reconcile the three differing identical-letter subtotals.

`test/abu-amr-editions.ts` aligns by sūrah and declared spans. It walks
77,426 Dūrī words, 77,468 Sūsī words and 77,430 Ḥafṣ words including
four separately numbered basmala words. `verifyPositions` tests the old
residual references against that walk. `compareTransmitters` compares
the body of each span after single-hamza and merger decisions. The
comparison normalizes seats and separates junction shaddah and inclination
from ordinary vowels. The test checks the second consonant independently.
`hafsDifferences` yields the Dūrī and Ḥafṣ word references for each unequal
normalized form. An absent explanation leaves both sides pending in this
check, even if a different test covers the verse.

## Integration

Part 2 will need the shared reading stream and cross-verse handling from
`wt-q1/src/riwayat/common/`, and the KFGQPC tokenizer and alignment work from
`wt-s1/src/riwayat/common/`. The current shared architecture explicitly
marks cross-verse sounds and some original waṣl vowels unresolved. Those
dependencies do not account for the still-untranscribed Abū ʿAmr source
tables or the unfinished lexical and corpus reviews in this package.
The eventual reading layer must preserve a sounded hamza when identifying
silent carrier letters, and recover underlying fatḥ tanwīn at a stop even
when the edition prints a small mīm for the connected reading; the latter
requires madd-iwaḍ rather than treating that print sign as the source sound.

`surahJoin` enumerates the permitted paired basmala choices and the sakt and
continuation options. For a join into Barāʾah from another surah, Ghayth
al-Nafʿ vol. 1 p. 34 explicitly gives stop, sakt and continuation without
basmala, including when the preceding surah is not al-Anfāl. For repetition
of Barāʾah, a full stop and a fresh start without basmala is established;
sakt and continuation remain unresolved because al-Wāfī's general rule for
repetition and its exception at the start of Barāʾah need reconciliation.

`FARSH_SOURCE_NOTES` preserves a transcription inconsistency in al-Wāfī on
line 825: it assigns nūn to Abū ʿAmr and Ibn Kathīr, then also says nūn for
the other readers. The poem and surrounding contrast identify the other
reading as yāʾ; the supplied Ḥafṣ text supports that resolution.
On *khalqu al-awwalīn* (927–928), the al-Wāfī transcription places Ibn
ʿĀmir in both reader groups. Al-Budūr on al-Shuʿarāʾ identifies the group
with fatḥa and sukūn as Ibn Kathīr, Abū ʿAmr and al-Kisāʾī; Abū ʿAmr's
reading is the same in both descriptions.
On line 1003 the poem names *ittakhadhnāhum*, while the al-Wāfī
transcription spells the verb *ittakhadhtuhum*. The cited context and the
poem identify the former; the discrepancy is retained in the entry.

`greatIdgham` consumes sounds after earlier sound-changing treatments. Its
caller must provide the real word boundary, connection, vocalization,
morphology, and one of the named lexical analyses. `ordinary` means the caller
has ruled out the named cases; it is not a fallback for an unknown word. In
particular `deleted-root-letter` means the three specific forms in al-Wāfī on
123–124, and `jiti-shayan` means the feminine address in Maryam. Its basic
output lists articulation and preceding lengths separately. Callers
must not multiply those lists. `greatIdghamCombinations` instead enumerates
length–articulation combinations and marks the cited source disagreements.
The named *bayyata ṭāʾifatun* junction is also assimilated by al-Dūrī, as
explicitly stated in al-Wāfī on 602; it is an exception to the general
transmitter assignment and requires its own source-verified word identity.
`bayyata-print-audit.json` records the matching merger in both Abū ʿAmr
editions and distinct letters in Ḥafṣ.

On line 155 al-Wāfī describes al-Shāṭibī's exclusion of rawm and ishmām for
four labial pairs and then gives a seven-way example for nuṣību bi-raḥmatinā
that includes ishmām; this apparent inconsistency must remain flagged until
the statements are reconciled. The combinations function follows
the stated exclusion while returning the disagreement explicitly. Al-Wāfī on 156–157 attributes ikhtilās after a consonantal sākin to
the later school followed by the poem, and complete idghām to the earlier
school; both are represented. Its example al-ʿilmi mā also creates a
specific point to reconcile with the line-155 exclusion of rawm in mīm–mīm:
the later-school ikhtilās is represented here as described on 156–157, not
as a resolution of that tension. The same tension arises for the open vowel in
al-ʿafwa waʾmur: line 155 excludes rawm of fatḥa, while line 156 includes the
later-school ikhtilās after a consonantal sākin.

`sakinHamza` requires a lexical and morphological classification from its
caller. It treats the second sākin hamzah of a two-hamzah word separately,
as the general rule of line 225 applies to both transmitters. Neither module
uses printed outcome hints to decide rules.
`waslInitialSakinHamza` distinguishes a fresh start from continuation, in
which the waṣl is elided and the actual preceding vowel selects al-Sūsī's
replacement. Its caller must resolve the boundary and that vowel first.
`sakinHamzaAtStop` uses the sound before stopping: al-Budūr on *Sabaʾ* in
al-Naml explicitly retains al-Sūsī's originally moving hamza when stopping
makes it sākin.
`ordinaryMaddPairs` and `changedHamzaMaddPairs` preserve the stated
munfaṣil/muttaṣil combinations and the line-208 restriction for changed
hamza; the latter orders short first for deletion and long first for tashīl.

`alignmentLedger` is a lossless record of one pairwise alignment from the
existing shared matcher. It aligns whole sūrahs so that verse boundaries can
differ, retains both source-only and target-only words, and labels weak
matches. A match is not proof of a reading or an explanation of a difference.
The independent walk above checks its pairings.

The yāʾāt zawāʾid data identify the Abū ʿAmr forms named by al-Wāfī on
423–439 by phrase and sūrah, with continuation and stop forms.
`ya-zaida-audit.json` locates the 36 selected forms in each supplied edition;
the print is evidence for its selected form, not a substitute for the source's
continuation and stop alternatives. For *fa-bashshir ʿibād* (line 439), the poem's
al-Sūsī form and al-Wāfī's route-specific correction are recorded separately.
Al-Taysīr (vol. 1, pp. 66 and 188) explicitly retains it; al-Nashr (vol. 2,
pp. 188–189) attests both retention and omission and explains that the retained
reading was transmitted through a route outside al-Taysīr's stated route. For this route,
`addedYa` applies al-Wāfī’s omission in both states and exposes the
other attributions separately.

The possessive-yāʾ data cover the fourteen cases before the article, the
seven before a bare waṣl hamza (lines 407–412), all twelve named cases
before ḍamma hamza, the named sākin exceptions before fatḥa hamza, and selected
contexts before kasra hamza (390–406), and the thirty named cases before
other sounds (413–419). The named open cases before fatḥa hamza now include
the explicit exceptions on lines 393–399; the repeated *ajri* cases before
kasra hamza have individual phrase ordinals. General-rule sites still need
enumeration and checks.
`yaIdafaReading` implements the two source general rules only when the caller
has already established membership and excluded the named exceptions.

`smallIdgham` covers the cited categories on lines 259–285 using explicit
lexical and morphological analyses. It is a selected rule component, not a
complete substitute for the shared engine's general small-idghām rules.
For *al-lāʾī yaʾisna* with the hamza replaced by yāʾ, al-Wāfī on 131
reports both iẓhār and idghām for Abū ʿAmr. Al-Budūr al-Zāhirah vol. 1
p. 322 limits the Shāṭibiyyah route to iẓhār and assigns idghām to routes in
al-Nashr. Both claims are preserved in `ALLAI_YAISNA`; the route scope of
the second alternative remains unresolved. `allaiReading` pairs the
tas-hīl lengths with rawm at a stop and the six-count substituted yāʾ with
sukūn, following al-Budūr vol. 1 p. 253.
`allai-print-audit.json` checks all four source-named occurrences in each
edition: both Abū ʿAmr prints show the substituted sākin yāʾ, while Ḥafṣ
prints hamza and yāʾ. At *yaʾisna* both Abū ʿAmr prints show separation;
that observation does not resolve the cited source disagreement. Al-Ṭalāq
uses 65:3 in the Basran editions and 65:4 in the Ḥafṣ edition.

For the twelve hamzas in al-Jinn on line 1084, the source names each clause;
`jinn-twelve-hamzas-audit.json` locates them at 72:3–14 in all three supplied
editions and checks the following word and the printed initial vowel. All
twelve have kasra in each Abū ʿAmr edition and fatḥa in Ḥafṣ.

The available al-Wāfī transcription on line 1046 omits Abū ʿAmr from the
genitive reading of *wa-qawmi Nūḥ*. The poem's ḥāʾ code, al-Taysīr on
al-Dhāriyāt, and Ghayth al-Nafl vol. 1 p. 556 all include him; the table
uses kasra for both transmitters and retains this source discrepancy here.

`source-phrase-idgham-audit.json` records 247 source-selected great-idghām
sites in 65 phrase families named by al-Budūr and al-Wāfī: 141 first lām,
27 hāʾ, 26 mīm, 16 nūn, 14 dāl, seven thāʾ, five bāʾ, five kāf, two rāʾ,
and one each of tāʾ, yāʾ, fāʾ and ḥāʾ. The source rules select the sites;
246 show a merger in
the Sūsī print. The remaining
site is source-described as mīm-before-bāʾ *ikhfāʾ*, for which this comparison is
ambiguous. The four *naḥnu lahu* sites in the relevant al-Baqarah section
agree with al-Budūr's explicit count. The two sites with an open dāl after a
sākin before tāʾ match al-Wāfī's explicit count of two. This is not a complete census.

`farsh-1047-1083-audit.json` and `farsh-1088-1120-audit.json` check 34
source-selected examples against edition-specific references and written
letter contrasts. They are samples of those source ranges, not a claim that
every entry or every word in the ranges has been reconciled.
`early-source-readings-audit.json` locates 40 further source-selected
readings in all three editions, including the eight named shaddened
*yubashshiru* forms; it does not exhaust their general word families.
`tur-dhurriyya-audit.json` separately checks both plural descendant forms in
al-Ṭūr and their singular Ḥafṣ counterparts, including the case vowels.
`farsh-ya-inventories.ts` records 42 chapter-end possessive-yāʾ phrase lists.
`farsh-ya-readings.ts` connects their phrases to source readings.
`ya-inventory-coverage.json` records three-edition word references for all 212
rows in those recorded lists, with no listed row unlocated. This does not
establish that the lists contain every relevant Qurʾānic yāʾ or that other
sounds in those words agree. In the Maryam
phrase *min warāʾī*, the possessive yāʾ belongs to
*warāʾī*, not the preceding *al-mawālī*. The Yūsuf inventory treats
al-Wāfī's two descriptions of *innahu rabbī aḥsana* as one occurrence,
consistent with the poem's four *rabbī* positions. The four locations and
the adjacent words are checked in `yusuf-rabbi-ya-audit.json`: all three
editions locate them at 12:23, 12:37, 12:53 and 12:98; the two Abū ʿAmr
editions print the yāʾ open and Ḥafṣ prints it sākin.
The al-Māʾidah and al-Anʿām inventories have likewise been anchored in all
three editions; `maida-ya-audit.json` and `anam-ya-audit.json` record their
edition-specific verse and word references and printed yāʾ marks.
`surahs-8-10-ya-audit.json` checks the nine corresponding al-Anfāl,
al-Tawbah and Yūnus inventory entries. `arina-print-audit.json` locates the
five named *arinā/arini* forms; its print observations do not decide whether
al-Dūrī's partial vowel is audible.
`surahs-2-3-ya-audit.json` and `surahs-7-17-ya-audit.json` anchor 29 further
entries. In al-Ḥijr the source phrase *ʿibādī annī anā al-ghafūr* contains
two distinct possessive yāʾs; both are in the inventory, as is the later
*innī anā al-nadhīr*.
`hud-ya-audit.json` and `ta-ha-ya-audit.json` anchor 18 and 13 more entries.
The latter preserves the next word's reference when the phrase crosses an
edition's verse boundary, including *akhī ishdud* and *dhikrī idhhabā*.
`yusuf-ya-audit.json`, `kahf-ya-audit.json`, `surahs-21-27-ya-audit.json`
and `surahs-29-37-ya-audit.json` add 52 source-selected occurrences. The
al-ʿAnkabūt *ʿibādī alladhīna* entry keeps the distinction between a sākin
yāʾ and its elision before the following sākin in continuation.

`farsh-source-coverage.json` checks that every poem line 445–1120 and every
one of the 496 overlapping al-Wāfī commentary groups has at least one cited
entry. This is a citation check only: it does not establish that all readings
within each group have been transcribed or checked against the editions.
`riyah-audit.json` anchors the twelve wind phrases selected from lines 490–492,
including both named al-Rūm forms and the singular readings in Ibrāhīm and
al-Shūrā, in each edition. The printed yāʾ vowel is compared as evidence.

`alignment-residuals.json` records the provisional unmatched and weak pairs
from the supplied three editions, with zero-based per-verse skeletal word
indices. It contains references, not corpus text. Exact skeletal matches can
still hide vocalization or reading differences, so this inventory is not the
full unexplained-differences ledger. Regenerate it by running the corpus test
through `bin/heavy` with `ABU_AMR_WRITE_RESIDUALS=1`.
`exact-print-comparison.json` compares normalized printed strings for the
provisional exact skeletal matches. Of 76,751 Dūrī–Sūsī exact matches,
6,438 differ in print; of 77,125 Dūrī–Ḥafṣ exact matches, 16,056 differ.
These counts include editorial and encoding differences and are not counts
of pronunciation variants. Conversely, identical print does not prove equal
sounds. No rule is selected from this comparison.
`print-merge-candidates.json` separately records 1,184 provisional adjacent
printed-merger candidates, grouped by the printed first letter. It finds 246
of the 247 source-selected sample sites; the remaining sample is the
mīm-before-bāʾ case whose printing is ambiguous by this criterion. These
are print observations, not a census: alignment and letter conventions can
both add and miss candidates, and the printed signs do not select the rule.

`reviewed-alignments.ts` records 160 source-explained Dūrī–Ḥafṣ pairs,
with their Sūsī anchors and adjacent-word checks. They account for every
unmatched word on both sides of the current al-Anʿām and al-Isrāʾ skeletal
ledgers. The eleven repeated-interrogation passages account for sixteen more
unmatched pairs and one weak pair; their four al-Isrāʾ pairs overlap the
160. Four Ḥafṣ-only words are the basmala counted in its first Fātiḥa
verse; the supplied Abū ʿAmr texts omit it there, although both transmitters
recite it at the start. `reviewed-spans.ts` records six additional
source-checked correspondences where the editions split words differently,
including two provisional weak pairs. `reviewed-weak-families.ts` adds 46
source-checked weak pairs in the *raʾūf*, Zakariyyāʾ, *huzuwan*, *aʾimmah*
and interrogative-hamza families, as well as eleven same-vowel cross-word
hamza sites; its five *aʾimmah* sites match al-Wāfī's count. With
those overlays, the provisional Dūrī–Ḥafṣ ledger has no source-only words
on either side. The last 38 weak pairs comprise 24 word contrasts, 11
hamza encodings and three spelling alifs. The test replays the whole-word
comparison for each. Exact skeletal matches can still conceal differences. The raw unmatched and weak pairs in
al-Baqara, Āl ʿImrān, al-Nisāʾ, al-Māʾidah, al-Anʿām, al-Aʿrāf and al-Isrāʾ are covered by these overlays;
that does not review their exact skeletal matches. The first
al-ʿAnkabūt passage is a verified exact skeletal match despite being a
question for Abū ʿAmr and a statement for Ḥafṣ; *maliki* in al-Fātiḥa is
another exact match despite the different alif length. Other exact skeletal
matches can likewise hide differences and are not covered by these residual counts.
The source and text checks also identify *dārasta*, *innahā* and *qibalan*
as exact-skeleton matches with different sounds.
`pattern-alignment-audit.json` adds 23 source-identified sound differences
from the n-z-l, al-Nisāʾ, al-Baqarah, *ukul* and *rabwah* checks. All 23 are exact
skeletal matches in both the Dūrī–Sūsī and Dūrī–Ḥafṣ alignments, even though
the corresponding Ḥafṣ readings differ. These examples are not an exhaustive
review of the exact matches.
`remainingResiduals` checks that each reviewed pair exists in the raw ledger
before removing it. It also removes sixteen source-verified Dūrī–Sūsī medial
silent-hamza pairs and five root-hamza pairs after waṣl; their individual
references are in `reviewed-duri-susi.ts`. Their remaining Dūrī–Sūsī lists
are 6 Dūrī-only, 48 Sūsī-only and 648 weak pairs. `reviewed-residuals.json`
contains the reference-only remaining lists; regenerate it through
`bin/heavy` by setting `ABU_AMR_WRITE_REVIEWED_RESIDUALS=1` for
`test/abu-amr-residual-review.test.ts`.
`weak-iman-hamza-audit.json` records 405 of the weak pairs for which the
silent root hamza in the īmān family is source-identified and its omission
is visible in the Sūsī print. Those pairs remain in the residual ledger:
this accounts for the hamza only, not every sound in the word.
`weak-named-hamza-audit.json` adds 143 nonoverlapping pairs: 40 *biʾsa*,
38 *jiʾta/jīʾnā*, 10 *shiʾta*, 43 *ūti*, five *yuʾkhadh*, six *yuʾmar*,
and one *yuʾlūn*. All show the expected omission of the hamza mark; their
other sounds likewise remain unreviewed.
`weak-additional-hamza-audit.json` identifies the silent-hamza contribution
in 50 more nonoverlapping weak pairs, using ten further lexical families.
The Sūsī print omits the hamza mark in 45 and shows a small wāw in the five
*ruʾyā* forms. These pairs also remain open for other sound differences.
`wasl-hamza-context-audit.json` identifies eleven further weak pairs whose
root hamza follows waṣl. Their connected Sūsī outcomes are six wāw, three
yāʾ and two alif, based on the preceding sound; at a fresh start both
transmitters have ten yāʾ and one wāw. The print alone does not select these
context-dependent outcomes, and the pairs remain open for other differences.
`weak-partial-coverage.json` checks the 405, 143, 50, 11 and 39
nonoverlapping classifications against all 648 Dūrī–Sūsī weak pairs. This
establishes at least one identified contribution per pair, not a complete
explanation of any remaining sounds or an excuse to remove the pairs.
`weak-hamza-print-diff.json` compares those 548 source-selected pairs without
using print signs to choose the rule. After removing the one known hamza and
sukūn mark from the Dūrī spelling, 517 pairs have otherwise identical printed
code points and 31 have another printed difference. All remain in the weak
ledger: identical printing cannot rule out an unwritten or contextual sound.

`segmentation-candidates.json` records 44 unique local one-to-many spelling
candidates in the Dūrī–Sūsī ledger, covering six of its 27 Dūrī-only and 48
of its 69 Sūsī-only references. These candidates preserve the original rows;
their sound readings and lexical identities still require source review.
`interrogative-segmentation-audit.json` checks 41 independently identified
interrogative *a-wa* prefixes among those 44; printed fatḥa is comparison
evidence and does not select the rule. It checks the split and prefix only, and does
not certify the remainder of each word. `named-segmentation.ts` identifies
the remaining three candidates, *mā laka*, *law-mā* and *mā liya*, without
turning their printing boundaries into permitted stops.
For part 2, `wt-s1/src/riwayat/common/word-alignment.ts` currently returns a
single `sourceIndex` per target word. The integration will need an aligned
span representation and corresponding input handling in the shared core;
the local candidate finder does not supply an engine interface or settle the
readings of the split words.

`haKinaya` handles the four general continuation contexts and the named
exceptions on lines 160–167. It returns an unresolved result when a needed
adjacent sound is unavailable; lexical recognition and cross-verse context
still have to be supplied by the eventual reading layer.

`scriptStop` and `inclination` cover only the listed, explicitly identified
cases. The former preserves al-Wāfī's reported differences over exceptional
stops; the latter leaves following context unresolved when needed and records
al-Wāfī's route-specific rejection of the poem's al-Sūsī alternatives in
*raʾā* and *naʾā*. Al-Nashr II 44–47 lists seven occurrences before
a moving word, nine with an attached object and six before a sākin. This
also resolves an inconsistent example in the final paragraph of the
al-Wāfī transcription on 646–649. Al-Nashr explicitly includes *raʾāhu*
in al-Naml with the attached objects, as does the rule for moving pronouns
at the start of that commentary. The fixed suffixes of *raʾat*, *raʾaw*
and *raʾayta* belong outside that class.
`openingInclination` adds the named opening-letter vowels on lines 738–741,
and flags the poem/commentary disagreement about al-Sūsī's Maryam yāʾ.
For *kiltā* at a stop, the inclination function records al-Nashr's fath and
taqlīl options with fath first, alongside al-Wāfī's report that the majority
of performers use fath. It also distinguishes an attached pronoun after a
feminine-pattern alif from a following word that begins with a sākin, and an
original alif followed by tanwīn from an alif added only at a stop.
The count-sensitive verse-head phrases in al-Nashr vol. 2 pp. 79–80 are
listed by counting tradition; a qualifying ending and an actual verse head
are still required. For *tatrā* the differing stop analyses are retained,
with the fath preferred by the cited authorities first.
`basranHeadReading` uses the named endings in al-Budūr by Basran verse
number. It covers 271 eligible heads in eleven sūrahs for each transmitter.
The test supplies both a stop and a continuation. The six original alifs
with tanwīn return at a stop. Attached hāʾ protects the preceding alif.
At 53:11 the hamza of *raʾā* takes major imālah. Stop replacements of
accusative tanwīn are outside the inventory (306–308).
For *suwā* in Ṭā Hā and *sudā* in al-Qiyāmah, both transmitters have
taqlīl at a stop as qualifying verse heads. The major imālah assigned to
Shuʿbah, Ḥamzah and al-Kisāʾī in al-Wāfī on 309 is a separate reading;
al-Budūr's lists for both sūrahs explicitly include the two words in Abū
ʿAmr's verse-head taqlīl. A former `stop-fath` table value was incorrect.

`stopPerformance` models the cited sukūn, rawm and ishmām choices after the
caller has resolved the underlying vowel and morphology. It preserves the two
schools for certain pronoun-hāʾ contexts instead of treating an option as
unconditional. `stopMaddBeforeFinal` pairs the three stop lengths with sukūn
or ishmām and the already-resolved connected length with rawm; it requires
the caller to supply any stronger existing madd cause.

`mimJam` handles the cited plural-mīm contexts for both transmitters, including
kasra before a following sākin when the preceding hāʾ follows kasra or sākin
yāʾ. Unknown neighboring context is returned as unresolved.

`joinedSukuns` covers the general kasra and the *qul*/*aw* ḍamma exceptions
before a ḍamma-start waṣl (lines 495–497). A caller must establish the actual
junction, the start vowel, and the grammatical ownership of the first sound.

The within-word identical-letter inventory in `great-idgham-sites.ts` is the
complete two-site subsection of al-Wāfī on line 117: kāf occurs twice. The
focused test compares those two locations with the Dūrī and Sūsī printings;
printed outcomes are evidence in that test and are not inputs to the rule.

The within-word qāf–kāf audit is in `qaf-kaf-audit.json`. It records 37
obligatory plural-mīm cases, matching the count in al-Nashr, vol. 1 p. 285,
and one separate two-way *ṭallaqkunna* case (al-Wāfī 135). All 56 examined
qāf–kāf–mīm candidates agree with the Sūsī print evidence: 37 obligatory,
16 excluded by a preceding sākin, one small-idghām case, and two noun cases
excluded by the exhaustive lexical list in al-Nashr. The two noun entries
retain that source-specific reason; no printed outcome sign selects a rule.
All 56 have Ḥafṣ alignment candidates: 55 skeletal matches and one
source-backed person change on line 825, checked against its neighboring words.
The skeletal matches remain candidates, not proof of identical pronunciation.

For *al-muhtad*, the al-Wāfī transcription names al-Aʿrāf and al-Kahf,
while the poem names al-Isrāʾ and al-Kahf. Abū Shāmah (vol. 1 pp. 309–310)
and al-Nashr (vol. 2 p. 183) support the poem and distinguish the al-Aʿrāf
form as having a written yāʾ. The discrepancy remains recorded with the data.

`ISOLATED_NEAR_SITES` records twelve source-counted near-letter occurrences,
including the al-Maʿārij cross-verse junction and the optional *raʾs shayban*.
Their first-letter totals are ḥāʾ 1, jīm 2, shīn 1, ḍād 1, sīn 2, thāʾ 2,
and dhāl 3. All twelve reference anchors and the printed Sūsī merger signs
were checked; the printing shows the merger at the optional site and does not
rule out its separately transmitted iẓhār reading. This is not the census for
the unrestricted near-letter families.

`NAMED_IDENTICAL_SITES` records thirteen named junctions on 122–130: three
two-way deleted-root cases, one obligatory iẓhār, and nine with merger. The
first-letter counts are kāf 2, ghayn 1, lām 5, mīm 2 and wāw 3. All thirteen
edition anchors were checked; the Sūsī printing shows iẓhār in *yaḥzunka*
and merger in the other twelve. Printing one of the three optional mergers
does not remove its separately transmitted iẓhār. A separate scan of the
independent moving-hāʾ *huwa* spelling and its interrogative spelling found
13 junctions, all showing the merger in the Sūsī print; their references are
in `huwa-moving-print-audit.json`. The scan is not a proof that every possible
orthographic form of this family is recognized. The unrestricted
families are checked in the whole-text census.

`yuadhdhib-print-audit.json` lists the five moving-bāʾ *yuʿadhdhibu man
yashāʾ* sites counted by al-Wāfī on 153, with each edition's verse and word
indices. All five show the expected Sūsī merger in the printed text; the
al-Baqarah case is small idghām and is outside that five-site count.

`optional-ta-print-audit.json` records all six source-named two-way tāʾ
junctions on 146–148 with three-edition word references. The Sūsī text prints
merger at each; the separately transmitted iẓhār remains available.
`cross-qaf-kaf-candidates.json` is a provisional scan of cross-word qāf–kāf,
with 11 source-selected mergers, all 11 printed as mergers in Sūsī, and 12
non-mergers. Two of those are source-identified: *fawqa kulli* has a
preceding sākin, and the written qāf in the opening letters is pronounced as
the letter name ending in fāʾ. The scan records its raw candidates and is not
a proof that every spelling and underlying sound in that family was found.
The reverse scan in `cross-kaf-qaf-candidates.json` finds 32 source-selected
mergers, all printed as mergers, and eight non-mergers. Seven are excluded
because of a preceding sākin. Six print as non-mergers; the al-Aʿrāf 7:143
*ilayka qāla* junction prints a merger despite the source rule. The scan
records the final tanwīn-or-shaddah exclusion as an ambiguous print
comparison. It has the same completeness limitation as the
qāf-before-kāf scan.

`tanzilReading` captures the source pattern for the damma-initial imperfects
of n-z-l, their al-Ḥijr and al-Anʿām exceptions, and the three separately
named forms on 468–470. Its caller must supply the morphological and lexical
classification; the occurrence-level census remains to be made.
`tanzil-print-audit.json` verifies the eight source-named exception and example
locations in all three editions; it is not a census of ordinary imperfects.
`yaBushraya` preserves the three source-given alif qualities in Yūsuf, with
fatḥ first, and the possessive yāʾ's continuation and stop forms. A later
reader must give this named exception precedence over the generic final-alif
after-rāʾ inclination rule. `laTamanna` preserves the two cited nūn
performances and the transmitter-specific silent-hamza treatment.
`yusuf-farsh-audit.json` checks the edition anchors for *lā taʾmannā*,
*yā bushrāya*, *nartaʿ* and both *ḥāshā* forms; it does not prove the
remaining Yūsuf farsh.
`nisa-patterns-audit.json` checks the four source-named patterns on 587, 589,
595 and 597 in all three editions. `baqara-patterns-audit.json` checks the
named forms on 503–518 and records generic lexical matches for *buyūt* and
*turjaʿu al-umūr*; the generic matchers still need exhaustiveness review.
`recurring-farsh-audit.json` locates two *rabwah* examples, four
feminine-suffix *ukul* matches, 68 *anā* matches, 30 plural-suffix *rusul*
matches, two *subulanā* matches and three *suḥt* matches in each edition.
The generic recognizers still need independent exhaustiveness review; the
stop/continuation rule for *anā* is a sound rule from line 521.
`farsh-606-720-audit.json` checks 41 source-named al-Nisāʾ, al-Māʾidah,
al-Anʿām, al-Aʿrāf, al-Anfāl, al-Kahf and Yūsuf anchors in all three editions. Sūsī's printed final vowel
is absent at *wa-lā nukadhdhibu*, where the print marks a merger; it is
recorded separately from the underlying reading. The other named readings
and the remaining source lines still need occurrence-level review.
