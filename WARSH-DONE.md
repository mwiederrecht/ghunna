# Warsh work status — incomplete and experimental

Run 5 fixes several source-backed classes and adds a provisional letter diagnostic. It does **not** complete the requested Warsh engine or establish that its output is correct. The unresolved cases below include omissions and potentially incorrect annotations, including some marked `certain`. Do not use the current result as a verified teaching engine.

## Changes in this run

- Suppressed natural madd on identified article waṣl alifs and naql carriers, retained the original long alif of *al-ākhirah*, and removed the false wāw-badal inference in *ulāʾika*. Al-Wāfī c142 on 226.
- Modeled the written alif of *anā* and the silent alif after plural wāw. Restored natural madd before identified plural separators, fatḥ-tanwīn seats and inclined endings, and in the identified *yuḥyī* spelling. Al-Wāfī f51 on 521.
- Corrected *a-alidu* and *a-amintum* to the two-count ibdāl / tashīl alternatives, instead of badal (al-Wāfī c119 on 183–184). The earlier stop treatment of *a-anta* and *araʾayta* remains in place.
- Excluded several explicitly identified qaṭʿ-hamzah homographs from waṣl/article treatment and removed conflicting naql on the sourced *isri* imperative. Duplicate waṣl annotations at the same identified article position are suppressed. These exclusions are not a complete lexical proof.
- Added rāʾ rulings for several inferred tanwīn, inclined-alif and transferred-kasrah cases; corrected the waṣl-kasrah case *ishraḥ*. Some tanwīn inferences remain flagged. Added divine-name lām and its implicit long vowel for the covered prefix spellings, including a stop-induced ʿāriḍ.
- Added source-named medial ibdāl in *biʾr*, *biʾsa* and *al-dhiʾb* (222, al-Wāfī c139); līn before hamzah across the written alif seat; the stop qalqalah following selected deleted additional yāʾs; several article prefixes; partial ṭāʾ/tāʾ idghām retaining iṭbāq; and selected feminine-tāʾ and *ittakhadha* forms.
- Added a limited stop-only inclination pass for sourced forms including *al-aʿlā*, *al-ashqā*, *hudā*, *ḍuḥā*, *musammā*, *qurā* and *muftarā* (314–315, 335–338). The existing *yaṣlā* lām rule exposes the coupling to inclination. This list is not exhaustive.
- Added the first letter diagnostic and a reproducible snapshot test. It classifies every **tokenized** letter provisionally but does not establish the phonological categories requested in the brief. Its issue lists, with verse and codepoint offsets, are in [reports/warsh-letter-ledger.md](reports/warsh-letter-ledger.md), linked from [RESIDUE-WARSH.md](RESIDUE-WARSH.md).
- Added a corpus-wide check of the emitted coupled badal, līn and dhawāt options for the six supplied parameter combinations, including the named *sawʾāt* and *āl-ān* exceptions. The test does not prove all other families or readings.
- Added macrotask yields to long corpus tests. The suite completes without the reported worker update timeout.

The hāʾ junction default is decided: the engine retains the source-valid *kitābiyah* sukūn / *māliyah* sakt pair (234). The latter differs from the printed shaddah. The alternative valid pair remains selectable; this is no longer an open default decision.

## Before and after counts

The diagnostic uses the same tokenizer as the engine. These are **candidate counts**, not confirmed errors, and changes in classification can change them without changing pronunciation. Both runs cover 6,214 verses in continuation and stop (677,618 token occurrences). To reproduce the current report run `node --import tsx tools/riwayat/letter-ledger.ts --write`; the baseline was run on the unmodified 13733f8 archive with the same diagnostic.

| Diagnostic | Before | After |
| --- | ---: | ---: |
| Madd candidate without a covering length | 16,328 | 7,708 |
| Initial alif not classified by this diagnostic | 624 | 634 |
| Divine-name lām candidate without weight | 118 | 0 |
| Rāʾ candidate without weight | 52 | 12 |
| Duplicate waṣl at a position | 102 | 0 |
| Silent candidate also covered by a length | 0 | 2 |

The following are **emitted annotation totals**, not independently verified rulings. Each pair is continuation before → after; the bracketed pair is stop before → after. Baseline and current totals can be regenerated with `node --import tsx tools/riwayat/census.ts` in an archive of 13733f8 and in this worktree, supplying the same ignored corpus.

| Annotation | Continue | Stop |
| --- | --- | --- |
| madd-tabii | 36,158 → 43,033 | 31,686 → 38,554 |
| madd-badal | 1,818 → 1,809 | 1,766 → 1,757 |
| madd-arid-lissukun | 0 → 0 | 4,534 → 4,535 |
| madd-iwad | 0 → 0 | 904 → 908 |
| ra-tarqiq | 4,644 → 4,675 | 4,567 → 4,599 |
| ra-tafkhim | 7,732 → 7,721 | 7,809 → 7,797 |
| lam-jalalah-tarqiq | 563 → 730 | 563 → 730 |
| lam-jalalah-tafkhim | 1,946 → 1,973 | 1,946 → 1,973 |
| hamzat-wasl | 12,812 → 12,753 | 12,812 → 12,753 |
| silent | 2,016 → 5,535 | 2,016 → 5,535 |
| idgham-riwayah | 179 → 188 | 179 → 188 |
| qalqalah-kubra | 0 → 0 | 415 → 421 |
| ibdal-hamzah | 867 → 912 | 867 → 912 |
| madd-lin-mahmuz | 298 → 302 | 298 → 302 |
| taqlil | 800 → 800 | 800 → 812 |
| dhawat-al-ya | 1,086 → 1,086 | 1,086 → 1,087 |

## Verification and original requirements

1. **Ḥafṣ preservation:** `node --import tsx tools/riwayat/compare-hafs.ts /private/tmp/ghunna-warsh-run5-base` compared an archive of 13733f8 against the final worktree. All 31,180 requested verse/mode JSON serializations match; both SHA-256 digests are `1f0b6eafadf6724c2e1c72b14ccdc1259e30cde20c5a316120e41a79ec4e7172`. The original 117 Ḥafṣ assertions were not edited.
2. **Architecture:** changes are in Warsh passes or diagnostics; Qālūn reuse has not been proven.
3. **API and modes:** the full suite exercises all 6,214 supplied verses in the five prior configurations without throwing; this is not correctness proof.
4. **Derivation and encoding:** corpus tests check the specified outcome marks can be stripped without changing the tested annotation signatures. The new diagnostic does not prove phonological classification, and the independent alignment and four-cell audits are not implemented.
5. **Citations:** the cited-source test passes for corpus continuation and stop; the numbered excerpt of 222 was added. These checks establish that cited poem verses are present, not that every ruling has been fully verified.
6. **Awjuh:** the six supplied pairwise combinations pass the new corpus check for the coupled annotation families described above; this does not establish complete option coverage for every rule.
7. **Tests and census:** `npm test -- --maxWorkers=1` exited 0: 394 tests in 64 files, no worker errors. The rule-by-rule teacher-test requirement remains incomplete. `node --import tsx tools/riwayat/census.ts --write` regenerates the census.

`npm run typecheck --cache /private/tmp/ghunna-npm-cache` still exits with the seven pre-existing `tools/build-site.mts` errors and no other errors. `node --import tsx tools/gen-corpus-module.ts && npm run build --ignore-scripts --cache /private/tmp/ghunna-npm-cache` succeeds. `npm pack --dry-run --ignore-scripts --cache /private/tmp/ghunna-npm-cache --json` listed 12 files and no KFGQPC or vendor data. `git diff --check` passes. No commit was made.

## Still open:

- Complete the phonological letter ledger, resolve every candidate by verse, enforce the requested invariants, and distinguish seats, merged letters and pronounced consonants independently of existing annotations.
- Build the independent Warsh–Tanzil word-alignment ledger and classify every long-vowel count difference.
- Complete the two-way evidence matrices and cited exception lists for naql, waṣl, ibdāl, silence, ṣilah and iqlāb; do not promote flags without that evidence. The generated continuation audit still lists 3,182 naql, 2,065 waṣl, 390 ibdāl, 1,902 silent, 324 ṣilah and 295 iqlāb flagged annotations.
- Complete and verify all article/naql-carrier, qaṭʿ/waṣl homograph, *ulāʾika* family, tanwīn, rāʾ and duplicate/contradictory-annotation classes in A, including stops and fresh starts.
- Complete and verify the missing natural madd and silent seats, divine-name cases, single-hamzah ibdāl, general naql, līn, restored inclination and lām/rāʾ stop forms in B.
- Complete the remaining B idghāms, article cases, stops after deleted yāʾ, and cross-word hamzah/naql combinations, including *nakhluqkum* and their transmitted options.
- Complete the eleven inclination-difference option/coupling audit and prove taḥrīrāt for all relevant annotation families and stop/fresh-start modes; the order-dependent five-way refinement remains unverified.
- Add all required teacher tests and near misses for every rule and independently verify all cited rule decisions. Three distinct positive Qurʾānic verses are impossible for genuinely singleton rules; retain a clear singleton exception rather than inventing verses.
- Complete the English and Arabic rule documentation, unimplemented parameter options and Qālūn reuse demonstration.
- Exercise the network fetch path when network access is available.
