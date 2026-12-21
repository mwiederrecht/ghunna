# Warsh experimental census — incomplete

Generated with `node --import tsx tools/riwayat/census.ts`, using the supplied
6,214-record Warsh v10 corpus and continuation mode. These are **output counts
of the partial pass**, not totals for the riwāyah. All annotations are flagged.
Missing rules and sites make comparisons with published complete rule totals
invalid.

| Rule | Emitted |
|---|---:|
| tafkhim-istila | 14,001 |
| idgham-bighunnah | 3,926 |
| ikhfa-haqiqi | 3,240 |
| qalqalah-sughra | 2,929 |
| madd-muttasil | 1,528 |
| madd-munfasil | 1,331 |
| naql | 1,279 |
| izhar-halqi | 1,082 |
| idgham-bila-ghunnah | 1,039 |
| idgham-shafawi | 832 |
| ibdal-hamzah | 405 |
| madd-badal | 315 |
| madd-lin | 298 |
| lam-taghliz | 253 |
| iqlab | 199 |
| izhar-mutlaq | 125 |
| taqlil | 78 |
| madd-lazim-kalimi-muthaqqal | 34 |
| ra-tarqiq | 5 |
| hamzatayn-kalima | 2 |
| izhar-mutajanisayn | 1 |

All 1,528 emitted connected-madd spans contain U+0653; the text contains 6,335
maddahs overall. All 199 emitted iqlāb spans contain U+06E2; the text contains
575 such marks overall. These checks are one-directional span comparisons,
not proof of rule correctness or evidence that unmatched marks are errors.
The current comparison and all uncovered offsets are in `RESIDUE-WARSH.md`.
In stop mode, the partial pass also emits 415 `qalqalah-kubra`, 98
`madd-arid-lissukun`, 32 `rawm`, and 27 `ishmam` annotations. Counts for the
other implemented categories are unchanged by a verse-end stop in this pass.
