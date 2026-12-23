# Abū ʿAmr: source-backed components in progress

These modules are not connected to the annotation engine. The selected uṣūl
entries are a small subset, not the requested full table; there is no exhaustive farsh
ledger, whole-Qurʾān site census, or three-corpus reconciliation yet. These
components cannot be used to claim exhaustive coverage.

`greatIdgham` consumes sounds after earlier sound-changing treatments. Its
caller must provide the real word boundary, connection, vocalization,
morphology, and one of the named lexical analyses. `ordinary` means the caller
has ruled out the named cases; it is not a fallback for an unknown word. In
particular `deleted-root-letter` means the three specific forms in al-Wāfī on
123–124, and `jiti-shayan` means the feminine address in Maryam. The function
has not yet been checked against a whole-Qurʾān reading stream. Its output
lists the kinds of articulation and preceding lengths, but does not encode the
restrictions on their combinations; callers must not assume every combination
is permissible.

On line 155 al-Wāfī describes al-Shāṭibī's exclusion of rawm and ishmām for
four labial pairs and then gives a seven-way example for nuṣību bi-raḥmatinā
that includes ishmām; these statements need reconciliation before a complete
combination model is exposed. The current function reports the stated general
exclusion. Al-Wāfī on 156–157 attributes ikhtilās after a consonantal sākin to
the later school followed by the poem, and complete idghām to the earlier
school; both are represented. Its example al-ʿilmi mā also creates a
specific point to reconcile with the line-155 exclusion of rawm in mīm–mīm:
the later-school ikhtilās is represented here as described on 156–157, not
as a resolution of that tension.

`sakinHamza` requires a lexical and morphological classification from its
caller. It treats the second sākin hamzah of a two-hamzah word separately,
as the general rule of line 225 applies to both transmitters. Neither module
uses printed outcome hints to decide rules.

`alignmentLedger` is a lossless record of one pairwise alignment from the
existing shared matcher. It aligns whole sūrahs so that verse boundaries can
differ, retains both source-only and target-only words, and labels weak
matches. A match is not proof of a reading or an explanation of a difference.
The three editions have not yet been reconciled with this ledger.

The selected yāʾāt zawāʾid are keyed by both phrase and sūrah, and include
continuation and stop forms where al-Wāfī identifies them. They are not the
complete list of sixty-two. For *fa-bashshir ʿibād* (line 439), the poem's
al-Sūsī form and al-Wāfī's route-specific correction are recorded separately
as a source disagreement, not silently reduced to a single reading.

The possessive-yāʾ data cover the fourteen cases before the article, the
seven before a bare waṣl hamza (lines 407–412), and selected contexts before
a kasra hamza (400–405). Other possessive-yāʾ cases need entries and checks.

`smallIdgham` covers the cited categories on lines 259–285 using explicit
lexical and morphological analyses. It is a selected rule component, not a
complete substitute for the shared engine's general small-idghām rules.

`alignment-residuals.json` records the provisional unmatched and weak pairs
from the supplied three editions, with zero-based per-verse skeletal word
indices. It contains references, not corpus text. Exact skeletal matches can
still hide vocalization or reading differences, so this inventory is not the
full unexplained-differences ledger. Regenerate it by running the corpus test
through `bin/heavy` with `ABU_AMR_WRITE_RESIDUALS=1`.
