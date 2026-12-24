# Qālūn ʿan Nāfiʿ, Abū Nashīṭ via al-Shāṭibiyyah

Its status is in one place for all seven recitations: [what was compared, and with what](README.md#status). No qualified reader has reviewed the output.

Every word of the text has a reading and every entry cites its source. `certain`
says that the sources used here settle a point, `flagged` that they do not.

The input is KFGQPC Qālūn v10 with its Madani verse count (6,214 verses). The
caller supplies it; it is not part of the package: see [the text](README.md#the-text).

```ts
import { annotateVerse, loadRiwayahCorpus, QALUN } from "ghunna";

const corpus = loadRiwayahCorpus(yourKfgqpcJson);
const result = annotateVerse(2, 5, { riwayah: QALUN, corpus, mode: "both" });
```

`mode` is `continue` (the default), `stop` or `both`; `stopAt` stops after a
zero-based word and `startFresh` starts the first word afresh. Ranges are
half-open codepoint offsets into the returned text. `counts` is in ḥarakāt.
`wajh.selected` is the reading applied and `wajh.options` names every
transmitted way that agrees with the other choices, the preferred one first.
How the reading is made, and which label stands for what, is in
[architecture.md](architecture.md).

Verse numbers are Madani, as in the corpus. Line numbers are those of the
[poem](../sources/shatibiyyah.md). The books used are al-Wāfī, al-Nashr, Ghayth
al-Nafʿ, al-Taysīr and Jāmiʿ al-bayān. The printed signs never select a rule;
tests compare with them afterwards.

## What he reads

- **Openings and joins:** basmalah between sūrahs in three ways (100, 107),
  chosen by `basmalah: { text, afterSurah, afterBasmalah }`; joining it to the
  end of the sūrah and stopping there is refused; three ways before Barāʾah
  (105); *yā-sīn* and *nūn* clear before wāw (281); the dāl of *ṣād* clear
  before *dhikr* (282).
- **Mīm and hāʾ:** the plural mīm still or linked before a moving letter (111);
  a linked mīm before a hamzah is a separated madd. The hāʾ is linked between
  two moving letters and short in *yuʾaddih, nuʾtih, nuwallih, nuṣlih,
  fa-alqih, yattaqih, arjih, yarḍah* (160–167).
- **Madd:** separated 2 or 4, connected 4, lāzim 6 (168–176). No longer badal.
- **Hamzahs in one word:** the second is softened with an alif between them
  (183–201), without it in *aʾimmah* (199) and where three meet (*a-āmantum,
  a-ālihatunā*, 189–194). Before the article it becomes a long alif or is
  softened (192–193).
- **Hamzahs in two words:** two with fatḥah lose the first, two with kasrah or
  ḍammah soften the first (202–205); with different vowels the second changes
  (209–212).
- **Single words:** *araʾayta* and *hā antum* softened (559, 638), *al-lāʾi*
  with hamzah and no yāʾ (965), *al-nabīʾ* with hamzah, but joined with a
  doubled yāʾ at 33:50 and 33:53 (458–459), *riyyan* (866), *āl-āna* and *ʿādan
  al-ūlā* with naql (229–233), *ridan* (234).
- **Still letters:** *idh, qad, bal, hal* and the feminine tāʾ clear where the
  poem names a dispute (259–273); *akhadhtu, ittakhadhtu* merged (283).
- **Inclination:** full in *hār* alone (323), both ways in *al-tawrāh* (546).
- **Yāʾ:** each of the 212 disputed possessive yāʾs has an entry, open or
  still, also after *li-* and *bi-* and on short words. A yāʾ on which all
  readers agree has none, open (*niʿmatiya llatī*) or still: an entry marks a
  place where readings differ, and naming one agreed class would ask for the
  other, which the poem does not list (387–419). The added yāʾs he sounds have
  one, joined and stopped (420–444).
- **Words:** every line from 445 to 1120 that concerns him, about 480 places
  and the word families read alike everywhere.
- **Stops:** sukūn, rawm and ishmām on a vowel of the word's own. A vowel that
  only joins two words has none (373), nor has *yawmaʾidhin*. Where rawm is
  open on a rāʾ the entry says which weight it keeps (357). The hāʾ of
  *hādhihi* was treated like the pronoun (Abū Shāma on 158), so a stop on it
  has the same two approaches (374–375; al-Nashr II, 124); a hāʾ of the root,
  as in *fawākihu* and *wujūhu*, takes both ways (370).
- **Not his:** the four silences at 18:1, 36:52, 75:27 and 83:14 (Kūfan
  count) are Ḥafṣ's alone, and he joins there (830–831); *mujrāhā* has no
  imālah; *aʿjamiyyun* at 41:44 has an alif before its softened hamzah
  (183, 196).

## Options

Write `{ ...QALUN, option: value }`. The default is in bold. A value he does
not read throws a `RangeError`. `test/qalun-options.test.ts` checks that each
value changes the reading and that the entry names the other ways.

| Option | Values | Scope and source |
| --- | --- | --- |
| `maddMunfasil` | **2**, 4 | Separated madd (168–169). |
| `maddMuttasilStop` | **6**, 4 | A stop on a final hamzah after a long vowel; never 2 (Ghayth on *al-sufahāʾ*, al-Baqarah). It goes with `maddArid`: 6 where the stop is counted, 4 with `maddArid` 2, where 6 is refused (al-Nashr I, 360). |
| `maddArid`, `maddLinStop` | **6**, 4, 2 (`"qasr"` for līn) | Long and līn vowels before a letter still by the stop (176, 180–181). |
| `fawatihAyn` | **6**, 4 | ʿAyn in the openings of Maryam and al-Shūrā (177). |
| `openingMimNaql` | **6**, 2 | The opening mīm joined to the divine Name in Āl ʿImrān. |
| `mimJam` | **`sukun`**, `sila` | Plural mīm (111). |
| `beforeBaraa` | **`waqf`**, `sakt`, `wasl` | Before Barāʾah (105). |
| `haAntum` | as `maddMunfasil`; 2 also with 4 | Three sets of *hā antum* and the separated madd: 2 and 2, 2 and 4, 4 and 4 (559–562; Ghayth on Āl ʿImrān 66 and 119, al-Nashr on it). |
| `maddBeforeChangedHamza` | 2, 4 | The madd before a dropped or softened first hamzah, with separated madd 2; with 4 it is 4 (208). Default: 4 where it is softened, as the separated madd where it is dropped. |
| `differentHamzaDammKasr` | **`tashil`**, `ibdal` | Ḍammah then kasrah (211–212). |
| `suiIlla` | **`ibdal-idgham`**, `tashil` | *Bi-s-sūʾi illā* (205). |
| `interrogativeWasl` | **`ibdal`**, `tashil` | Interrogative before the article (192–193). |
| `alanIbdalLength` | **6**, 2 | Its alif in *āl-āna*, 10:51 and 10:91. |
| `ulaStart` | **`original`**, `wasl-naql`, `lam-naql` | Starting on *al-ūlā* of 53:49 (231–233). |
| `ashhaduFasl` | **`fasl`**, `no-fasl` | *A-ushhidū*, 43:18 (1022). |
| `liAhaba` | **`hamza`**, `ya` | *Li-ahaba*, 19:18 (862). Al-Taysīr names only the hamzah for Abū Nashīṭ, says al-Nashr. |
| `anaKasra` | **`ithbat`**, `hadhf` | Alif of *anā* before a hamzah with kasrah (521). Before fatḥah and ḍammah it is always kept. |
| `yatihiHa` | **`qasr`**, `sila` | *Yaʾtihi muʾminan*, 20:74 (162–163). |
| `nimma`, `taaddu`, `yahiddi`, `yakhissimun` | **`ikhtilas`**, `sukun` | The vowel before the doubled letter (536, 612, 748, 988). |
| `tawrah` | **`fath`**, `taqlil` | *Al-tawrāh* (546); its rāʾ follows. |
| `haYaMaryam` | **`fath`**, `taqlil` | Hāʾ and yāʾ opening Maryam (741); see below. |
| `irkab`, `yalhath` | **`izhar`**, `idgham` | *Irkab maʿanā*, *yalhath dhālika* (284–285). |
| `nakhluqkum` | **`complete`**, `partial` | The qāf merged into the kāf, 77:20 (139–140). |
| `maliyahHa` | **`sakt`**, `idgham` | *Māliyah halaka* (276). |
| `taamanna` | **`ishmam`**, `ikhtilas` | *Taʾmannā* (773–774). |
| `rabbiFussilat` | **`fath`**, `sukun` | *Rabbī inna*, 41:49 (1017). |
| `daaiDaani` | **`hadhf`**, `ithbat` | *Al-dāʿi idhā daʿāni*, one choice for both (436). |
| `talaqTanad` | **`hadhf`**, `ithbat` | *Al-talāq*, *al-tanād* (435); see below. |
| `ataniStop` | **`ithbat`**, `hadhf` | Stop on *ātāniya*, 27:37 (429). |
| `raFirq` | **`tarqiq`**, `tafkhim` | *Firq* (350–351). |
| `raMisrStop` | **`tafkhim`**, `tarqiq` | Stop on *Miṣr* (355–357). |
| `raQitrStop`, `raZaidahStop` | **`tarqiq`**, `tafkhim` | Stop on *al-qiṭr*; on *yasr* and *fa-sri*. *Ani sri* is light alone (al-Nashr II, 109–110). |
| `stopVowel` | **`sukun`**, `rawm`, `ishmam` | Way of stopping, where the vowel allows it (367–373). |
| `stopHaKinayah` | **`restricted`**, `allow-all` | Rawm and ishmām on the pronoun hāʾ (374–375). |

## Not settled by the sources used here

These entries are `flagged`, name both ways, and say who holds which.

- **Hāʾ and yāʾ of 19:1.** The poem (741) and al-Taysīr give Nāfiʿ taqlīl by
  both transmitters. Al-Wāfī on the line and al-Nashr hold that Qālūn's taqlīl
  is not from this road, so fatḥ is the default.
- ***Al-talāq*, *al-tanād*.** The poem (435) gives Qālūn both ways. Al-Wāfī
  reports that the verifiers read only the omission for him.

## Printing faults in the corpus

The reader follows the sources at four places of the v10 text: 17:62 *qāla*
with a sukūn, 34:23 *al-shafāʿah* without its shaddah, 51:47 *bi-aydin* with a
fatḥah on the silent yāʾ, 58:10 *wa-ʿalā* without the fatḥah of its wāw.

## Known limits

- With the default options four places are `flagged`: the hāʾ and the yāʾ of 19:1, and
  *al-talāq* (40:14) and *al-tanād* (40:32).
- A possessive yāʾ on which all readers agree has no entry.
- The [limits that all seven share](README.md#limits-that-all-seven-share).
