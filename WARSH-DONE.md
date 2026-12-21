# Warsh work status — incomplete, experimental

A partial Warsh al-Azraq pass and separate KFGQPC profile are present. **Do not
use the Warsh output for teaching or production.** Missing annotations do not
mean that no rule applies. Every emitted Warsh annotation is flagged. The
pass does not yet satisfy the requested completeness or correctness standard.
See `docs/riwayat/warsh.md` for the implemented subsets and their limits.

## Requirements 1–7

1. **Ḥafṣ preservation.** A JSON-string comparison against an archive of commit
   `3f8334d` covered all 6,236 Ḥafṣ verses with default, `stop`, `both`,
   `stopAt: 0`, and `startFresh: true`: 31,180 results, zero differences,
   including property order. The external golden check and every possible
   `stopAt` position were not run here. All 117 original tests pass unchanged.
2. **Architecture.** The KFGQPC profile is separate from the default Tanzil
   profile; Warsh passes and small data sets live under `src/riwayat/warsh/`.
   This architecture is incomplete: only parts of the shared and Warsh rules
   are implemented, and the tokenizer still has unresolved phonological cases.
   `RULE_META` remains the original Ḥafṣ catalog; Warsh-specific metadata is
   currently separate rather than available through a unified public catalog.
3. **Input and API.** `WARSH_AZRAQ`, `annotate`, `tokenize`'s `kfgqpc`
   profile, `loadRiwayahCorpus`, and caller-supplied `annotateVerse` corpora
   are wired. The tests run every one of 6,214 Warsh verses in `continue`,
   `stop`, `both`, `stopAt: 0`, and `startFresh` without throwing. This proves
   only execution, not completeness or correctness.
4. **Derivation and marks.** The corpus-wide test removes U+06EA, U+06EC,
   U+0653, U+06E2 and U+06DF and verifies that the partial annotation
   signatures do not change in continue and stop modes. The reproducible audit
   in `RESIDUE-WARSH.md` records uncovered offsets. It covers only 78 of 1,877
   non-initial-alif U+06EA marks, 0 of 39 non-initial-alif U+06EC marks, 2,893
   of 6,335 maddahs, 199 of 575 small-mīm marks and 0 of 281 rounded-zero
   marks. Initial-alif U+06EA/U+06EC contexts are deferred, and matching spans
   are not scholarly validation. The false-positive and all-context audits are
   incomplete.
5. **Citations.** Implemented Warsh annotations cite numbered Shāṭibiyyah
   verses copied into `docs/sources/shatibiyyah.md`. Verse 226 is flagged in
   the supplied source as having transcription differences. English and
   Arabic documents describe the implemented subsets, not every requested rule.
6. **Awjuh.** Partial options cover selected badal, līn mahmūz, sawʾāt,
   ʿāriḍ, two-hamzah and nūn wa-l-qalam cases. The sawʾāt rule checks its
   specific līn–badal restriction. General taḥrīrāt and invalid-combination
   validation are not implemented. The complete badal × līn × dhawāt-al-yāʾ
   combination table was not established from the inspected local source; the
   additional classical works named in the brief are not on disk and network
   access is unavailable.
7. **Tests and census.** `npx vitest run`: 154 tests pass, including corpus
   execution, hint-removal invariance, the reproducible partial mark audit,
   examples and near misses. The census in `reports/warsh-census.md` counts
   outputs, not the true totals of the riwāyah. Most rule families lack the
   required teacher tests, source verification, full mismatch verdicts and
   sanity checks against independently established totals.

## Other verification

- `npm run typecheck` reports only the seven pre-existing errors in
  `tools/build-site.mts`; no other errors were reported.
- `node --import tsx tools/gen-corpus-module.ts && npm run build
  --ignore-scripts` succeeded. `npm pack --dry-run --ignore-scripts --cache
  /private/tmp/ghunna-npm-cache --json` listed no KFGQPC corpus files. The
  fetcher's real network path remains untested in this offline environment.
- `node --import tsx tools/riwayat/census.ts` and
  `node --import tsx tools/riwayat/mark-audit.ts` regenerate the reports.

## Still open:

- Full KFGQPC phonological tokenizer, hamzat al-waṣl, silence and ambiguous hamzah seats.
- Complete shared nūn/tanwīn, mīm, lām, ghunnah, qalqalah and istiʿlāʾ coverage.
- Full madd families, precedence, ṣilah, fawātiḥ and exception tables.
- Most naql, ibdāl, hamzatayn treatments and their stop/start behavior.
- Dhawāt al-yāʾ, eleven-sūrah verse endings, taqlīl and imālah kubrā.
- Full al-Azraq rāʾ and lām rules, exceptions and alternative readings.
- Basmalah junctions, remaining idghām/iẓhār, stop forms and yāʾāt.
- Complete, source-verified taḥrīrāt and rejection of every invalid combination.
- Complete mark comparison, including false positives and evidence-backed verdicts.
- Independent teacher/qāriʾ review and complete rule-by-rule positive/negative tests.
- Unified rule metadata, compatibility review of the widened rule-id type, and Qālūn reuse validation.
- English and Arabic documentation for all rules and choices, not just the implemented subset.
- Network fetch verification and external Ḥafṣ golden-hash comparison.
