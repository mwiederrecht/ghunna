# Warsh integration review

The target is Warsh from Nāfiʿ through al-Azraq, using al-Shāṭibiyyah and the KFGQPC Warsh v10 edition. The caller provides that corpus. Verse references use its numbering. The [app guide](docs/warsh-safe-rules.md) explains how to display a performance. [Evidence limits](RESIDUE-WARSH.md) lists the flags and the sources behind them.

## Output changes

These are annotation counts across 6,214 verses with `WARSH_AZRAQ`. The comparison starts at the integration snapshot `a6832ad`. A result in `both` can contain two contexts in a single annotation.

| Mode | Before | After | Explanation |
| --- | ---: | ---: | --- |
| `continue` | 153,437 | 153,435 | Remove two projections of a merger. Replace one connecting-hamzah label with silence. |
| `stop` | 154,549 | 154,552 | Remove one incoming merger and restore four two-count lengths. |
| `both` | 161,391 | 161,393 | Remove two projections, replace one label and add four lengths. |

The counts follow from three changes to the default verse performances.

- At 20:11–12, *Ṭuwā* has no tanwīn for Nāfiʿ (872–873). Its alif sounds before wāw. Remove `idgham-bighunnah` on both sides in connection. Stopping at the end of 20:12 still includes its incoming junction, so the stop result there also loses that label.
- At 79:16–17, the same alif drops before hamzat al-waṣl (335–336). At 79:16 the final letter receives `silent` in connection. The connecting hamzah belongs to the next word. The stop restores the alif.
- At 87:1, 87:11, 92:15 and 92:17, the printed seat is a full yāʾ. The independently aligned word ends in maqṣūrah. With the following connecting hamzah the alif drops. At a stop add `madd-tabii` of two alongside the existing taqlīl (168–170, 306–308, 315, 335–336). These four vowels explain four new positional differences with the unchanged Ḥafṣ output.

## Readings and choices

| Class | Result | Source |
| --- | --- | --- |
| Badal, optional yāʾ-derived alif, līn before hamzah | Six global combinations. Two pairs with fatḥ and līn four. Four pairs with taqlīl and līn four. Six allows either inclination and either līn length. The medium *sawʾāt* wāw requires medium badal. | 171–182, 291–315, al-Wāfī on 182 and al-Qāḍī, *al-Budūr*, al-Baqarah |
| Pairing across a stop | Apply the restrictions to each connected passage after deriving the stop and fresh start. A pause can change the alternatives on a distant word. Its selected reading, length and weight stay fixed. The tests include 2:199 and 3:200. | *Al-Budūr* on *dhikran*, *maʾāb* and *ṣādiqīn* |
| *Āl-āna* at 10:51 and 10:91 | Apply the two alif choices together, including the effect on the earlier badal at 10:51. In isolation there are seven connected pairs in *al-Budūr* and two more under the four-count analysis. At the stop the second vowel becomes ʿāriḍ. See the [disputed combinations](RESIDUE-WARSH.md#choices-which-need-a-warning). | 174, 192–193, 226, *al-Budūr* on Yūnus, *Ghayth* pp. 292–296, *al-Nashr* I, pp. 357–358 |
| Matching hamzahs across words | Default to ibdāl even when the second vowel is written. The caller can select tashīl. The named combinations have separate choices. | 206–208 and al-Wāfī |
| Sākin root hamzah after hamzat al-waṣl | In connection the preceding vowel determines the substitute. At a fresh start the badal is fixed at two. Stopping farther into the word preserves that initial length. Check *uʾtumina* at 2:282. | 168, 174, 176, 214–215 |
| *Aw amina* at 7:97 | Keep naql to the originally sākin wāw. The next hamzah drops in connection. There is no long vowel on the conjunction. | 226, 692 |
| Rāʾ with omitted additional yāʾ | Keep both weights with sukūn. Use heavy by default at 54:16, 18, 21, 30, 37, 39 and light at 89:4. Rawm preserves the light reading. An independent kasrah keeps the rāʾ light, as at 67:18. | 355–358 and *al-Nashr* II, pp. 109–110 |
| Verse counting | Both fatḥ and taqlīl are supported at 20:86 and 53:28 under the preferred later Madinan count. The engine records the evidence for each. | *Al-Bayān* pp. 182–183, 233, *al-Budūr* pp. 207, 309, *Ghayth* pp. 389–390 and al-Najm |

The [public option table](docs/riwayat/warsh.md#options) gives names, values, defaults and local restrictions. The default badal is four, optional inclination is taqlīl, līn before hamzah is four and ordinary ʿāriḍ is six. These are implementation choices within the transmission.

## Coverage and evidence

- A count of whitespace fields containing Arabic base letters gives 77,427 words. The stop sweep compares remote annotations and checks the junction at each stop. The letter ledger covers 677,618 letter records across the two separate modes. Reversing just seven corrected classifications reproduces the earlier ledger digest.
- The corpus has 568 bare maqṣūrah endings dropped before a connecting hamzah within a verse. Six more drop across verse boundaries. Four further verse endings use full yāʾ. A true long ī after kasrah is a separate case.
- The start tests locate 16 aligned instances of hamzat al-waṣl followed by a sākin first-radical hamzah. The stop evidence tests check 1,075 plural stems and 74 cited vowel forms against the bundled independent text.
- [Alignment groups](docs/riwayat/alignment.md) preserve separate word and letter positions. Eight Warsh groups cover ten target words and 42 paired letters. In *yuʾdhī* at 33:53 the rule needs all four aligned positions before using the original hamzah. The Qālūn audit also exposes the three split conjunctions without importing their source vowels.
- The 31,180 saved Ḥafṣ records match. A second comparison against `riwayat/warsh` at `27f87e3` checks 31,180 serialized results including a stop on word zero. It found zero changes.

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
