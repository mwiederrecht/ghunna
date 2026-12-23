# Warsh rules that are safe to show

Warsh ʿan Nāfiʿ, ṭarīq al-Azraq, al-Shāṭibiyyah. Engine commit `c92012e` on
branch `riwayat/warsh`. Verse numbers are the Madani numbers of the KFGQPC
Warsh text. Warsh support is experimental.

**Show nothing that is not on the safe list.** When there was doubt, the rule
is listed as not safe.

## Conditions

A label may be shown only when all of these hold:

1. The rule id is in the safe list below, and the verse is not one of its exceptions.
2. `confidence` is `"certain"`. Never show a `"flagged"` label.
3. The verse was annotated from its beginning with default options, in mode
   `"continue"`, or in mode `"stop"` for a stop at the end of the verse. Do not
   use `"both"`: in six verses it omits a length that `"stop"` gives (47:25,
   53:3, 79:30, 79:42, 79:43, 91:11), and in 20:22 it omits a heavy rāʾ that
   `"continue"` gives.
4. The reader is not stopping or starting inside the verse. Results for
   `stopAt` and for starting mid-verse have not been checked independently.
5. Where the annotation has `wajh`, or the table says "two readings", the text
   shown says that this is one of the allowed readings, not the only one.

6. `wajh` does not always list every allowed reading. Where the poem names
   another one that `wajh` leaves out, or that has no label, it is under
   "Second readings the labels do not show" below and in `alsoAllowed`.

**In `continue` mode the end of the verse is not fully labelled.** Where a verse
is joined to the next one, only naql, iqlāb and some lengths are given there. A
verse that ends in tanwīn or a sākin nūn gets no merging, hiding or clear-nūn
label for its last letter (about 1,900 verses, for example 2:6 before 2:7). Do
not tell a reader that such an ending has no rule.

No label does not mean no rule. For example, 2,281 heavy letters carrying
sukūn have no `tafkhim-istila` label.

What was checked is the rule name, its place and its length. The English
`derivation` sentences were not checked one by one.

## Evidence used

- **Judge:** a separate program, quranic-phonemizer 3.0.5, compared word by
  word over the whole muṣḥaf (verses begun fresh and stopped at their end; five
  verses skipped because the word counts differ). The numbers are places where
  both agree / only the engine / only the judge. Every difference was put into
  a group and settled from the texts. The judge is a second opinion, not an
  authority.
- **Signs:** the signs printed in the KFGQPC muṣḥaf. The engine does not use
  them to choose a rule, so they are outside evidence.
- **Poem:** al-Shāṭibiyyah line numbers, with al-Wāfī.
- **Ibn Barrī:** al-Durar al-Lawāmiʿ with al-Marghānī's commentary, for the
  same ṭarīq.

## Safe

| Rule id | Evidence | Exceptions and what to say |
|---|---|---|
| `izhar-halqi` | Judge, all clear nūn together: 1883 / 0 / 1. Poem 289 | |
| `izhar-mutlaq` | Same comparison. Poem 288 | |
| `idgham-bighunnah` | Judge 3927 / 1 / 0. Poem 286–287 | Not 68:1 (two readings; al-Marghānī puts the clear one first) |
| `idgham-bila-ghunnah` | Judge 1039 / 0 / 0. Poem 286 | |
| `iqlab` | Judge 562 / 1 / 0; the one is a gap in the judge's text at 43:58. Poem 290 | |
| `ikhfa-haqiqi` | Judge 5309 / 0 / 3; the three are second cases in one word at 42:1, 55:55 and 55:73, which the comparison counts once; the engine labels all of them. Poem 290 | |
| `ghunnah-mushaddadah` | Judge 4933 / 0 / 0 | |
| `ikhfa-shafawi` | Judge 496 / 0 / 0 | |
| `idgham-shafawi` | Judge, mergers together: 1102 / 0 / 1 (the one is 65:4) | |
| `izhar-shafawi` | Judge 5228 / 0 / 16; the 16 are opening letters | |
| `idgham-mithlayn` | Mergers together, as above. Poem 276 | |
| `idgham-riwayah` | Mergers together, as above. Poem 262–283 | At 77:20 complete and partial merging are both allowed |
| `izhar-riwayah` | The judge also has no merger at these places. Poem 259–285 | Not 69:18 (joined readings) |
| `izhar-mutajanisayn` | 11:42 and 19:1 only. Poem 282, 284 | |
| `lam-qamariyyah` | Judge 4268 / 0 / 15; the 15 are the judge's errors (*al-layl* 14 times, 54:25) | |
| `lam-shamsiyyah` | Judge 2719 / 73 / 2557. All differences are labelling: the engine labels *al-layl*; it gives the divine name its own rule | |
| `lam-jalalah-tafkhim` | Judge, heavy lām together: 2257 / 0 / 5; the five are not the divine name. Poem 363–364 | |
| `lam-jalalah-tarqiq` | The judge has no heavy lām at these places. Poem 363–364 | |
| `lam-taghliz` | Same comparison. Poem 359–362 | Two readings at 2:231, 4:127, 20:85, 21:44, 57:15 |
| `tafkhim-istila` | Checked letter by letter: all 14,001 labels are on one of the seven letters | Letters with sukūn have no label |
| `ra-tafkhim` | Judge 7646 / 146 / 9. Settled for the engine from poem 343–357 and Ibn Barrī 171, 176: heavy after attached *bi-* and *li-*, second rāʾ | 18 places have two readings (see `wajh`). Not 77:32 at a stop: the last rāʾ is given heavy, and Warsh reads it light (al-Budūr and Ghayth al-Nafʿ on the verse) |
| `ra-tarqiq` | Judge 4569 / 33 / 97, same groups | Two readings at 26:63, and at 8:44 (heavy with the open vowel). Not 34:12, 54:16, 54:18, 54:21, 54:30, 54:37, 54:39, 89:4: scholars differ on the last rāʾ at a stop, and the engine gives only one reading |
| `qalqalah-sughra` | Judge 3296 / 0 / 3; the three are opening letters | |
| `qalqalah-kubra` | Judge 421 / 0 / 0 | Stops only |
| `madd-tabii` | Judge, long vowels together: 53,166 / 91 / 2, all explained. The low score on the name alone is labelling (the judge also gives this name to inclined vowels) | Flagged at 4:15, 4:23, 4:34, 4:126, 12:50, 24:58, 33:50 |
| `madd-muttasil` | Judge 2026 / 4 / 0; the four are words Nāfiʿ reads with hamzah, or whose vowel the judge missed (17:7, 26:82, 98:6, 98:7). Six counts | |
| `madd-munfasil` | Judge 3963 / 0 / 0. Six counts | |
| `madd-badal` | Judge 1828 / 32 / 66; differences are inclined vowels the judge shortens, and places where a stronger madd takes over. Poem 171–175 | Where there is a `wajh`, say: 2, 4 or 6 counts are allowed; the label shows one. Without a `wajh` it is 2 counts only (*isrāʾīl*, *al-qurʾān* and the like, poem 173). Not 10:51, 10:91. Not *yuʾākhidh* (2:223, 2:285, 5:91, 16:61, 18:57, 18:72, 35:46): the engine gives only 2, but line 174 names a second transmission |
| `madd-lin-mahmuz` | Judge 302 / 0 / 0. Poem 179–182 | Say: 4 or 6 counts are allowed; 4 is shown. (`wajh` lists only 4 with the default options.) *Sawʾāt*, 7:19–25 and 20:118, has its own two readings |
| `madd-arid-lissukun` | Judge 4534 / 0 / 11; at the 11 the engine keeps the stronger connected madd. Poem 176 | Stops only. Say: 2, 4 or 6 counts are allowed. Flagged at 55:43 |
| `madd-lin` | Judge 8 / 0 / 0. Poem 179–180 | Stops only. Say: 2, 4 or 6 |
| `madd-iwad` | Judge 908 / 0 / 0 | Stops only. Flagged at 4:136, 4:156, 25:10, 48:11 |
| `madd-lazim-kalimi-muthaqqal` | Judge, lāzim together: 225 / 9 / 0; the nine follow from a changed hamzah and were settled for the engine | |
| `madd-lazim-kalimi-mukhaffaf` | As above. Poem 176, 183–184, 206–207 | Not 24:33, 33:32, 33:50, 41:43. At changed hamzahs two readings |
| `madd-lazim-harfi-muthaqqal` | As above. Poem 176–177 | |
| `madd-lazim-harfi-mukhaffaf` | As above. Poem 176–177 | Not 3:1, 29:1 (joined readings). The letter ʿayn at 19:1 and 42:1: 6 or 4 |
| `naql` | Judge 3173 / 3 / 1, all four settled for the engine. Signs agree | *Kitābiyah innī* (69:18 joined to 69:19): line 234 allows both keeping the hamzah, which it calls sounder, and naql. The engine keeps the hamzah, so there is no `naql` label there |
| `ibdal-hamzah` | Judge, ibdāl together: 1118 / 13 / 23. The 23 are pairs where both changes are allowed. Poem 214–224 | Not 41:43, 70:1 |
| `hamzatayn-kalima` | Part of the ibdāl and tashīl comparison. Poem 183–202 | Not 41:43. Not 10:51, 10:91. Two readings where `wajh` lists them. *Aʾāmantum* (7:122, 20:70, 26:48) has one reading, the softened second hamzah; changing it to a long vowel is not allowed (al-Wāfī on 189–191). The alif after it is the third hamzah and has its own `madd-badal` label |
| `hamzatayn-kalimatayn` | As above; tashīl 55 / 36 / 3, mostly *yashāʾu ilā*, where both are allowed (209–212). Signs agree on the place | Always say which readings are allowed. Not 15:61, 24:33, 33:32, 33:50, 54:41 |
| `tashil-hamzah` | *Allāʾī* only: 33:4, 58:2, 65:4. Poem 965–966 | Continue only. Six or two counts |
| `taqlil` | Judge, inclination together: 1887 / 29 / 4. Signs: every label sits on a word with the inclination sign, and every such word has a label | *Arākahum* (8:44): both readings, line 314. |
| `dhawat-al-ya` | Same comparison. Signs agree in 1,075 of 1,104 places. Poem 291–315 | Say: the open and the inclined reading are both allowed. Not the 29 places below |
| `imala-kubra` | 20:1 only; judge and sign agree. Poem 739 | |
| `sila-mim-jam` | Judge 877 / 0 / 0. Poem 112 | |
| `sila-ha-kinayah` | Judge 2111 / 0 / 23; the 23 are *hādhihi*, which the engine gives as natural madd. Poem 158–167 | |
| `qasr-ha-kinayah` | 39:8 only; no linking sign is printed there. Poem 164–165 | |
| `hamzat-wasl` | Starts: judge 228 / 0 / 0. In connection: signs agree | |
| `ya-idafah` | Signs: the open yāʾ is printed in all 194 places. Poem 390–418 | 6:164 has two readings |
| `ya-zaidah` | Signs: a small yāʾ is printed in all 47 places. Poem 420–438 | Continue only: the yāʾ is read in connection and dropped at a stop |
| `ishmam-vowel` | 11:76, 29:33, 67:28; judge and signs agree. Poem 447–448 | |
| `taamanna` | 12:11 only. Poem 773–774 | Two readings; Ibn Barrī 238 prefers the other one (*ikhfāʾ*) |
| `waqf-ta-marbuta` | Every verse ending in this letter has the label, and no other verse does (122) | Stops only |

### `dhawat-al-ya`: the 29 places not to show

17:18, 79:27, 79:28, 79:29, 79:30, 79:31, 79:32, 79:41, 79:43, 79:44, 79:45,
84:12, 88:4, 91:1–12, 91:14, 91:15, 92:15, 111:3.

The muṣḥaf prints the open vowel in these places and the engine chooses the
inclined one. Both are allowed, but the label would contradict the page.

## Second readings the labels do not show

Found by searching the poem excerpt in `docs/sources/shatibiyyah.md` for the
words it uses to name a second reading. The excerpt holds only the lines the
engine cites. The engine's default is allowed in each case and was not changed.

| Rule id | Where | Poem | Also allowed |
|---|---|---|---|
| `naql` | 69:18 joined to 69:19 | 234 | Naql. The label there is `izhar-riwayah`, which keeps the hamzah |
| `taqlil`, `ra-tarqiq` | 8:44 *arākahum* | 314 | The open vowel, with a heavy rāʾ |
| `dhawat-al-ya` | Everywhere | 314 | The open vowel |
| `madd-badal` | Every label with a `wajh` | 171–172 | 2 counts |
| `madd-lin-mahmuz` | Every label that shows 4 counts | 179–180 | 6 counts |

Lines 337–338 mention the open vowel when stopping on a word with tanwīn (verse
ends 20:9, 20:57, 20:58, 20:120, 20:127). It is not listed, because al-Wāfī on
these lines says that nothing else may be taken than each reader's own rule at
the stop, and quotes Ibn al-Jazarī in al-Nashr: this is a difference among
grammarians and has nothing to do with recitation.

Line 199 also mentions that grammarians change the second hamzah of *aʾimmah*
into yāʾ. The poem gives this as a view in grammar, so it is not listed as a
second reading.

## Not safe

| Rule id | Why |
|---|---|
| `waqf-vowel` | 822 of 1,871 labels at verse ends are flagged: the original last vowel is not proven, so *rawm* and *ishmām* could be offered where they are not allowed |
| `silent` | Never compared with outside evidence as a whole |
| `lam-tarqiq` | Eight places with two readings. In five the muṣḥaf prints the other reading |
| `surah-boundary` | Several ways of joining two surahs, which also change the end of the verse. Not compared with outside evidence |
| `sakt` | 69:28 only. Two readings, and the muṣḥaf prints the other one |
| `rawm`, `ishmam`, `ra-takrir`, `bayan-dad-zha`, `waqf-ta-maftuha`, `idgham-mutajanisayn`, `idgham-mutaqaribayn` | The engine does not give these labels for Warsh, so there is nothing that was checked. Do not reuse the Ḥafṣ explanations |
| Any other id | Not checked |

Also not safe, whatever the rule id: any reading other than the default one,
stopping or starting inside a verse, and any label in 41:43 that concerns the
word *aʿjamiyy*.

## Defaults that differ from al-Marghānī's first choice

Both readings are allowed in each case. Nothing was changed. (Ibn Barrī's line
numbers in brackets.)

- Words ending in yāʾ: the engine inclines; he puts the open vowel first (149–150).
- Badal: the engine gives 4 counts; he puts 2 first (73).
- 68:1: the engine merges; he puts the clear reading first (139).
- *Yashāʾu ilā*: the engine softens the second hamzah; he puts wāw first (102–104).
- *Araʾayta* and *hā antum*: the engine gives an alif; he prefers softening (239, found in one of the two printings consulted).
- *Jāʾa āla*: the engine changes the second hamzah; he softens it (93).
- *Al-qiṭr* (34:12) at a stop: the engine gives a light rāʾ; he gives a heavy one (184).
- 12:11: the engine gives ishmām; he prefers ikhfāʾ (238).

## For programs

```json
{
  "commit": "c92012e",
  "modes": ["continue", "stop"],
  "requireConfidence": "certain",
  "safe": [
    "izhar-halqi", "izhar-mutlaq", "idgham-bighunnah", "idgham-bila-ghunnah",
    "iqlab", "ikhfa-haqiqi", "ghunnah-mushaddadah", "ikhfa-shafawi",
    "idgham-shafawi", "izhar-shafawi", "idgham-mithlayn", "idgham-riwayah",
    "izhar-riwayah", "izhar-mutajanisayn", "lam-qamariyyah", "lam-shamsiyyah",
    "lam-jalalah-tafkhim", "lam-jalalah-tarqiq", "lam-taghliz",
    "tafkhim-istila", "ra-tafkhim", "ra-tarqiq", "qalqalah-sughra",
    "qalqalah-kubra", "madd-tabii", "madd-muttasil", "madd-munfasil",
    "madd-badal", "madd-lin-mahmuz", "madd-arid-lissukun", "madd-lin",
    "madd-iwad", "madd-lazim-kalimi-muthaqqal", "madd-lazim-kalimi-mukhaffaf",
    "madd-lazim-harfi-muthaqqal", "madd-lazim-harfi-mukhaffaf", "naql",
    "ibdal-hamzah", "hamzatayn-kalima", "hamzatayn-kalimatayn",
    "tashil-hamzah", "taqlil", "dhawat-al-ya", "imala-kubra", "sila-mim-jam",
    "sila-ha-kinayah", "qasr-ha-kinayah", "hamzat-wasl", "ya-idafah",
    "ya-zaidah", "ishmam-vowel", "taamanna", "waqf-ta-marbuta"
  ],
  "stopOnly": ["qalqalah-kubra", "madd-arid-lissukun", "madd-lin", "madd-iwad", "waqf-ta-marbuta"],
  "continueOnly": ["ya-zaidah", "tashil-hamzah"],
  "exceptVerses": {
    "idgham-bighunnah": ["68:1"],
    "izhar-riwayah": ["69:18"],
    "madd-badal": ["2:223", "2:285", "5:91", "10:51", "10:91", "16:61", "18:57", "18:72", "35:46"],
    "madd-lazim-kalimi-mukhaffaf": ["24:33", "33:32", "33:50", "41:43"],
    "madd-lazim-harfi-mukhaffaf": ["3:1", "29:1"],
    "ra-tafkhim": ["77:32"],
    "ra-tarqiq": ["34:12", "54:16", "54:18", "54:21", "54:30", "54:37", "54:39", "89:4"],
    "ibdal-hamzah": ["41:43", "70:1"],
    "hamzatayn-kalima": ["10:51", "10:91", "41:43"],
    "hamzatayn-kalimatayn": ["15:61", "24:33", "33:32", "33:50", "54:41"],
    "dhawat-al-ya": [
      "17:18", "79:27", "79:28", "79:29", "79:30", "79:31", "79:32", "79:41",
      "79:43", "79:44", "79:45", "84:12", "88:4", "91:1", "91:2", "91:3",
      "91:4", "91:5", "91:6", "91:7", "91:8", "91:9", "91:10", "91:11",
      "91:12", "91:14", "91:15", "92:15", "111:3"
    ]
  },
  "onlyReading": [
    { "rule": "hamzatayn-kalima", "verses": ["7:122", "20:70", "26:48"], "line": 189, "reading": "tashil" }
  ],
  "alsoAllowed": [
    { "rule": "naql", "verses": ["69:18"], "modes": ["continue"], "labelledAs": "izhar-riwayah", "line": 234, "reading": "naql as well as keeping the hamzah, when joined to 69:19" },
    { "rule": "taqlil", "verses": ["8:44"], "modes": ["continue", "stop"], "line": 314, "reading": "open vowel" },
    { "rule": "ra-tarqiq", "verses": ["8:44"], "modes": ["continue", "stop"], "line": 314, "reading": "heavy ra, with the open vowel" },
    { "rule": "dhawat-al-ya", "verses": "all", "modes": ["continue", "stop"], "line": 314, "reading": "open vowel" },
    { "rule": "madd-badal", "verses": "all", "onlyWithWajh": true, "modes": ["continue", "stop"], "line": 171, "reading": "2 counts" },
    { "rule": "madd-lin-mahmuz", "verses": "all", "onlyWithCounts": 4, "modes": ["continue", "stop"], "line": 179, "reading": "6 counts" }
  ]
}
```
