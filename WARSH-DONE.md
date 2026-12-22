# Warsh work status — incomplete

This run fixes and tests substantial Warsh classes, but it does not prove a complete or perfectly correct teaching engine. The independent word and letter checks below still have unverified classifications; some emitted annotations remain flagged. Do not treat the current package as a verified teaching release.

## Run 7 (latest)

Which rules may be shown to a reader, with the evidence and the exceptions for each, is in [docs/warsh-safe-rules.md](docs/warsh-safe-rules.md).

- Duplicate `ibdal-hamzah` annotations: 351 per mode → 0.
- A sākin first radical after a dropped connecting hamzah is changed in connection in 16 verses (214–215), with the missing long vowel in 12 of them.
- Ikhfāʾ at 2:30, 5:103, 22:63 and 26:187, after a changed second hamzah.
- Three letters that carry a vowel were called sākin (9:75, 33:53, 41:43); those labels are gone.
- Flagged annotations: 330 → 39 in connection, about 2,200 → 841 with a stop at every verse end.
- In `both` mode one annotation can carry both readings in `contexts`. Compared with the separate modes, `both` still omits a length in 47:25, 53:3, 79:30, 79:42, 79:43 and 91:11, and a heavy rāʾ in 20:22.

Checked by the separate judge: Ḥafṣ output identical (31,180 records); results independent of verse order and of the new one-verse cache (6,214 verses); 96.54% agreement with quranic-phonemizer 3.0.5, with every group of differences settled from the texts.

The sections from here to "Still open" describe run 6.

## Changes and counts

The following counts compare the committed run-5 baseline with this worktree, using the ignored KFGQPC corpus. Census numbers are **emitted annotations**, not independently established pronunciations. Run `node --import tsx tools/riwayat/census.ts --write` to reproduce them.

| Family | Continue before → after | Stop before → after |
| --- | ---: | ---: |
| Natural madd | 43,033 → 42,544 | 38,554 → 38,142 |
| Badal | 1,809 → 1,907 | 1,757 → 1,862 |
| ʿāriḍ | 0 → 71 | 4,535 → 4,538 |
| ʿiwaḍ | 0 → 14 | 908 → 909 |
| Connecting hamzah | 12,753 → 13,487 | 12,753 → 13,487 |
| Naql | 3,302 → 3,507 | 3,302 → 3,507 |
| Ibdāl hamzah | 912 → 1,345 | 912 → 1,345 |
| Silent | 5,535 → 6,218 | 5,535 → 6,218 |
| Hāʾ ṣilah | 2,163 → 2,140 | 2,135 → 2,112 |
| Iqlāb | 575 → 575 | 563 → 563 |
| Light rāʾ | 4,675 → 4,678 | 4,599 → 4,605 |
| Heavy rāʾ | 7,721 → 7,724 | 7,797 → 7,797 |
| Riwāyah consonant merger | 188 → 189 | 188 → 189 |
| Two hamzahs in separate words | 123 → 124 | 123 → 124 |

The boundary audit checks all 494 reported false-long-vowel sites: 494 → 0 remaining conflicts on those sites. Long vowels before the next word's waṣl are suppressed in connection and restored at stops; separator alifs, standalone inclined forms, *al-diyār*'s consonantal yāʾ, and the 23 feminine-demonstrative hāʾ annotations have distinct fixes. Source-aligned contexts distinguish the imperative and first-person waṣl/qaṭʿ homographs and recover general naql, initial badal, and sākin-hamzah ibdāl. Rāʾ, lām, idghām, ʿiwaḍ and stop handling have additional fixes and near misses. The [residue](RESIDUE-WARSH.md) records retained or specially treated findings and cites the sources.

The findings audit finds the requested annotation family in 169/169 reported naql words, 145/145 badal words, 15/15 article-lām words, and 8/8 reported heavy-lām words. It finds a length family in 202/214 reported long-vowel words and ibdāl in 106/121 reported words; the remaining word-level comparisons are explained by stop/fresh-start or other source decisions in the residue. This word-level check does not establish that the span, counts, or unrelated rules are correct.

The independent cross-word hamzah comparison found 120 aligned predicted pairs and 205 aligned non-pairs, with no mixed cases and four skipped alignments. It exposed the missing junction at 33:53; the rule now emits the selected ibdāl/tashīl and the six-count ibdāl before the doubled lām. The separately aligned source-vowel comparison agreed in 119 cases, with 33:6 unanchored. For same-word pairs, the source comparison gives 17 yes/yes and 691 no/no, no mixed source-agreement cases, and three unaligned candidates; nine rule/evidence differences have source descriptions. Sixteen source-aligned annotations were upgraded after that proof. At 41:43 *aʿjamiyyun*, the interaction between al-Wāfī c119 and c120 remains flagged; the supplied muṣḥaf writes a maddah. Both options remain explicit pending resolution.

An additional independent seat invariant exposed six duplicate badal annotations on naql hamzah seats in 3:167, 3:193 and 49:17 (continue and stop); the distinct sounded yāʾ retains its badal. The count is six → zero using `node --import tsx tools/riwayat/seat-regression.ts /private/tmp/ghunna-run6-pre-prefixed-badal`, where the argument is the saved pre-fix run-6 source snapshot. Exact signature comparisons over all verses in five modes showed only those three removed spans per mode. The special hāʾ ṣilah in 7:110, 26:35 and 24:50 now carries its specific poem and commentary citations; its positions did not change.

The selected hāʾ junctions are *kitābiyah* sukūn and *māliyah* sakt (234); the latter differs from the printed shaddah. The other source-valid pair remains selectable. Six permitted badal × dhawāt al-yāʾ × līn combinations are checked corpus-wide; the supplied order-dependent refinement remains unverified.

## Verification of the original requirements

1. **Ḥafṣ identity.** `node --import tsx tools/riwayat/compare-hafs.ts /private/tmp/ghunna-warsh-run5-base` compared 31,180 verse/mode JSON serializations with the run-5 baseline. Both SHA-256 digests were `1f0b6eafadf6724c2e1c72b14ccdc1259e30cde20c5a316120e41a79ec4e7172`. The seven files containing the 117 original Ḥafṣ tests have no diff. The baseline's equivalence to the original engine was previously checked by the orchestrator.
2. **Architecture.** Warsh-specific passes and source alignment remain under `src/riwayat/`; the caller's supplied corpus is separate. Qālūn extensibility is not yet demonstrated.
3. **Input and modes.** The corpus test runs all 6,214 verses in continue, stop, both, first-word `stopAt`, and `startFresh`, 31,070 calls in all. This tests execution, not recitational correctness.
4. **Derivation and marks.** The outcome-mark and poisoned-source-hint tests exercise the policy that hints do not select rules. The generated mark comparison reports 2,569 inclination signs and 10,056 mid-word treatment signs covered; of 6,335 maddah signs two optional-boundary cases remain uncovered; of 575 small-mīm signs one optional-boundary case remains uncovered; all 281 silent signs are covered. Overlapping annotation spans and boundary choices limit what this comparison proves. See [RESIDUE-WARSH.md](RESIDUE-WARSH.md).
5. **Citations.** The corpus citation tests check that the emitted Shāṭibiyyah numbers occur in [the cited poem excerpt](docs/sources/shatibiyyah.md); the English and Arabic documentation cite the related al-Wāfī sections. Presence of a citation is not proof of its application.
6. **Awjuh.** The parameter validation and corpus tests exercise the six supplied pairwise taḥrīrāt combinations and compatible emitted options. The unverified order-dependent refinement and other option coverage remain open.
7. **Tests and census.** `npm test --cache /private/tmp/ghunna-npm-cache -- --maxWorkers=1` exited 0: 561 tests in 106 files. [The teacher table](test/warsh-teacher.test.ts) checks every rule emitted in the five tested configurations, three positive verses per row except documented singleton or two-site rules, and a near miss. [The census](reports/warsh-census.md) is generated from the same corpus; its source-named sanity checks are coverage checks, not proof of every output.

`npm run typecheck --cache /private/tmp/ghunna-npm-cache` has seven pre-existing errors in `tools/build-site.mts` and no other errors. `node --import tsx tools/gen-corpus-module.ts` followed by `npm run build --ignore-scripts --cache /private/tmp/ghunna-npm-cache` works. `npm pack --dry-run --ignore-scripts --cache /private/tmp/ghunna-npm-cache --json` lists 12 package files and no KFGQPC corpus or vendor paths. No commit was made.

The [letter ledger](reports/warsh-letter-ledger.md) lists 677,618 token occurrences in two modes by verse, codepoint offset and provisional class; a separate raw-codepoint walk checks that every base letter, small vowel letter and relevant tatweel seat is represented. It reports no defined invariant violations or unresolved seat/vowel classes. This is not the complete independent ledger requested: 384,098 vocalized and 91,370 unvocalized consonants, 15,328 merges and 5,325 dropped-madd classifications remain candidates, and the tokenizer is shared with the engine. Its earlier 7,708 missing-madd, 634 initial-alif, 12 rāʾ and two silent-with-length diagnostics cannot be directly compared with zero because the classification logic was expanded. The [alignment ledger](reports/warsh-alignment-ledger.md) compares 154,160 word/mode pairs, excludes 347 unaligned words and reports 13,523 annotation-count differences. The diagnostic assigns a specific evidence class to each difference, but these classes are leads, not established farsh explanations. Of the weak matches, 1,281 word/mode rows have a separately aligned Ḥafṣ comparison: 1,275 agree under normalization, four use an iqlāb sign and two a maddah sign. The comparison folds hamzah seats, waṣl alif and maqṣūrah and excludes dagger alif, small wāw/yāʾ and sukūn; it does not establish the Warsh-to-Ḥafṣ match or account independently for every long vowel.

## Still open:

- Make `both` mode agree with the separate modes at the seven verses named above.
- Check stops and starts inside a verse (`stopAt`, `startFresh`) independently.
- Prove the letter ledger's candidate consonants, merges, dropped vowels, seats and arbitrary boundaries independently, and make every remaining contradiction fail.
- Resolve all 347 unaligned words and 1,281 weakly aligned word/mode rows, and independently substantiate each Warsh–Tanzil long-vowel difference.
- Adjudicate every mixed or skipped evidence-audit site and substantiate certainty for every naql, waṣl, ibdāl, silent, ṣilah and iqlāb classification.
- Resolve the flagged same-word hamzah at 41:43 (*aʿjamiyyun*) and the hamzah of 70:1.
- Resolve the remaining flagged madd (4:15, 4:23, 4:34, 4:126, 12:50, 24:58, 33:50; at stops 4:136, 4:156, 25:10, 48:11, 55:43) and the 822 flagged stop-vowel choices.
- Complete the order-dependent taḥrīrāt refinement and verify every option and coupling outside the tested parameter sets.
- Prove the full input-profile and corpus behavior against independent phonological evidence and complete remaining rule coverage and documentation.
- Exercise the corpus fetch and checksum verification over a network when one is available.
