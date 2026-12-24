# Warsh annotation census

Generated with `node --import tsx tools/riwayat/census.ts` from 6214 caller-supplied KFGQPC Warsh v10 verses, using the Madani verse count and the default parameter choices. Counts are emitted annotations, not independently established rule totals; overlapping annotations are counted separately. The source text is not reproduced here.

Sanity checks identify opening-letter annotations in all 29 sūrahs with fawātiḥ (Shāṭibiyyah 176–178), all 14 first-person yāʾāt before the definite article (407–410), all six *nudhurī* sites (437), and all four *nakīrī* sites (438). These check coverage, not the individual recitations.

| Rule | Continue | Stop at verse end |
| --- | ---: | ---: |
| dhawat-al-ya | 1104 | 1105 |
| ghunnah-mushaddadah | 4994 | 4994 |
| hamzat-wasl | 13487 | 13487 |
| hamzatayn-kalima | 105 | 105 |
| hamzatayn-kalimatayn | 124 | 124 |
| ibdal-hamzah | 1345 | 1345 |
| idgham-bighunnah | 3928 | 3928 |
| idgham-bila-ghunnah | 1040 | 1040 |
| idgham-mithlayn | 74 | 74 |
| idgham-riwayah | 189 | 189 |
| idgham-shafawi | 840 | 840 |
| ikhfa-haqiqi | 5309 | 5309 |
| ikhfa-shafawi | 496 | 496 |
| imala-kubra | 1 | 1 |
| iqlab | 575 | 563 |
| ishmam-vowel | 3 | 3 |
| izhar-halqi | 1761 | 1761 |
| izhar-mutajanisayn | 2 | 2 |
| izhar-mutlaq | 127 | 127 |
| izhar-riwayah | 220 | 219 |
| izhar-shafawi | 5262 | 5231 |
| lam-jalalah-tafkhim | 1973 | 1973 |
| lam-jalalah-tarqiq | 730 | 730 |
| lam-qamariyyah | 4270 | 4270 |
| lam-shamsiyyah | 2795 | 2795 |
| lam-taghliz | 270 | 270 |
| lam-tarqiq | 8 | 8 |
| madd-arid-lissukun | 71 | 4538 |
| madd-badal | 1907 | 1862 |
| madd-iwad | 14 | 909 |
| madd-lazim-harfi-mukhaffaf | 32 | 32 |
| madd-lazim-harfi-muthaqqal | 12 | 12 |
| madd-lazim-kalimi-mukhaffaf | 86 | 86 |
| madd-lazim-kalimi-muthaqqal | 104 | 104 |
| madd-lin | 1 | 8 |
| madd-lin-mahmuz | 302 | 302 |
| madd-munfasil | 4035 | 3966 |
| madd-muttasil | 2034 | 2034 |
| madd-tabii | 42544 | 38142 |
| naql | 3507 | 3507 |
| qalqalah-kubra | 10 | 421 |
| qalqalah-sughra | 3299 | 3297 |
| qasr-ha-kinayah | 1 | 1 |
| ra-tafkhim | 7724 | 7797 |
| ra-tarqiq | 4678 | 4605 |
| sakt | 1 | 0 |
| sila-ha-kinayah | 2140 | 2112 |
| sila-mim-jam | 887 | 877 |
| silent | 6218 | 6218 |
| surah-boundary | 113 | 0 |
| taamanna | 1 | 1 |
| tafkhim-istila | 14001 | 14001 |
| taqlil | 801 | 816 |
| tashil-hamzah | 4 | 4 |
| waqf-ta-marbuta | 5 | 122 |
| waqf-vowel | 41 | 1871 |
| ya-idafah | 195 | 195 |
| ya-zaidah | 47 | 47 |

The text contains 6335 maddah signs and 575 small mīm signs. Among continuation annotations, 2034 are marked as muttaṣil (2029 overlap a maddah), and 575 are iqlāb (574 overlap a small mīm). These overlap figures are diagnostics, not precision or recall. The full mark audit and limitations are in [RESIDUE-WARSH.md](../RESIDUE-WARSH.md).
