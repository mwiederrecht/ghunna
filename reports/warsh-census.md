# Warsh annotation census

Generated with `node --import tsx tools/riwayat/census.ts` from 6214 caller-supplied KFGQPC Warsh v10 verses, using the Madani verse count and the default parameter choices. Counts are emitted annotations, not independently established rule totals; overlapping annotations are counted separately. The source text is not reproduced here.

Sanity checks identify opening-letter annotations in all 29 sūrahs with fawātiḥ (Shāṭibiyyah 176–178), all 14 first-person yāʾāt before the definite article (407–410), all six *nudhurī* sites (437), and all four *nakīrī* sites (438). These check coverage, not the individual recitations.

| Rule | Continue | Stop at verse end |
| --- | ---: | ---: |
| dhawat-al-ya | 1086 | 1087 |
| ghunnah-mushaddadah | 4994 | 4994 |
| hamzat-wasl | 12753 | 12753 |
| hamzatayn-kalima | 102 | 102 |
| hamzatayn-kalimatayn | 123 | 123 |
| ibdal-hamzah | 912 | 912 |
| idgham-bighunnah | 3928 | 3928 |
| idgham-bila-ghunnah | 1040 | 1040 |
| idgham-mithlayn | 74 | 74 |
| idgham-riwayah | 188 | 188 |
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
| lam-qamariyyah | 4272 | 4272 |
| lam-shamsiyyah | 2795 | 2795 |
| lam-taghliz | 267 | 267 |
| lam-tarqiq | 8 | 8 |
| madd-arid-lissukun | 0 | 4535 |
| madd-badal | 1809 | 1757 |
| madd-iwad | 0 | 908 |
| madd-lazim-harfi-mukhaffaf | 32 | 32 |
| madd-lazim-harfi-muthaqqal | 12 | 12 |
| madd-lazim-kalimi-mukhaffaf | 86 | 86 |
| madd-lazim-kalimi-muthaqqal | 103 | 103 |
| madd-lin | 0 | 8 |
| madd-lin-mahmuz | 302 | 302 |
| madd-munfasil | 4035 | 3966 |
| madd-muttasil | 2033 | 2033 |
| madd-tabii | 43033 | 38554 |
| naql | 3302 | 3302 |
| qalqalah-kubra | 0 | 421 |
| qalqalah-sughra | 3299 | 3297 |
| qasr-ha-kinayah | 1 | 1 |
| ra-tafkhim | 7721 | 7797 |
| ra-tarqiq | 4675 | 4599 |
| sakt | 1 | 0 |
| sila-ha-kinayah | 2163 | 2135 |
| sila-mim-jam | 887 | 877 |
| silent | 5535 | 5535 |
| surah-boundary | 113 | 0 |
| taamanna | 1 | 1 |
| tafkhim-istila | 14001 | 14001 |
| taqlil | 800 | 812 |
| tashil-hamzah | 4 | 4 |
| waqf-ta-marbuta | 0 | 122 |
| waqf-vowel | 0 | 1871 |
| ya-idafah | 193 | 193 |
| ya-zaidah | 47 | 47 |

The text contains 6335 maddah signs and 575 small mīm signs. Among continuation annotations, 2033 are marked as muttaṣil (2029 overlap a maddah), and 575 are iqlāb (574 overlap a small mīm). These overlap figures are diagnostics, not precision or recall. The full mark audit and limitations are in [RESIDUE-WARSH.md](../RESIDUE-WARSH.md).
