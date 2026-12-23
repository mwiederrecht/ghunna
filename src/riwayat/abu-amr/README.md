# Abū ʿAmr: source-backed components in progress

These modules are not connected to the annotation engine. The selected uṣūl
entries are a small subset, not the requested full table; there is no exhaustive farsh
ledger, whole-Qurʾān site census, or three-corpus reconciliation yet. These
components cannot be used to claim exhaustive coverage.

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

`FARSH_SOURCE_NOTES` preserves a transcription inconsistency in al-Wāfī on
line 825: it assigns nūn to Abū ʿAmr and Ibn Kathīr, then also says nūn for
the other readers. The poem and surrounding contrast identify the other
reading as yāʾ; the supplied Ḥafṣ text supports that resolution.

`greatIdgham` consumes sounds after earlier sound-changing treatments. Its
caller must provide the real word boundary, connection, vocalization,
morphology, and one of the named lexical analyses. `ordinary` means the caller
has ruled out the named cases; it is not a fallback for an unknown word. In
particular `deleted-root-letter` means the three specific forms in al-Wāfī on
123–124, and `jiti-shayan` means the feminine address in Maryam. The function
has not yet been checked against a whole-Qurʾān reading stream. Its basic output lists articulation and preceding lengths separately; callers
must not multiply those lists. `greatIdghamCombinations` instead enumerates
length–articulation combinations and marks the cited source disagreements.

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

`alignmentLedger` is a lossless record of one pairwise alignment from the
existing shared matcher. It aligns whole sūrahs so that verse boundaries can
differ, retains both source-only and target-only words, and labels weak
matches. A match is not proof of a reading or an explanation of a difference.
The three editions have not yet been reconciled with this ledger.

The yāʾāt zawāʾid data identify the Abū ʿAmr forms named by al-Wāfī on
423–439 by phrase and sūrah, with continuation and stop forms. They are not
yet mapped and verified at every occurrence in the supplied corpora. For *fa-bashshir ʿibād* (line 439), the poem's
al-Sūsī form and al-Wāfī's route-specific correction are recorded separately.
Al-Taysīr (vol. 1, pp. 66 and 188) explicitly retains it; al-Nashr (vol. 2,
pp. 188–189) attests both retention and omission and explains that the retained
reading was transmitted through a route outside al-Taysīr's stated route. The
route disagreement is not silently reduced to a single reading.

The possessive-yāʾ data cover the fourteen cases before the article, the
seven before a bare waṣl hamza (lines 407–412), all twelve named cases
before ḍamma hamza, the named sākin exceptions before fatḥa hamza, and selected
contexts before kasra hamza (390–406), and the thirty named cases before
other sounds (413–419). General-rule sites still need enumeration and checks.

`smallIdgham` covers the cited categories on lines 259–285 using explicit
lexical and morphological analyses. It is a selected rule component, not a
complete substitute for the shared engine's general small-idghām rules.

`alignment-residuals.json` records the provisional unmatched and weak pairs
from the supplied three editions, with zero-based per-verse skeletal word
indices. It contains references, not corpus text. Exact skeletal matches can
still hide vocalization or reading differences, so this inventory is not the
full unexplained-differences ledger. Regenerate it by running the corpus test
through `bin/heavy` with `ABU_AMR_WRITE_RESIDUALS=1`.

`reviewed-alignments.ts` records forty-seven source-explained Dūrī–Ḥafṣ pairs,
with their Sūsī anchors and adjacent-word checks. They account for every
unmatched word on both sides of the current al-Anʿām and al-Isrāʾ skeletal
ledgers. The eleven repeated-interrogation passages account for sixteen more
unmatched pairs and one weak pair; their four al-Isrāʾ pairs overlap the
forty-seven. Four Ḥafṣ-only words are the basmala counted in its first Fātiḥa
verse; the supplied Abū ʿAmr texts omit it there, although both transmitters
recite it at the start. After these explanations, 120 Dūrī-only, 120 Ḥafṣ-only,
and 86 weak pairs remain for review. The raw unmatched and weak pairs in
al-Baqara, Āl ʿImrān, al-Nisāʾ, al-Māʾidah, al-Anʿām, al-Aʿrāf and al-Isrāʾ are covered by these overlays;
that does not review their exact skeletal matches. The first
al-ʿAnkabūt passage is a verified exact skeletal match despite being a
question for Abū ʿAmr and a statement for Ḥafṣ; *maliki* in al-Fātiḥa is
another exact match despite the different alif length. Other exact skeletal
matches can likewise hide differences and are not covered by these residual counts.
`remainingResiduals` checks that each reviewed pair exists in the raw ledger
before removing it; it preserves the entire Dūrī–Sūsī residual and explicitly
records the known exact-match sound difference. `reviewed-residuals.json`
contains the reference-only remaining lists; regenerate it through
`bin/heavy` by setting `ABU_AMR_WRITE_REVIEWED_RESIDUALS=1` for
`test/abu-amr-residual-review.test.ts`.

`haKinaya` handles the four general continuation contexts and the named
exceptions on lines 160–167. It returns an unresolved result when a needed
adjacent sound is unavailable; lexical recognition and cross-verse context
still have to be supplied by the eventual reading layer.

`scriptStop` and `inclination` cover only the listed, explicitly identified
cases. The former preserves al-Wāfī's reported differences over exceptional
stops; the latter leaves following context unresolved when needed and records
al-Wāfī's route-specific rejection of the poem's al-Sūsī alternatives in
*raʾā* and *naʾā*. Neither function enumerates its sites.
For *kiltā* at a stop, the inclination function records al-Nashr's fath and
taqlīl options with fath first, alongside al-Wāfī's report that the majority
of performers use fath. It also distinguishes an attached pronoun after a
feminine-pattern alif from a following word that begins with a sākin, and an
original alif followed by tanwīn from an alif added only at a stop.
The count-sensitive verse-head phrases in al-Nashr vol. 2 pp. 79–80 are
listed by counting tradition; a qualifying ending and an actual verse head
are still required. For *tatrā* the differing stop analyses are retained,
with the fath preferred by the cited authorities first.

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
does not remove its separately transmitted iẓhār. Moving-hāʾ *huwa* and the
other unrestricted identical-letter families remain to be enumerated.

`yuadhdhib-print-audit.json` lists the five moving-bāʾ *yuʿadhdhibu man
yashāʾ* sites counted by al-Wāfī on 153, with each edition's verse and word
indices. All five show the expected Sūsī merger in the printed text; the
al-Baqarah case is small idghām and is outside that five-site count.

`tanzilReading` captures the source pattern for the damma-initial imperfects
of n-z-l, their al-Ḥijr and al-Anʿām exceptions, and the three separately
named forms on 468–470. Its caller must supply the morphological and lexical
classification; the occurrence-level census remains to be made.
