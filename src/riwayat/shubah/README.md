# Shuʿbah from ʿĀṣim, by al-Shāṭibiyyah

What Shuʿbah reads differently from Ḥafṣ, as word forms and rules. No sign of
a printed muṣḥaf chooses a rule.

| Subject | Module | Lines |
| --- | --- | --- |
| Words of the farsh, in the order of the poem | `farsh.ts` | 445 to 1120 |
| Pronoun hāʾ, two hamzahs, *luʾluʾ*, two yāʾs | `general-words.ts` | 159 to 162, 185 to 190, 223, 418, 429 |
| Inclination | `inclination.ts` | 309 to 323, 646 to 649, 738 to 740, 875 |
| Mergers of a still letter | `mergers.ts` | 255 to 285, 831 |
| Possessive and extra yāʾ, letter B | `../common/ya-tables.ts` | 387 to 441 |

| The tables laid on the printed letters | `reading.ts` | |
| Order of the passes, options, refusals | `engine.ts` | |

A row of `word-readings.ts` holds the form of Ḥafṣ, the form or forms of
Shuʿbah with the preferred one first, the poem lines and every place (Kūfan
count, words from 0). Words he shares with Ḥafṣ have no row. Where there are
two forms, `choice` names the parameter and `ways` its values.

## What the core gives, and what this folder asks of it

The shared core reads the other words, and gives madd, stops, the pronoun
hāʾ, plural mīm, the letters in dispute and the basmalah. Four things in it
were added for this recitation: a place for each word of a text in the Kūfan
count, the label `farsh` for a word with two ways (`word-choices.ts`), a long
ū for *huwa* and *yaʿfuwa* at a stop (`longWawAtStop`, given only to profiles
that ask for it), and both weights of rāʾ in *yasr* and *asr* for those who
never sound their yāʾ. The user's page is `docs/riwayat/shubah.md`.

## What a stop and a following still letter do

- *raʾā*: rāʾ and hamzah inclined, joined and stopped. Before a still letter
  the alif is gone: only the rāʾ is inclined. A stop brings the word back
  whole (649). In *raʾāka lladhīna* the pronoun stands between, so nothing
  is lost.
- *suwan* (20:58), *sudan* (75:36): inclined at a stop only. The tanwīn takes
  the alif away in connection.
- *hār*, *rāna*, *ramā*, *aʿmā* (17:72 twice), *naʾā* (17:83), *adrāka*:
  the same in both. The sukūn of a stop does not undo the inclination (334).
- *yuʾaddih*, *nuʾtih*, *nuwallih*, *nuṣlih*, *yattaqih*: a still hāʾ in both.
  *fīhi muhānan*: short kasra, no link.
- *ladnihī* (18:2): the kasra of the hāʾ is linked with a long yāʾ in
  connection. A stop drops it.
- *ladnī* (18:76), *iʾtūnī* (18:96): a fresh start on *iʾtūnī* begins with a
  connecting hamzah and a long yāʾ, *ītūnī*. Before it, *radman* takes a
  kasra on its tanwīn, and *qāla* keeps its fatḥa.
- A connecting hamzah starts with ḍamma in *ustuḥiqqa*, *ustukhlifa*,
  *udkhulū* (40:46) and *unshuzū*, with kasra in the second way *inshizū*.
- *yā ʿibādiya* (43:68): open yāʾ joined, long yāʾ at a stop (al-Taysīr).
  *ātāni* (27:36): no yāʾ in either.
- *al-ẓunūnā*, *al-rasūlā*, *al-sabīlā*: the alif sounds in both.
  *salāsilan*, *qawārīran* twice: tanwīn joined, alif at a stop.
- The nūn of *yā sīn* and *nūn* merges into the wāw after it with ghunnah
  (281). A stop on the letters keeps it clear.
- No light pause at 18:1, 36:52, 75:27 and 83:14: *man rāqin* and *bal rāna*
  merge.

Madd before hamzah is 4, joined or separate. All hamzahs are sounded in full.
Between surahs the basmalah has its three ways; before al-Tawbah there is
none.

## Where two ways are read

| Place | First | Second | Who |
| --- | --- | --- | --- |
| 2:271, 4:58 *niʿimmā* | shortened kasra | still ʿayn | al-Taysīr, al-Nashr II 235 |
| 6:109 *innahā* | kasra | fatḥa | poem, al-Wāfī; the Iraqis have only fatḥa (al-Nashr II 261) |
| 7:165 *bayʾasin* | *bayʾas* | *baʾīs* | poem, al-Taysīr; al-Wāfī counts them the other way |
| 18:76 *ladnī* | still dāl, rounded lips | shortened ḍamma | the second from al-Nashr II 313 and al-Ghayth, not in the poem |
| 18:96 *qāla ʾtūnī* | still hamzah | *ātūnī* | al-Taysīr |
| 55:24 *al-munshiʾāt* | kasra | fatḥa | al-Taysīr |
| 58:11 *unshuzū* | ḍamma | kasra | al-Nashr II 385 |

Only one way, where another is reported: *raʾā* before a still letter with
the hamzah inclined too is in the poem (648) and in al-Taysīr as something
al-Dānī had read. Al-Nashr II 46 to 47 and al-Wāfī exclude it for this road.
*Suwan* and *sudan* open at a stop, and *adrāka* open outside Yūnus, are the
way of the Iraqis (al-Nashr II 41, 43), not of the poem. *Ḍaʿf* in al-Rūm has
only fatḥa for him (723); Ḥafṣ has two ways.

## How it is proved

`test/shubah-proof.test.ts` takes the Ḥafṣ text of the King Fahd Complex,
applies only these tables and rules, and compares with the printed text of
Shuʿbah: all 77,432 words, the inclined letters and the merged first letters.
Nothing is left over, and no place of a row is idle except 6:109, where the
print follows the second way. It also prints the second way in 58:11, and a
sukūn in *niʿimmā*. `test/shubah-tables.test.ts` answers for each line 445 to
1120 and checks the words that change wherever they occur. The corpus files
are not in the repository: `npm run riwayat:fetch`. Without them these tests
are skipped.
