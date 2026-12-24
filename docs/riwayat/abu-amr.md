# Abū ʿAmr al-Baṣrī through al-Dūrī and al-Sūsī, via al-Shāṭibiyyah

Its status is in one place for all seven recitations: [what was compared, and with what](README.md#status). No qualified reader has reviewed the output.

Two parameter sets, `DURI_ABU_AMR` and `SUSI`, run on the
[shared recitation core](architecture.md). Every word of both printed texts
gets a reading. The points on which the sources part are listed below, and
their entries are `flagged`.

The caller supplies the KFGQPC text (al-Dūrī v09, al-Sūsī v09): it is not part
of the package, see [the text](README.md#the-text). Both editions
number 6,217 verses, the first count of al-Madīnah. Ranges are half-open Unicode
codepoint offsets into the returned verse text.

```ts
import { annotateVerse, loadRiwayahCorpus, DURI_ABU_AMR, SUSI } from "ghunna";

const corpus = loadRiwayahCorpus(yourKfgqpcJson);
annotateVerse(2, 5, { riwayah: DURI_ABU_AMR, corpus, mode: "both" });
annotateVerse(2, 29, { riwayah: { ...SUSI, maddArid: 6 }, corpus, stopAt: 1 });
```

`mode` is `continue`, `stop` or `both`. `stopAt` stops after a zero-based word,
and the next word is then a fresh start. `startFresh` starts the first word
afresh. The alignment needs the complete corpus.

## How a word is read

The aligned lexical word says which word stands there. The tables in
`src/riwayat/abu-amr` say how Abū ʿAmr sounds it, each row with its lines of
al-Shāṭibiyyah read with al-Wāfī. Those sounds are written on the bare printed
letters. No vowel, dot, circle, maddah or zero of the print selects a reading.
The tests compare the outcome with the printed signs afterwards.

Al-Sūsī's print leaves out the vowel of a letter that merges and writes *awa*
and *lam* apart. Neither is used.

## Rules covered

Numbers are lines of [al-Shāṭibiyyah](../sources/shatibiyyah.md).

- **Madd:** al-Dūrī reads the separated madd with two or four counts, al-Sūsī
  with two; connected four, lāzim six (168–170). Hā antum is never longer than
  the separated madd: 2 beside 2, and 4 or 2 beside 4 (559–562; al-Ghayth on Āl
  ʿImrān 66).
- **The great merger:** al-Sūsī's, by the rule and the named words (116–157).
  Al-Dūrī shares only *bayyata ṭāʾifatun* (602). The long vowel before the
  merged letter has 2, 4 or 6. After a sound sākin the shortened vowel stands
  first (156–157).
- **Small mergers:** *idh*, *qad*, the feminine tāʾ, *hal tarā*, bāʾ into fāʾ,
  rāʾ into lām, and the named words (255–285). Yā Sīn and Nūn stay clear.
- **Hamzah:** the second of two in a word is softened, with an alif before it,
  without one in *aʾimmah* and the words of three hamzahs, and with both ways
  before ḍammah (183–201). Across two words the first of a like pair drops, and
  the second of an unlike pair is softened or replaced (202–213). Al-Sūsī
  replaces the sākin hamzah, apart from the named words (214–221).
- **Yāʾ:** the possessive yāʾ (387–419) and the added yāʾ, sounded in
  connection and dropped at a stop (420–441).
- **Hāʾ and mīm:** six words with a sākin hāʾ (160–167). The plural mīm is
  sākin, and before a connecting hamzah has kasrah after a hāʾ with kasrah,
  otherwise ḍammah (111–115).
- **Inclination:** full after rāʾ and before a final rāʾ with kasrah, slight on
  *fuʿlā* and the verse ends of eleven sūrahs, *al-nās* with kasrah for al-Dūrī
  only (291–338, 646–649, 738–741).
- **Stops:** hāʾ on the feminine written with an open tāʾ, also in *ghayābat*,
  *bayyinat* (35:40) and *thamarat* (41:46), which he reads in the singular; the
  yāʾ of *ka-ayyin*; the alif of the three *ayyuha* (376–386); *ḥāsha*
  without its last alif (al-Taysīr on Yūsuf). A hāʾ of the root, as in
  *wujūh*, has rawm and ishmām like any other letter.
- **Rāʾ:** merged whole into a rāʾ it has no weight of its own, for only the
  second one sounds (118). With rawm it is weighed by what is left of its vowel.
- **Sūrahs:** a pause without breath, a direct join, or the basmalah in its
  three ways; before Barāʾah a stop, a pause or a join (100–107).

## Options

`{ ...DURI_ABU_AMR, option: value }`. The bold value is the default. Unless a
row names one transmitter it holds for both. An unknown value or option is
refused.

| Parameter | Values | Scope and source |
| --- | --- | --- |
| `maddMunfasil` | **2**, 4 | Al-Dūrī; al-Sūsī has 2 only (168–170). |
| `haAntum` | 2 beside 2; **4** or 2 beside 4 | *Hā antum*, al-Dūrī (559–562). |
| `maddBeforeChangedHamza` | 2, 4 | The alif before a dropped hamzah, **2** first, and before the softened hamzah of *al-lāʾī*, **4** first (208). |
| `differentHamzaDammKasr` | **`tashil`**, `ibdal` | *yashāʾu ilā* (209–212). |
| `dammaHamzaFasl` | **`no-fasl`**, `fasl` | *aʾunabbiʾukum*, *aʾunzila*, *aʾulqiya* (200). |
| `interrogativeWasl` | **`ibdal`**, `tashil` | *āl-dhakarayn*, *āllāhu*, *āl-āna*, *āl-siḥr*: an alif of six, or softened with no long vowel (192–194, 751). |
| `allai` | **`ibdal`**, `tashil` | *al-lāʾī* (965–966). |
| `laiYaisna` | **`izhar`**, `idgham` | Its yāʾ before *yaʾisna* (131). |
| `ulaStart` | **`original`**, `wasl-naql`, `lam-naql` | Starting on *al-ūlā* after *ʿādan* (230–233). |
| `yardahuHa` | **`sukun`**, `sila` | *yarḍahu*, al-Dūrī (164). |
| `barikum` | **`sukun`**, `ikhtilas` | *bāriʾkum*, *yaʾmurkum* and their family, al-Dūrī (454–455). |
| `nimma` | **`ikhtilas`**, `sukun` | *niʿimmā* (536). |
| `taamanna` | **`ishmam`**, `ikhtilas` | *taʾmannā* (773–774). |
| `bushraya` | **`fath`**, `imala`, `taqlil` | *yā bushrāya* (775–776). |
| `raBeforeSakin` | **`imala`**, `fath` | The rāʾ of *narā llāha*, *al-qurā llatī*, al-Sūsī (335). |
| `jalalahAfterImala` | **`tafkhim`**, `tarqiq` | The Name after that inclined rāʾ, al-Sūsī (335). |
| `raLam` | **`idgham`**, `izhar` | *yaghfir lakum*, al-Dūrī (279–280). |
| `greatMergerVowel` | `sukun`, `ishmam`, `rawm` | Al-Sūsī. Left out, each word has its preferred way: `sukun`, and `rawm` after a sound sākin (155–157). |
| `greatMergerNamed` | **`idgham`**, `izhar` | The words with two ways, al-Sūsī (123–148). |
| `akramani` | **`hadhf`**, `ithbat` | *akramani*, *ahānani* in connection (428). |
| `bashshirIbad` | **`hadhf`**, `fath` | *fa-bashshir ʿibādi*, al-Sūsī (439). |
| `ataniStop` | **`ithbat`**, `hadhf` | Stop on *ātāniya* (429). |
| `maliyahHa` | **`sakt`**, `idgham` | *māliyah halaka* (276). |
| `manTagha` | **`fath`**, `taqlil` | *fa-ammā man ṭaghā*, 79:37 (306–308); see below. |
| `nakhluqkum` | **`complete`**, `partial` | Al-Dūrī (139–140; al-Nashr II 20). Al-Sūsī has the complete merger only. |
| `tatraStop` | **`fath`**, `imala` | Stop on *tatran* (337–338). |
| `kiltaStop` | **`fath`**, `taqlil` | Stop on *kiltā* (316–317). |
| `maLiStop` | **`ma`**, `lam` | Stop inside *māli hādhā* and its three like (381). |
| `waykaannaStop` | **`whole`**, `kaf` | Stop on *waykaʾanna* (384). |
| `maddArid`, `maddLinStop` | **6**, 4, 2 (`qasr` for līn) | A long and a līn vowel before a letter stilled by a stop or by the great merger (176). |
| `maddMuttasilStop` | **6**, 4 | Stop on a hamzah after a long vowel. It goes with `maddArid`: 6 where the stop is counted, 4 with `maddArid` 2, where 6 is refused (176; al-Nashr I 360). |
| `fawatihAyn`, `openingMimNaql` | **6**, 4; **6**, 2 | ʿAyn in the openings; the mīm before the Name in Āl ʿImrān (177–178). |
| `raFirq`, `raQitrStop`, `raZaidahStop` | **`tarqiq`**, `tafkhim` | *firq*; at a stop *al-qiṭr*, and *yasr*, *asr*, *fa-asr* without their yāʾ (349–357; al-Nashr II 110–111). |
| `raMisrStop` | **`tafkhim`**, `tarqiq` | Stop on *Miṣr* (355–357). |
| `stopVowel` | **`sukun`**, `rawm`, `ishmam` | Where the letter allows it (365–373). |
| `stopHaKinayah` | **`restricted`**, `allow-all` | Rawm and ishmām on the pronoun (374–375). |
| `surahBoundary` | **`sakt`**, `wasl`, `basmalah` | Between two sūrahs (100–103). |
| `beforeBaraa` | **`waqf`**, `sakt`, `wasl` | Before Barāʾah (105). |

Combinations that no source gives are refused with the reason:

- al-Sūsī with a separated madd of 4;
- a separated madd of 4 with a changed hamzah's alif of 2 (208);
- hā antum of 4 beside a separated madd of 2;
- a līn letter longer at a stop than a long vowel (al-Nashr I 350);
- a stop of 6 on a final hamzah beside a short stop on *al-kitāb* (al-Nashr I 360);
- `waslSakinVowel`, `mimJam`, `saadDhikr`, `noonYasin`, `noonQalam` and
  `feminineOpenTaStop`, which have one way.

The defaults stand together in every verse.

## Stops, beside Ḥafṣ

What ghunna 0.2.0 mended in Ḥafṣ was asked again for both transmitters. They
agree in every row.

| Point | Abū ʿAmr | Source |
| --- | --- | --- |
| The Name after a dropped long ī and after tanwīn | light, as in Ḥafṣ | 363–364 |
| Starting on *ittaqi*, *imshū*, *iqḍū*; *uttubiʿū* | kasrah; ḍammah | al-Jazariyyah 100–101 |
| *yuḍlilhu*, 6:40 | no article | – |
| The pronoun's length; *ilā*, *ʿalā*, *huwa*, *hiya*; *shayʾ*, *sawʾ*; tanwīn on a final hamzah; the opening letters | as in Ḥafṣ. *Wahwa* with his still hāʾ (449) keeps its wāw as a consonant | 180–181; al-Jazariyyah 103 |
| *ʿaṣaw wa-kānū* | merges | 276 |
| *mujrēhā*, 11:41 | `imala-kubra`, with a ḍammah on its mīm | 311, 757 |
| *aʾaʿjamiyyun*, 41:43 | an alif before the softened hamzah: `hamzatayn-kalima`, not `tashil-hamzah` | 183, 196 |
| Rawm and ishmām on tāʾ marbūṭah, on a passing vowel, on the plural mīm | none. The mīm has a vowel only before a connecting hamzah, *ʿalayhimi l-*, *humu l-*; checked in every place, *hāʾumu* too | 373 |
| On the pronoun after ḍammah, kasrah, wāw or yāʾ | `restricted` first, `allow-all` | 374–375 |
| On the pronoun after a sound sākin, as in his *arjiʾhu* | sukūn, rawm, ishmām | al-Nashr II 123 |
| *hādhihi* | like the pronoun | 374–375; Abū Shāma on 158 |
| A hāʾ of the word itself, *fawākihu*, *wujūhu* | like any letter | 370 |
| The silences at 18:1, 36:51, 75:26, 83:14 | none; he joins, and merges in *man rāqin* and *bal rāna* | 830–831 |

**Stopped on with hāʾ, though written with an open tāʾ (378; al-Nashr II
128–130), 48 places, the same for al-Dūrī and al-Sūsī:** *niʿmat* 11, *raḥmat*
7, *imraʾat* 7, *sunnat* 5, *laʿnat* 2, *maʿṣiyat* 2; *kalimat* in al-Aʿrāf, twice in
Yūnus and in Ghāfir; *ghayābat* 2; one each of *baqiyyat*, *qurrat*, *fiṭrat*,
*shajarat*, *jannat*, *ibnat*, *bayyinat* and *thamarat*. The last two, *ghayābat* and
the *kalimat* of Yūnus and Ghāfir are plural for others; he reads them in the
singular. With hāʾ there is neither rawm nor ishmām (373).

**With tāʾ:** *yā abati* 8, *marḍāt* 4, *hayhāt* 2, *al-lāt*, *dhāta bahjah*, *walāta*
(379–380), and what he reads as a plural, as *kalimāt* in al-Anʿām and *jimālāt*.
A verb's tāʾ has no note.

## Undecided, and who says what

| Place | The sources | Here |
| --- | --- | --- |
| *fa-bashshir ʿibādi*, al-Sūsī (439) | The poem and al-Taysīr: an open yāʾ. Al-Wāfī after al-Nashr: no yāʾ in this road. | none first |
| The rāʾ before a sākin, al-Sūsī (335) | The poem: both. Al-Nashr II 77: al-Dānī read it inclined; most books have it open. | inclined first |
| *aʾunabbiʾukum* and its two like (200) | The poem: both. Al-Taysīr: no alif. | no alif first |
| *al-lāʾī* (965–966) | Al-Taysīr: the yāʾ only. The poem adds the softened hamzah. | yāʾ first |
| *al-lāʾī yaʾisna* (131) | Al-Wāfī: both. Al-Budūr: clear only in this road. | clear first |
| *bāriʾkum* and its family (454) | The poem: sukūn first. Al-Ghayth: practice puts the shortened vowel first. | sukūn first |
| *akramani*, *ahānani* (428) | The poem: omission is the more just. | omission first |
| *man ṭaghā*, 79:37 (306–308) | A verse head by the count of al-Baṣrah, which al-Nashr II 79–80 takes for him: slightly inclined. None by the first count of al-Madīnah, which al-Dānī takes, with the practice al-Ghayth reports: open. | open first |
| Starting on *al-ismu*, 49:11 | Al-Nashr I 415: with the connecting hamzah, or on the lām. | with the hamzah |
| A stop on *tatran* and *kiltā* (316, 337) | Al-Nashr II 79–80: both, most have them open. | open first |
| *māli*, *waykaʾanna*, *ayyan mā* (381–385) | The poem gives Abū ʿAmr *mā*, the kāf, and *mā*. Al-Nashr permits either part for all; al-Wāfī holds to the whole of *waykaʾanna*. | *mā*; the whole word |
| *raʾā*, *naʾā* and the yāʾ of Maryam, al-Sūsī (312, 646, 738) | The poem mentions an inclination. Al-Wāfī rejects it for this road. | not offered |
| Shortened vowel before a merger of two lip letters (155–157) | The poem excludes rawm there, and has *al-ʿilmi mā* among its examples of the shortened vowel. | offered after a sound sākin only |
| Repeating Barāʾah from its end (102–107) | No line settles the pause and the join. | not modelled |
| The number of mergers of tāʾ, kāf, mīm and nūn | Al-Nashr counts 14, 36, 139 and 70. The rule and al-Ghayth give 13, 37, 140 and 71. | the rule |

## Differences from the names used for Warsh

- Al-lāʾī with a sākin yāʾ has `madd-lazim-kalimi-mukhaffaf`: its length comes
  from that sākin. Warsh's pass calls the same six counts at a stop
  `madd-muttasil`.
- `ikhtilas` names a shortened vowel that is not before a merger, `waqf-rasm` a
  stop that differs from the writing or that the readers dispute.

## Known limits

- With the default options al-Dūrī has two `flagged` places, *akramani* (89:16) and
  *ahānani* (89:18), and al-Sūsī these two and *fa-bashshir ʿibādi* (39:16). The
  other disputes above are told on this page and in the entry, not by a flag.
- For al-Sūsī the inclination that the poem mentions in *raʾā* before a still letter,
  *naʾā* and the yāʾ of Maryam is not offered.
- Repeating Barāʾah from its end is not modelled.
- Al-Sūsī's file has three words against its reading: 7:143, 14:37 and 36:27 (numbers
  of the Kūfan count). The library follows the sources there.
- The [limits that all seven share](README.md#limits-that-all-seven-share).

## Evidence

`npx vitest run test/abu-amr-*.test.ts`. The tests that read the texts are
skipped without them.

- `abu-amr-proof`: the tables against the printed words of both transmitters.
  Al-Dūrī has no word left, al-Sūsī three misprints (7:143, 14:37, 36:27).
- `abu-amr-reading`: the core against the tables, word by word.
- `abu-amr-printed-signs`: inclination, iqlāb, maddah and changed hamzah, sign
  against entry, each difference with its reason.
- `abu-amr-whole-text`: every word stopped on and started from has a reading,
  one length on each long vowel, and no sounded letter called silent.
- `abu-amr-hafs-baseline`: the points of the table above, and every
  plural mīm and every Name in the text.
- `abu-amr-teacher`, `abu-amr-stops`, `abu-amr-labels`, `abu-amr-second-reading`: the rules in three places with a near
  miss, the options and the refused combinations.
