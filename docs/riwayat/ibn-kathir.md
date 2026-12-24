# Ibn Kathīr through al-Bazzī and Qunbul, by al-Shāṭibiyyah

Its status is in one place for all seven recitations: [what was compared, and with what](README.md#status). No qualified reader has reviewed the output.

Two parameter sets, `BAZZI` and `QUNBUL`, run on the
[shared core](architecture.md). The caller supplies the KFGQPC text of
al-Bazzī (v07) or Qunbul (v07), which is not part of the package: see
[the text](README.md#the-text). Verses are
numbered as in those prints, in the Meccan count (6,220 verses).

```ts
import { annotateVerse, BAZZI, loadRiwayahCorpus } from "ghunna";

const corpus = loadRiwayahCorpus(yourKfgqpcJson);
const result = annotateVerse(80, 10, { riwayah: BAZZI, corpus, mode: "both" });
const other = annotateVerse(33, 4, { riwayah: { ...BAZZI, allaiWasl: "tashil-4" }, corpus, stopAt: 11 });
```

`mode`, `stopAt`, `startFresh`, `appliesIn` and `contexts` work as for
[Warsh](warsh.md). A range counts Unicode codepoints of the returned text.
Where two ways are transmitted, `wajh.options` names them with the preferred
one first, and `wajh.selected` is the one read.

The printed signs never choose a reading. The engine finds the place of each
word in the Kūfan count and takes its reading from tables with the lines of
the poem. The print only lends the letters their places in the text.

## What he reads

The numbers are lines of al-Shāṭibiyyah, explained by al-Wāfī.

- **Links.** The plural mīm has a wāw before every letter with a vowel (111).
  The hāʾ of the pronoun is linked after a sākin letter too (158–159). Before
  a hamzah both links are a separated madd of two counts.
- **Lengths.** Separated madd two, connected four, fixed six (168–176). A
  long vowel after a hamzah has two (171).
- **Two hamzahs in one word.** The second is softened, with no alif between
  them (183–200). Qunbul joins Firʿawnu and al-nushūru to a wāw in place of
  the first at 7:122 and 67:17 (189–191, 1076).
- **Two hamzahs across words.** With one vowel, al-Bazzī drops the first of
  two fatḥahs and softens the first of two kasrahs or ḍammahs. Qunbul softens
  the second or makes it a long vowel (202–208). With two vowels the second
  changes for both (209–212).
- **Al-Bazzī's doubled tāʾ.** Thirty-one verbs begin with a doubled tāʾ when
  joined; a long vowel before it has six counts (526–535).
- **Yāʾ.** The possessive yāʾ (387–419) and the added yāʾ, which he reads
  joined and at a stop (420–441).
- **Stops.** Hāʾ on the feminine tāʾ written open (378–380); for al-Bazzī an
  added hāʾ on fīma, mimma, ʿamma, lima and bima (386); yāʾ on hādin, wālin,
  wāqin and bāqin (794).
- **Word readings.** 445–1120, one table for both transmitters. The reading
  is in the sounds; a word reading alone has no entry of its own.
- No imālah, no general merger of vowelled letters, no sakt but the light
  pause at 69:28.

## Options

Build a set with `{ ...BAZZI, option: value }`. The first value is the
default. A dash means that the transmitter has no such choice. A value he does
not have is refused, with the reason and the line.

| Option | al-Bazzī | Qunbul | Where, and source |
| --- | --- | --- | --- |
| `maddMuttasilStop` | 6, 4 | 6, 4 | Stop on a final hamzah (168, 176); left out: 4 with `maddArid` 2, else 6 |
| `maddArid` | 6, 4, 2 | 6, 4, 2 | Before the sukūn of a stop (176) |
| `maddLinStop` | 6, 4, `qasr` | 6, 4, `qasr` | Līn at a stop (179–182); left out: as `maddArid` |
| `fawatihAyn` | 6, 4 | 6, 4 | The letter ʿayn at 19:1 and 42:1 (177) |
| `openingMimNaql` | 6, 2 | 6, 2 | Mīm before the divine Name at 3:1 (177) |
| `doubledNunLin` | 6, 4, 2 | 6, 4, 2 | 28:27 *hātaynni*, 41:28 *alladhaynni* (177, 593) |
| `interrogativeWasl` | `ibdal`, `tashil` | `ibdal`, `tashil` | *āl-dhakarayni*, *āllāhu*, *āl-āna* (192–194) |
| `maddBeforeChangedHamza` | 2 or 4 | — | Left out: 2 before a dropped hamzah, 4 before a softened one (208) |
| `suiIlla` | `ibdal-idgham`, `tashil` | — | 12:53 (204–205) |
| `doubleHamzaWords` | — | `tashil`, `ibdal` | Two hamzahs with one vowel (206) |
| `sameHamzaMovingSakin` | — | 6, 2 | With `ibdal`, at 33:32 (206–207) |
| `jaaAlHamza` | — | `tashil`, `ibdal-2`, `ibdal-6` | 15:61, 54:41 (206–207) |
| `differentHamzaDammKasr` | `ibdal`, `tashil` | `ibdal`, `tashil` | Ḍammah then kasrah (211–212) |
| `allaiWasl` | `ibdal-6`, `tashil-4`, `tashil-2` | — | *al-lāʾī* joined (965–966) |
| `allaiStop` | `ibdal-6`, `rawm-tashil-4`, `rawm-tashil-2` | — | *al-lāʾī* at a stop |
| `allaiYaisna` | `izhar`, `idgham` | — | 65:4, with `ibdal-6` (131) |
| `laanatakum` | `tashil`, `tahqiq` | — | 2:218 (509) |
| `laQasam` | `hadhf`, `ithbat` | — | 10:16, 75:1 (744) |
| `yayas` | `ibdal`, `tahqiq` | — | Five words in Yūsuf and al-Raʿd (782) |
| `suqHamza` | — | `hamz`, `hamz-waw` | 38:32, 48:29 (938) |
| `raahuAlaq` | — | `qasr`, `madd` | 96:7 (1115) |
| `waliyaDin` | `sukun`, `fath` | — | 109:6 (415) |
| `irkab` | `izhar`, `idgham` | — | 11:42 (284–285) |
| `maliyahHa` | `sakt`, `idgham` | `sakt`, `idgham` | 69:28 (276) |
| `nakhluqkum` | `complete`, `partial` | `complete`, `partial` | 77:20 (139–140) |
| `taamanna` | `ishmam`, `ikhtilas` | `ishmam`, `ikhtilas` | 12:11 (773–774) |
| `interrogativeMaStop` | `ha`, `no-ha` | — | *fīma* and its like (386) |
| `yunadiStop` | `ithbat`, `hadhf` | `ithbat`, `hadhf` | 50:41 (1045) |
| `wadiStop` | — | `ithbat`, `hadhf` | 89:9 (427) |
| `salsilaStop` | `qasr`, `madd` | — | 76:4 (1093–1094) |
| `raFirq` | `tarqiq`, `tafkhim` | `tarqiq`, `tafkhim` | 26:63 (350–351) |
| `raMisrStop` | `tafkhim`, `tarqiq` | `tafkhim`, `tarqiq` | Stop on *Miṣr* (355–357) |
| `raQitrStop` | `tarqiq`, `tafkhim` | `tarqiq`, `tafkhim` | Stop on *al-qiṭr*, 34:12 |
| `startOnNaqlArticle` | `hamzat-wasl`, `lam` | the same | A start on *al-ismu*, 49:11 (al-Nashr 1:416) |
| `raZaidahStop` | `tarqiq`, `tafkhim` | `tarqiq`, `tafkhim` | Stop on *fa-sri* (al-Nashr 2:111) |
| `stopVowel` | `sukun`, `rawm`, `ishmam` | the same | Where the vowel allows it (365–373) |
| `stopHaKinayah` | `restricted`, `allow-all` | the same | Hāʾ of the pronoun (374–375) |
| `beforeBaraa` | `waqf`, `sakt`, `wasl` | the same | Before Barāʾah (105–107) |

One value only: `maddMunfasil` 2, `maddMuttasil` 4, `maddLazim` 6,
`maddBadal` 2, `mimJam` `sila`, `feminineOpenTaStop` `ha`, `surahBoundary`
`basmalah`, `noonYasin`, `noonQalam`, `saadDhikr` and `yalhath` `izhar`.

**Which go together.** The soft letter at a stop is never longer than the
passing madd: `maddLinStop` 6 only with `maddArid` 6, 4 with 6 or 4 (al-Nashr
1:349–350). A longer one is refused. So is `maddMuttasilStop` 6 with `maddArid`
2 (al-Nashr 1:360). `maddBeforeChangedHamza` holds for all of al-Bazzī's
changed hamzahs at once, and never lengthens the separated madd before them
(al-Wāfī on 208; Ghayth al-Nafʿ 1:67–68 on 2:30). The six counts of `ibdal-6`
and the four or two of `tashil` belong to their hamzah and cannot be mixed,
so each is one value. `sameHamzaMovingSakin` needs `doubleHamzaWords:
"ibdal"`. The other options are independent.

**Between sūrahs** the basmalah is read, also from al-Nās to al-Fātiḥah
(100–102). `basmalah: { text, afterSurah, afterBasmalah }` gives the three
allowed ways: stop and stop, stop and join, join and join. Joining the sūrah
to the basmalah and stopping there is refused (107).

## Where the sources differ

- **65:4, the sākin yāʾ before yaʾisna.** The clear yāʾ is the way of al-Dānī
  and al-Shāṭibī, given for Abū ʿAmr and by analogy for al-Bazzī. The merged
  one is the way of Ibn al-Bādhish and Abū Shāmah. Al-Nashr 1:284–285 takes
  both, and al-Wāfī on 131 accepts both. Ghayth al-Nafʿ 1:590 follows the clear
  one. Both are offered, the clear one first, and each entry says whose it is.
- **The length before a dropped hamzah.** Al-Wāfī prefers two counts,
  al-Taysīr 1:33–34 four. Both are offered, two first.
- **The līn before the doubled nūn.** Al-Wāfī has six and four. Ghayth
  1:453 adds two and calls it the way of the majority; al-Nashr 1:349 has all
  three. All are offered, six first.
- **3:143 and 56:65.** The poem reports a doubled tāʾ for al-Bazzī (535).
  Al-Wāfī puts it outside this road, so the tāʾ is single.
- **12:12.** The poem reports a yāʾ for Qunbul in *nartaʿi* (441). Al-Wāfī puts
  it outside this road, so it is left out.
- **28:78 ʿindī.** The poem gives Ibn Kathīr both ways (399). Al-Wāfī gives al-Bazzī
  the sukūn and Qunbul the fatḥah.
- **The stop on hādhihi.** Abū Shāmah (1:105) lets its hāʾ follow that of the
  pronoun. He says so of the link, and no source here names the word at a stop.
  It goes with the pronoun there too: no rawm first, and `allow-all` permits it
  (374–375).
- **The linked plural mīm at a stop.** It has neither rawm nor ishmām (373;
  al-Wāfī says it of those who link it; al-Nashr 2:122). Makkī allowed both, and
  al-Dānī and al-Nashr reject that, so it is not offered.
- **59:4 yushāqqi.** Its kasrah comes from two sākins that meet, but the merged
  qāf stays at the stop. Abū Shāmah (1:271) gives it rawm, and so does the entry.
- **The takbīr** at the end of the Qurʾan (1126–1133) is a choice of the
  session and stands in no entry.

## Known limits

- With the default options no entry is `flagged`. The disputes above are told on
  this page and in the entry, not by a flag.
- The takbīr has no entry.
- 3:143 and 56:65 have a single tāʾ for al-Bazzī, 12:12 has no yāʾ for Qunbul and
  28:78 has one way for each. The other report is not offered as an option.
- A word reading alone has no entry of its own: the reading is in the sounds.
- The [limits that all seven share](README.md#limits-that-all-seven-share).

## Slips of the printed text

`annotateVerse` shows and annotates these words mended, so the ranges count in
the text it returns. The mending applies only where the edition holds the slip.

| Place | Edition | Printed | Shown | Why |
| --- | --- | --- | --- | --- |
| 4:135 | Qunbul | kasrah on the still nūn, fatḥah on the zāy | *unzila* | 610 |
| 10:16 | Qunbul | alif without the sign of silence | the sign added | 744 |
| 20:70 | Qunbul | the dot of a softened second hamzah | one hamzah | 190 |
| 81:24 | both | ḍād and ẓāʾ together | ẓāʾ | 1104 |

## How it is checked

With the KFGQPC files present, `npx vitest run test/ibn-kathir` runs over the
whole text of both transmitters:

- the tables against both prints, word by word;
- the output against the printed signs, class by class, with every difference
  explained in the test (maddah, vowels, links, nūn, tanwīn, mīm, merged
  letters, changed hamzahs);
- one rule on every still nūn, tanwīn and mīm, one length on every long vowel,
  and explanations that agree with the sound;
- every table row that names a place, which must change the output at its word
  when it is taken away;
- a second reading, written from the books before the library was asked.
