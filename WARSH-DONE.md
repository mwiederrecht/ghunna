# Warsh integration review

The target is Warsh from Nāfiʿ through al-Azraq, using al-Shāṭibiyyah and the KFGQPC Warsh v10 edition. The caller provides that corpus. Verse references use its numbering. The [app guide](docs/warsh-safe-rules.md) explains how to display a performance. [Evidence limits](RESIDUE-WARSH.md) lists the flags and the sources behind them.

## Output changes

These are annotation counts across 6,214 verses with `WARSH_AZRAQ`. The comparison starts at `ffea8af`.

| Mode | Before | After |
| --- | ---: | ---: |
| `continue` | 153,437 | 156,066 |
| `stop` | 154,549 | 157,227 |
| `both` | 161,391 | 164,065 |

The next table lists every class that changed in these modes.

| Class | Places | Reason |
| --- | --- | --- |
| Elevated letters with sukūn or tanwīn receive `tafkhim-istila` | 2,636 | The seven letters are elevated by nature, whatever vowel they carry (1155). |
| Rāʾ after *li-* and the article is heavy | 14 | The preposition is a separate word, so its kasrah does not lighten the rāʾ (352, with Abū Shāmah). |
| *Āl-dhakarayn* (6:144, 6:145) and *āllāhu* (10:59, 27:61) are `muthaqqal` | 4 | A doubled letter follows the long vowel (176, 192). |
| *Usārā* (2:84) and *asrā* (8:68, 17:1) lose a second, optional inclination label | 3 | The alif after rāʾ has taqlīl alone (314). |
| *Ṭuwā* loses `idgham-bighunnah` in the join of 20:11 and 20:12 | 2 labels | Nāfiʿ reads it without tanwīn (872–873). |
| Alif or yāʾ dropped before the next verse’s hamzat al-waṣl is `silent` at 20:29 and 79:16 | 2 | 335–336, 411. The yāʾ of *dhikriya* (20:41) is open for Nāfiʿ (412). |
| The derivation of a connecting hamzah after tanwīn names the vowel which the tanwīn takes | 44 | Ḍammah in four places, kasrah in 40 (495–498). |
| The link of a plural mīm or a pronoun is `silent` where the word is stopped on | 41 at verse ends | 111–112, 158–159. |
| A stop on a word whose long vowel is itself a badal no longer offers a shorter length | 24 at verse ends | *Al-Nashr* I, p. 361; *Ghayth*, p. 58. |
| Full-yāʾ endings at 87:1, 87:11, 92:15 and 92:17 have two counts at a stop | 4 | 168–170, 335–336. |
| The lām of *wa-lʿanhum* (33:68) and *wa-lghaw* (41:25) loses `lam-qamariyyah` | 2 | It is a root letter, not the article. |
| Iqlāb of tanwīn into the next verse is labelled once, on the tanwīn, at 4:136, 4:156, 25:10 and 48:11 | 4 | One meeting, one label (290). |
| *Fānin* (55:24) and *ānin* (55:43) list the ways of stopping | 2 | Tanwīn marks a noun, not a particle (370–372). |
| *Sudan* (75:35) regains its inclined alif at the stop | 1 | 296, 337–338. |
| Citations corrected: heavy lām in connection, inclination restored at a stop, repeated line numbers | 9, 5 and about 120 | 359–360, 296 and 367–373. The reading is unchanged. |

Inside the verse and at fresh starts, these classes also changed.

- A last moving wāw after ḍammah or yāʾ after kasrah is a long vowel of two counts at a stop, as in *huwa*, *hiya* and *yaʿfuwa* (*al-Nashr* I, p. 352). After hamzah it has the three badal lengths (I, pp. 343–344).
- Every alif written as yāʾ regains its inclination at a stop, except in the five words of 296. *Al-aqṣā*, *aqṣā* and *ṭaghā* belong with them. *Kiltā* names both readings.
- A stop on an opening letter offers neither rawm nor a second length.
- No stop lengthening where a moving letter stands before the last one: *ḥimārika*, *wa-bi-dārihi* and *fal-yuwaddi* (176).
- Both weights of rāʾ at a stop on *fa-sri*, and on *al-jawār* in all three sūrahs (*al-Nashr* II, pp. 105, 110–111).
- No rawm on the vowel which only joins two words in *jāhid* (9:74, 66:9) and *iltaffat* (75:28) (373).
- A fresh start names the vowel wherever the first letter is printed without one (360 starts).
- *Iʾti*, *īdhan*, *uʾtumina* (174) and *al-ism* (233; *al-Nashr* I, p. 416) start with certain labels in a passage cut out of its verse as well.
- A sūrah joined to the basmalah ends as it sounds before bāʾ (20:134, 47:39, 93:11, 94:8, 96:20).
- Rawm and ishmām are offered on a final hamzah whose written carrier is silent, as in *al-malaʾu* and *tilqāʾi* (370).
- With tashīl, the interrogative *āl-dhakarayn* and *āllāhu* have no length on the softened hamzah (193).
- Rawm and ishmām are offered on the root mīm of fifteen verbs like *yaḥkumu*, and on the noun *laʿnatu* (24:7). Rawm is offered on *yantahi* (33:60), *fānin* (55:24) and *ānin* (55:43) (370–373).
- *Hādhihi* follows the pronoun at a stop: sukūn, with rawm only on the wider opinion (47 places; 374–375; Abū Shāmah, p. 105).
- Rawm is offered on *yushāqqi* (59:4), as on every doubled last letter: the sākin its kasrah meets is in the word itself (Abū Shāmah, p. 271; *al-Nashr* II, p. 122).
- *Wa-bi-niʿmati* (16:72) has the note on open tāʾ (376–378).
- Rawm asked for inside a verse no longer fails because the sūrah’s last word has none.
- `transmittedReadings` names, for each way, the work which states it.

## Readings and choices

| Class | Result | Source |
| --- | --- | --- |
| Badal, optional yāʾ-derived alif, līn before hamzah | Six global combinations. Two pairs with fatḥ and līn four. Four pairs with taqlīl and līn four. Six allows either inclination and either līn length. The medium *sawʾāt* wāw requires medium badal. | 171–182, 291–315, al-Wāfī on 182 and al-Qāḍī, *al-Budūr*, al-Baqarah |
| Pairing across a stop | Apply the restrictions to each connected passage after deriving the stop and fresh start. A pause can change the alternatives on a distant word. Its selected reading, length and weight stay fixed. The tests include 2:199 and 3:200. | *Al-Budūr* on *dhikran*, *maʾāb* and *ṣādiqīn* |
| *Āl-āna* at 10:51 and 10:91 | Apply the two alif choices together, including the effect on the earlier badal at 10:51. In isolation there are seven connected pairs in *al-Budūr* and two more under the four-count analysis. At the stop the second vowel becomes ʿāriḍ. See the [disputed combinations](RESIDUE-WARSH.md#choices-which-need-a-warning). | 174, 192–193, 226, *al-Budūr* on Yūnus, *Ghayth* pp. 292–296, *al-Nashr* I, pp. 357–358 |
| Matching hamzahs across words | Default to ibdāl even when the second vowel is written. The caller can select tashīl. The named combinations have separate choices. | 206–208 and al-Wāfī |
| Sākin root hamzah after hamzat al-waṣl | In connection the preceding vowel determines the substitute. At a fresh start the badal is fixed at two. Stopping farther into the word preserves that initial length. Check *uʾtumina* at 2:282. | 168, 174, 176, 214–215 |
| *Aw amina* at 7:97 | Keep naql to the originally sākin wāw. The next hamzah drops in connection. There is no long vowel on the conjunction. | 226, 692 |
| Rāʾ with a dropped yāʾ | Keep both weights with sukūn. Use heavy by default in *nuthur* and *al-jawār*, light in *yasr* and *fa-sri*. Rawm preserves the light reading. An independent kasrah keeps the rāʾ light, as at 67:18. | 355–358 for heavy, *al-Nashr* II, pp. 105 and 110–111 for light |
| Verse counting | Both fatḥ and taqlīl are supported at 20:86 and 53:28 under the preferred later Madinan count. The engine records the evidence for each. | *Al-Bayān* pp. 182–183, 233, *al-Budūr* pp. 207, 309, *Ghayth* pp. 389–390 and al-Najm |

The [public option table](docs/riwayat/warsh.md#options) gives names, values, defaults and local restrictions. The default badal is four, optional inclination is taqlīl, līn before hamzah is four and ordinary ʿāriḍ is six. These are implementation choices within the transmission.

## Points shared with Ḥafṣ

Ten points were settled for Ḥafṣ. Each has its own answer for Warsh, held in `test/warsh-shared-points.test.ts` and `test/warsh-stop-every-word.test.ts`.

| Point | Warsh | Source |
| --- | --- | --- |
| The Name is light after a dropped long ī and after tanwīn | Holds | 363, 495 |
| *Ittaqū*, *imshū*, *iqḍū*, *iʾtū* start with kasrah, *uttubiʿū* with ḍammah | Holds. *Iʾtū* then has two counts | al-Jazariyyah 100–101, 174 |
| *Yuḍlilhu* (6:39) has no article | Holds | *Tuḥfah* 24 |
| Lengths at a stop | The pronoun loses its link. *Ilā*, *ʿalā*, *huwa* and *hiya* end long. Tanwīn of fatḥah on a hamzah becomes an alif. *Shayʾ* and *sawʾ* keep the līn before hamzah, four or six, and never two | 158–159, 168, 179–181, *al-Nashr* I, p. 352 |
| *ʿAṣaw wa-kānū* merges | Holds | 276 |
| Inclination at 11:41 and softening at 41:44 | Different. *Mujrāhā* has ḍammah and taqlīl. *Aʿjamiyyun* has ibdāl or tashīl | 314, 757, *Ghayth* on Fuṣṣilat |
| No rawm or ishmām on tāʾ marbūṭah, the plural mīm or a passing vowel | Holds. The pronoun after ḍammah, kasrah, wāw or yāʾ has them only on the wider opinion | 373–375 |
| The note on open tāʾ stays off verbs | Holds. Nāfiʿ stops with tāʾ on every one, never with hāʾ | 376, 378–380 |
| Silences at 18:1, 36:52, 75:27 and 83:14 | None. Warsh joins them | al-Wāfī on 830 |
| Joining kasrah, root hāʾ, *hādhihi* | Holds | 370–373, Abū Shāmah, p. 105 |

## Coverage and evidence

- A count of whitespace fields containing Arabic base letters gives 77,427 words. The stop sweep compares remote annotations and checks the junction at each stop. No stop changes the selected reading, length or weight of a word on the other side of it. The letter ledger covers 677,618 letter records across the two separate modes. Since `ffea8af` 52 of them changed class, each for a reason in the table above.
- The corpus has 568 bare maqṣūrah endings dropped before a connecting hamzah within a verse. Six more drop across verse boundaries. Four further verse endings use full yāʾ. A true long ī after kasrah is a separate case.
- The start tests locate 16 aligned instances of hamzat al-waṣl followed by a sākin first-radical hamzah. The stop evidence tests check 1,075 plural stems and 74 cited vowel forms against the bundled independent text.
- [Alignment groups](docs/riwayat/alignment.md) preserve separate word and letter positions. Eight Warsh groups cover ten target words and 42 paired letters. In *yuʾdhī* at 33:53 the rule needs all four aligned positions before using the original hamzah. The Qālūn audit also exposes the three split conjunctions without importing their source vowels.
- `test/warsh-stop-start-classes.test.ts` checks three classes over the whole text: the last glide at a stop, the first vowel at a start, and a named source for every reading that has another beside it.
- `test/warsh-second-reading.test.ts` holds the findings of a separate reading of the sources, made without the engine’s output.
- All 31,180 Ḥafṣ records are identical to `riwayat/base` at `c571115`, which includes ghunna 0.2.0. So are the 77,881 stops inside its verses.
- The full run with all corpora and the numbered poem has 206 test files and 1,123 tests. None is skipped and none fails.

## Reproducing the checks

Run from a plain checkout. Fetch the corpora first, because tests which need them are skipped without them.

```sh
npm ci
node tools/riwayat/fetch.mjs
git worktree add ../hafs-base origin/riwayat/base
ln -s "$PWD/node_modules" ../hafs-base/node_modules
node --import tsx tools/riwayat/compare-hafs.ts ../hafs-base
npm run typecheck
npx vitest run --maxWorkers=3
```

One further test checks that cited line numbers exist in the poem. It runs when `GHUNNA_SOURCES` names a folder with a `poem.md` holding al-Shāṭibiyyah as numbered lines (`1: …`).

The stop, word-alignment and letter checks target defined classes. Their counts are regression checks. The underlying readings come from the source passages above. See [the remaining questions](RESIDUE-WARSH.md) before treating the output as teaching material.
