# Shuʿbah ʿan ʿĀṣim via al-Shāṭibiyyah

Its status is in one place for all seven recitations: [what was compared, and with what](README.md#status). No qualified reader has reviewed the output.

The engine marks an entry `flagged` where the sources disagree on it. `certain`
says that the sources used here settle it.

The input is the KFGQPC text of Shuʿbah (v08), in the Kūfan verse count. The
caller supplies it, it is not part of the package: see [the text](README.md#the-text). Ranges are half-open
Unicode codepoint offsets into the returned verse text.

```ts
import { annotateVerse, loadRiwayahCorpus, SHUBAH } from "ghunna";

const corpus = loadRiwayahCorpus(yourKfgqpcJson);
const result = annotateVerse(6, 77, { riwayah: SHUBAH, corpus, mode: "both" });
```

`mode` is `continue` (the default), `stop` or `both`. `stopAt` stops after a
zero-based word, and the next word then starts afresh. `startFresh` starts the
first word afresh. In `both`, an entry limited to one state has `appliesIn`,
and one with different details in the two has them in `contexts`.

## What differs from Ḥafṣ

Line numbers are those of al-Shāṭibiyyah, read with al-Wāfī and compared with
al-Taysīr and al-Nashr. The tables and rules are described in
[`src/riwayat/shubah`](../../src/riwayat/shubah/README.md).

- **Words.** 368 rows give the words he reads in another form, each with its
  lines and all its places, 518 in all (159 to 223, 418, 429, 445 to 1120).
- **Inclination**, always full: *raʾā*; *ramā* 8:17, *hār* 9:109, *aʿmā* twice
  in 17:72, *naʾā* 17:83, *rāna* 83:14; *adrā* with a pronoun; *suwan* 20:58
  and *sudan* 75:36 at a stop; the opening letters rāʾ, ṭāʾ, yāʾ, hāʾ and ḥāʾ
  (309 to 323, 646 to 649, 738 to 740, 875). *Majrāhā* is open and has ḍammah.
- **Mergers**: dhāl into tāʾ in *akhadhtu* and *ittakhadhtu* (283), the nūn
  of *yā sīn* and *nūn* into wāw (281).
- **No light pause** at 18:1, 36:52, 75:27 and 83:14 (830, 831).
- **Hamzah**: both are sounded in *aʾaʿjamī* 41:44, *aʾan kāna* 68:14,
  *aʾāmantum*, *aʾinnakum* 7:81 and 29:28, *aʾinna* 7:113 and 56:66. The first
  of *luʾluʾ* and that of *muʾṣadah* become wāw (223, 1114).
- **Yāʾ**: he opens 2:124, 61:6 and 43:68, and keeps 32 still that Ḥafṣ opens
  (387 to 419). *Ātāni* 27:36 has no yāʾ, joined or stopped (429).
- **Alifs**: *al-ẓunūnā*, *al-rasūlā* and *al-sabīlā* in al-Aḥzāb are long in
  connection as well (969). *Salāsilan* and *qawārīran* twice have tanwīn, and
  an alif at a stop (1093 to 1095).

Madd before a hamzah is four counts, in one word and in two (168 to 170; the
two ranks by which al-Shāṭibī taught). Al-Taysīr puts ʿĀṣim one step above
Ibn ʿĀmir, which others measure as five; this is not offered.

## Options

Write `{ ...SHUBAH, option: value }`. The first value is the default. Any
other parameter of the package is refused with the reason, since he has one
way there or the choice belongs to another recitation.

| Parameter | Values | Where, and who |
| --- | --- | --- |
| `nimma` | `ikhtilas`, `sukun` | *niʿimmā* 2:271, 4:58 (536). Al-Taysīr has both and prefers the first. |
| `annaha` | `kasr`, `fath` | *innahā* 6:109 (658). |
| `bais` | `bayas`, `bais` | *bayʾasin* 7:165 (704, 705). |
| `ladunni` | `ishmam`, `ikhtilas` | *ladnī* 18:76 (847). The second is not in the poem and is flagged: al-Nashr II, 313–314, Ghayth al-Nafʿ. |
| `atuni` | `wasl`, `qat` | *qāla ʾtūnī* 18:96, the second of the verse (856). |
| `munshaat` | `kasr`, `fath` | *al-munshiʾāt* 55:24 (1053, 1054). |
| `unshuzu` | `damm`, `kasr` | *unshuzū*, twice in 58:11, always together (1066). |
| `interrogativeWasl` | `ibdal`, `tashil` | *āldhakarayn*, *āllāhu*, *āl-āna* (192 to 194). |
| `taamanna` | `ishmam`, `ikhtilas` | 12:11 (773, 774). |
| `nakhluqkum` | `complete`, `partial` | 77:20 (139, 140). |
| `maliyahHa` | `sakt`, `idgham` | *māliyah halaka* 69:28, joined (276). |
| `raFirq` | `tarqiq`, `tafkhim` | 26:63 (351). |
| `raMisrStop` | `tafkhim`, `tarqiq` | *Miṣr* at a stop (al-Nashr, chapter on rāʾ). |
| `raQitrStop` | `tarqiq`, `tafkhim` | *al-qiṭr* 34:12 at a stop. |
| `raZaidahStop` | `tarqiq`, `tafkhim` | *yasr* 89:4 and *asr* at a stop. Al-Nashr II, 110–111 prefers the light one in *yasr*; by the wording of the poem (355) both are heavy. |
| `fawatihAyn` | 6, 4 | ʿayn in 19:1 and 42:2 (177). |
| `openingMimNaql` | 6, 2 | The mīm of 3:1 joined to the Name (177). |
| `maddArid` | 6, 4, 2 | A long vowel before a letter that is still at a stop (176). |
| `maddLinStop` | 6, 4, `qasr` | *Khawf*, *bayt* at a stop (180, 181). |
| `maddMuttasilStop` | 6, 4 | *Al-samāʾ* at a stop. Without a choice it is 6 beside a lengthened `maddArid` and 4 beside `maddArid` 2. |
| `stopVowel` | `sukun`, `rawm`, `ishmam` | 365 to 373. A letter that does not allow the choice has sukūn. |
| `stopHaKinayah` | `restricted`, `allow-all` | rawm and ishmām on the pronoun hāʾ (374, 375). |
| `beforeBaraa` | `waqf`, `sakt`, `wasl` | From al-Anfāl to al-Tawbah, without basmalah (105). |

The two words of 58:11 go together. Six on a final hamzah (`maddMuttasilStop`)
counts the passing sukūn as a cause, so it is refused beside `maddArid` 2
(al-Nashr I, 360, 361). The same passage pairs four there with 2. No other
choice is tied to another.

Between two other sūrahs he reads the basmalah (100, 107). Give `basmalah: {
text, afterSurah, afterBasmalah }` for its three ways: stop and stop, stop and
join, join and join. To join the end of the sūrah and then stop on the
basmalah is refused, as the poem does.

## At a stop

- Rawm and ishmām belong to a vowel of the word's own. Tāʾ marbūṭah, the plural
  mīm (*yudrikkumu* 4:78 and *hāʾumu* 69:19 too) and a vowel that only joins
  have sukūn alone (373).
- The pronoun hāʾ after ḍammah, kasrah, wāw or yāʾ is in dispute (374, 375):
  `stopHaKinayah`. That goes by his own reading: *ladnihī* 18:2, *ansānīhi*
  18:63, *ʿalayhi* 48:10. *Hādhihi* is treated like the pronoun (Abū Shāma on
  158). The five words with a still hāʾ (160, 161) have sukūn alone, and a hāʾ
  of the root has every way (370).
- Every open tāʾ stays a tāʾ (376, 378). Besides the words that all read alike,
  these are *kalimat*, *ghayābat* 12:10 and 12:15, *āyatun* 29:50 and
  *thamaratin* 41:47, singulars in his reading (al-Nashr II, 129–130;
  al-Jazariyyah 99).
- The four silences are Ḥafṣ's alone (830, 831): he joins at 18:1, 36:52,
  75:27 and 83:14. *Mujrāhā* 11:41 is open (311, 757), and both hamzahs of
  41:44 sound (185).

## Decided against, or open

- *Raʾā* before a still letter (6:77, 6:78, 16:85, 16:86, 18:53, 33:22): only
  the rāʾ is inclined. The poem (648) also reports the hamzah for him, and
  al-Dānī says in al-Taysīr that he read it so. Al-Nashr II, 46–47 and al-Wāfī
  hold that this is not from the road of either book.
- *Suwan* and *sudan* at a stop: inclined, as the poem has it. The Iraqis have
  them open (al-Nashr II, 43). The same holds for *adrāka* outside Yūnus (al-Nashr
  II, 41).
- *Ladnihī* 18:2: whether the lips are rounded after the still dāl (Makkī,
  al-Dānī, by Ghayth al-Nafʿ) or with it (al-Jaʿbarī, preferred by al-Wāfī) is
  not decided here. The entry says only that they are.

Where al-Wāfī's printed text contradicts itself the poem and al-Taysīr decide:
44:26 *maqām* has fatḥah for all (al-Nashr II, 371), 17:68 *yakhsifa* has yāʾ
for him (825), and *ayaʾmurukum* in 3:80 has ḍammah (Ghayth al-Nafʿ).

## Known limits

- With the default options no entry is `flagged`. The disputes above are told on
  this page and in the entry, not by a flag.
- Five counts for the madd before a hamzah are refused (`RangeError`).
- *Raʾā* before a still letter is given with the rāʾ alone inclined, and the other
  report is not offered.
- *Ladnihī* 18:2 has one entry for the lips and does not say when they are rounded.
- The [limits that all seven share](README.md#limits-that-all-seven-share).

## How it is checked

The word tables derive the whole printed text of Shuʿbah from that of Ḥafṣ,
with nothing left over on either side. The signs of the print select nothing:
`test/shubah-print.test.ts` compares every class of them with the output and
names the cause of each difference. `tools/riwayat/shubah-audit.ts` reads each
verse joined and stopped, with a stop on every word and a start on every word.
