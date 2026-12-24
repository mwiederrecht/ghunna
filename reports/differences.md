# Every difference between ghunna and the cpfair annotation set

Written by `npx tsx tools/compare/differences.ts`. Each difference is one row, put in a group by a test on the letters of its own word.
A row that fits no group makes the script fail. "Joined" is reading on past the verse end, "stopped" is a stop at it.

## Joined

90174 spans: 41320 identical on both sides, 48854 different, each in one group.

| group | spans | different words | who is right | what differs | source |
|---|---|---|---|---|---|
| R-001 incomplete merging | 4 | 4 | ghunna | still ṭāʾ before tāʾ in one word: merged, the heaviness kept; the reference has nothing | tuhfah 32-33; al-Mizan p. 141 |
| R-002 allahumma | 5 | 1 | open | the reference calls the lām of the Name a sun lām, in this word only; the cited line gives our heavy or light label and does not settle this one | jazariyyah 43 |
| R-003 particle hā or yā | 102 | 5 | ghunna | hā and yā are words of their own: separated madd; the reference says joined madd | tuhfah 44 |
| R-004 long wāw and hamzah in one word | 6 | 3 | ghunna | one word: joined madd; the reference says separated madd | tuhfah 43 |
| R-005 li-yasūʾū | 2 | 1 | ghunna | the small wāw is the word's own and a hamzah follows it: joined madd; the reference gives two counts | tuhfah 43 |
| R-007 between the names of the opening letters | 6 | 4 | ghunna | the nūn that ends ʿayn or sīn meets the next name or word; the reference marks only written letters | tuhfah 7-16 |
| R-008 the name ṣād | 3 | 3 | ghunna | the name of the letter ends in a still dāl, which echoes; the reference marks only written letters | jazariyyah 23, 38 |
| extent: doubled nūn with its marks | 3 | 1 | both; not a disagreement | the engine marks the letter with its tanwīn | same rule, same place |
| extent: iqlāb | 562 | 236 | both; not a disagreement | the engine marks the whole of the nūn or tanwīn letter and of the bāʾ | same rule, same place |
| extent: madd with its cause | 5115 | 1451 | both; not a disagreement | the engine marks the madd letter up to the hamzah, the reference the madd letter alone | same rule, same place |
| extent: merged pair | 71 | 54 | both; not a disagreement | the engine marks both letters, the reference the first | tuhfah 30-33 |
| extent: six counts with its cause | 104 | 64 | both; not a disagreement | the engine marks the madd letter up to the still or doubled letter, the reference the madd letter alone | tuhfah 47-52 |
| extent: small nūn | 1 | 1 | both; not a disagreement | the hidden nūn is written small on a line of its own; the engine marks the line too | 21:88 |
| extent: sun lām | 2728 | 720 | both; not a disagreement | the engine marks the lām and the doubled letter, the reference the lām alone | same rule, same place |
| extent: tanwīn with its letter | 5128 | 2056 | both; not a disagreement | the engine marks the letter that carries the tanwīn, the reference the tanwīn sign alone | same rule, same place |
| extent: ṣād read as sīn | 1 | 1 | both; not a disagreement | the engine marks the letter with its signs | 2:245 |
| scope: alif read only at a stop | 66 | 8 | both; not a disagreement | silent in joining; the reference has no label for it | the sign itself (U+06E0) |
| scope: basmalah | 672 | 3 | both; not a disagreement | the basmalah printed before a sūrah; the reference annotates it only at 1:1 | the same labels are compared at 1:1 |
| scope: natural madd at a word end | 1558 | 336 | both; not a disagreement | a small letter at the end of a word; the reference leaves word ends alone | tuhfah 36-40 |
| scope: natural madd in an opening letter | 21 | 8 | both; not a disagreement | two-letter names such as rā and hā | tuhfah 55-57 |
| scope: natural madd on a written letter | 31897 | 7850 | both; not a disagreement | alif, wāw or yāʾ with its own vowel before it and nothing after it that lengthens; the reference marks only letters the script leaves out | tuhfah 36-40 |
| scope: natural madd, joined pronoun | 28 | 25 | both; not a disagreement | the lengthened vowel of the pronoun hāʾ; the reference leaves word ends alone | al-Shatibiyyah 158-159 |
| scope: verse end | 479 | 265 | both; not a disagreement | joined reading: two counts here; the reference always stops, and gives 2, 4 or 6 | jazariyyah 38; tuhfah 45 |
| scope: verse start | 292 | 98 | both; not a disagreement | the verse begins with the connecting hamzah; the reference does not mark it there | jazariyyah 100-102; tuhfah 11 |

## Stopped

90104 spans: 41324 identical on both sides, 48780 different, each in one group.

| group | spans | different words | who is right | what differs | source |
|---|---|---|---|---|---|
| R-001 incomplete merging | 4 | 4 | ghunna | still ṭāʾ before tāʾ in one word: merged, the heaviness kept; the reference has nothing | tuhfah 32-33; al-Mizan p. 141 |
| R-002 allahumma | 5 | 1 | open | the reference calls the lām of the Name a sun lām, in this word only; the cited line gives our heavy or light label and does not settle this one | jazariyyah 43 |
| R-003 particle hā or yā | 102 | 5 | ghunna | hā and yā are words of their own: separated madd; the reference says joined madd | tuhfah 44 |
| R-004 long wāw and hamzah in one word | 6 | 3 | ghunna | one word: joined madd; the reference says separated madd | tuhfah 43 |
| R-005 li-yasūʾū | 2 | 1 | ghunna | the small wāw is the word's own and a hamzah follows it: joined madd; the reference gives two counts | tuhfah 43 |
| R-007 between the names of the opening letters | 6 | 4 | ghunna | the nūn that ends ʿayn or sīn meets the next name or word; the reference marks only written letters | tuhfah 7-16 |
| R-008 the name ṣād | 3 | 3 | ghunna | the name of the letter ends in a still dāl, which echoes; the reference marks only written letters | jazariyyah 23, 38 |
| extent: doubled nūn with its marks | 3 | 1 | both; not a disagreement | the engine marks the letter with its tanwīn | same rule, same place |
| extent: iqlāb | 562 | 236 | both; not a disagreement | the engine marks the whole of the nūn or tanwīn letter and of the bāʾ | same rule, same place |
| extent: madd with its cause | 5115 | 1451 | both; not a disagreement | the engine marks the madd letter up to the hamzah, the reference the madd letter alone | same rule, same place |
| extent: merged pair | 71 | 54 | both; not a disagreement | the engine marks both letters, the reference the first | tuhfah 30-33 |
| extent: qalqalah letter with its vowel | 417 | 239 | both; not a disagreement | the engine marks the letter with its written vowel, dropped at this stop | same rule, same place |
| extent: six counts with its cause | 104 | 64 | both; not a disagreement | the engine marks the madd letter up to the still or doubled letter, the reference the madd letter alone | tuhfah 47-52 |
| extent: small nūn | 1 | 1 | both; not a disagreement | the hidden nūn is written small on a line of its own; the engine marks the line too | 21:88 |
| extent: stop on the last letter | 4543 | 1454 | both; not a disagreement | the engine marks the long letter and the last letter, the reference the long letter alone | tuhfah 45 |
| extent: sun lām | 2728 | 720 | both; not a disagreement | the engine marks the lām and the doubled letter, the reference the lām alone | same rule, same place |
| extent: tanwīn with its letter | 5128 | 2056 | both; not a disagreement | the engine marks the letter that carries the tanwīn, the reference the tanwīn sign alone | same rule, same place |
| extent: ṣād read as sīn | 1 | 1 | both; not a disagreement | the engine marks the letter with its signs | 2:245 |
| scope: alif read only at a stop | 62 | 4 | both; not a disagreement | silent in joining; the reference has no label for it | the sign itself (U+06E0) |
| scope: basmalah | 672 | 3 | both; not a disagreement | the basmalah printed before a sūrah; the reference annotates it only at 1:1 | the same labels are compared at 1:1 |
| scope: natural madd at a word end | 1558 | 336 | both; not a disagreement | a small letter at the end of a word; the reference leaves word ends alone | tuhfah 36-40 |
| scope: natural madd in an opening letter | 21 | 8 | both; not a disagreement | two-letter names such as rā and hā | tuhfah 55-57 |
| scope: natural madd on a surfaced alif | 4 | 4 | both; not a disagreement | an alif read only at a stop | al-Shatibiyyah (ana, qawarira and the like) |
| scope: natural madd on a written letter | 27420 | 6778 | both; not a disagreement | alif, wāw or yāʾ with its own vowel before it and nothing after it that lengthens; the reference marks only letters the script leaves out | tuhfah 36-40 |
| scope: natural madd that a stop brings back | 11 | 10 | both; not a disagreement | the last alif, left bare because the next verse begins with a connecting hamzah, or a last yāʾ whose vowel the stop drops after a kasrah | tuhfah 36-40; the stop itself |
| scope: verse start | 231 | 75 | both; not a disagreement | the verse begins with the connecting hamzah; the reference does not mark it there | jazariyyah 100-102 |

## Every span that only one side has

Taken from the stopped reading.

| place | word | reference | ghunna | right | group | source |
|---|---|---|---|---|---|---|
| 2:31 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:31 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:33 | يَٰٓـَٔادَمُ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:33 | يَٰٓـَٔادَمُ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:35 | يَٰٓـَٔادَمُ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:35 | يَٰٓـَٔادَمُ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:85 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 2:85 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 3:26 | ٱللَّهُمَّ | lam_shamsiyyah | not this | open | R-002 allahumma | jazariyyah 43 |
| 3:66 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 3:66 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:41 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:41 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:51 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:51 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:78 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:78 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:109 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:109 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:143 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:143 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:143 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 4:143 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 5:28 | بَسَطتَ | nothing under this name | idghaam_mutajanisayn | ghunna | R-001 incomplete merging | tuhfah 32-33; al-Mizan p. 141 |
| 5:29 | تَبُوٓأَ | madd_munfasil | not this | ghunna | R-004 long wāw and hamzah in one word | tuhfah 43 |
| 5:29 | تَبُوٓأَ | nothing under this name | madd_muttasil | ghunna | R-004 long wāw and hamzah in one word | tuhfah 43 |
| 5:53 | أَهَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 5:53 | أَهَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 5:114 | ٱللَّهُمَّ | lam_shamsiyyah | not this | open | R-002 allahumma | jazariyyah 43 |
| 6:53 | أَهَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 6:53 | أَهَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 6:89 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 6:89 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:1 | الٓمٓصٓ | nothing under this name | qalqalah | ghunna | R-008 the name ṣād | jazariyyah 23, 38 |
| 7:19 | وَيَٰٓـَٔادَمُ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:19 | وَيَٰٓـَٔادَمُ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:38 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:38 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:49 | أَهَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:49 | أَهَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:139 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 7:139 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 8:32 | ٱللَّهُمَّ | lam_shamsiyyah | not this | open | R-002 allahumma | jazariyyah 43 |
| 8:49 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 8:49 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 10:10 | ٱللَّهُمَّ | lam_shamsiyyah | not this | open | R-002 allahumma | jazariyyah 43 |
| 10:18 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 10:18 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 11:18 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 11:18 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 11:78 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 11:78 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 11:109 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 11:109 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 12:80 | فَرَّطتُمْ | nothing under this name | idghaam_mutajanisayn | ghunna | R-001 incomplete merging | tuhfah 32-33; al-Mizan p. 141 |
| 15:66 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 15:66 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 15:68 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 15:68 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 15:71 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 15:71 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 16:86 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 16:86 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 16:89 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 16:89 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 17:7 | لِيَسُـۥٓـُٔوا۟ | nothing under this name | madd_muttasil | ghunna | R-005 li-yasūʾū | tuhfah 43 |
| 17:7 | لِيَسُـۥٓـُٔوا۟ | madd_2 | not this | ghunna | R-005 li-yasūʾū | tuhfah 43 |
| 17:20 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 17:20 | وَهَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 17:20 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 17:20 | وَهَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 17:102 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 17:102 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 18:15 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 18:15 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 19:1 | كٓهيعٓصٓ | nothing under this name | qalqalah | ghunna | R-008 the name ṣād | jazariyyah 23, 38 |
| 20:117 | يَٰٓـَٔادَمُ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 20:117 | يَٰٓـَٔادَمُ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 20:120 | يَٰٓـَٔادَمُ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 20:120 | يَٰٓـَٔادَمُ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 21:44 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 21:44 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 21:65 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 21:65 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 21:99 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 21:99 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 25:17 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 25:17 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 26:54 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 26:54 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 27:22 | أَحَطتُ | nothing under this name | idghaam_mutajanisayn | ghunna | R-001 incomplete merging | tuhfah 32-33; al-Mizan p. 141 |
| 28:63 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 28:63 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 28:76 | لَتَنُوٓأُ | madd_munfasil | not this | ghunna | R-004 long wāw and hamzah in one word | tuhfah 43 |
| 28:76 | لَتَنُوٓأُ | nothing under this name | madd_muttasil | ghunna | R-004 long wāw and hamzah in one word | tuhfah 43 |
| 29:47 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 29:47 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 30:10 | ٱلسُّوٓأَىٰٓ | nothing under this name | madd_muttasil | ghunna | R-004 long wāw and hamzah in one word | tuhfah 43 |
| 30:10 | ٱلسُّوٓأَىٰٓ | madd_munfasil | not this | ghunna | R-004 long wāw and hamzah in one word | tuhfah 43 |
| 34:40 | أَهَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 34:40 | أَهَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 38:1 | صٓ | nothing under this name | qalqalah | ghunna | R-008 the name ṣād | jazariyyah 23, 38 |
| 38:15 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 38:15 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 39:46 | ٱللَّهُمَّ | lam_shamsiyyah | not this | open | R-002 allahumma | jazariyyah 43 |
| 39:51 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 39:51 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 39:56 | فَرَّطتُ | nothing under this name | idghaam_mutajanisayn | ghunna | R-001 incomplete merging | tuhfah 32-33; al-Mizan p. 141 |
| 43:29 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 43:29 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 43:88 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 43:88 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 44:22 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 44:22 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 44:34 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 44:34 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 47:38 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 47:38 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 76:27 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 76:27 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 83:32 | هَٰٓؤُلَآءِ | nothing under this name | madd_munfasil | ghunna | R-003 particle hā or yā | tuhfah 44 |
| 83:32 | هَٰٓؤُلَآءِ | madd_muttasil | not this | ghunna | R-003 particle hā or yā | tuhfah 44 |
