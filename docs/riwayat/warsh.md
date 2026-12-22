# Warsh ʿan Nāfiʿ, al-Azraq via al-Shāṭibiyyah

**Experimental and incomplete. Do not use this output for teaching or production.** The engine emits both `certain` and `flagged` annotations; `certain` records the implementation's present assessment, not independent certification. A missing annotation does not mean a rule is absent. The unresolved cases, mark comparisons and their limits are in [RESIDUE-WARSH.md](../../RESIDUE-WARSH.md).

The input profile is KFGQPC Warsh v10, with Madani verse numbering. The caller supplies the licensed corpus: it is not part of the package. `npm run riwayat:fetch` is an optional development fetcher that checks the pinned hashes. See [the encoding notes](kfgqpc-encoding.md). Ranges are half-open Unicode codepoint offsets into the returned verse text, after removal of its verse-number suffix.

```ts
import { annotate, annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ } from "ghunna";

const corpus = loadRiwayahCorpus(yourKfgqpcJson);
const result = annotateVerse(2, 5, { riwayah: WARSH_AZRAQ, corpus, mode: "both" });
const fromText = annotate(yourVocalizedWarshText, { riwayah: WARSH_AZRAQ });
```

`mode` is `continue` (the default), `stop`, or `both`. `stopAt` stops after a zero-based word index, and `startFresh` starts the first word afresh. In `both`, readings limited to a particular context use `appliesIn`. Verse-level calls provide adjacent-verse context where available. A direct `annotate` call can provide `verseRef`, `precedingText`, `followingText`, and `nextSurah`; without a reference, reference-dependent rules such as the opening letters and verse-ending rules cannot be identified reliably. An annotation's `counts` is measured in ḥarakāt. `wajh.selected` names the applied reading and `wajh.options` gives alternatives compatible with the other choices held fixed. The taḥrīrāt source is separately recorded on affected annotations.

## Rules covered and limitations

Citations below are to the numbered [Shāṭibiyyah excerpts](../sources/shatibiyyah.md); the explanatory reference used in development is al-Wāfī on those verses. The rules are derived from written letters, vowels, word boundaries, and lexical or contextual tables, never from the outcome signs U+06EA, U+06EC, U+0653, U+06E2 or U+06DF. The source text's written small letters remain letters. Lexical tables derived from independent Tanzil material need review where flagged.

- **Consonants and ghunnah:** nūn and tanwīn, mīm sākinah, doubled nūn and mīm, sun and moon lām, qalqalah, istiʿlāʾ, and selected idghām/iẓhār contexts (259–290, 1151, 1155, 1158). Opening-letter names include Yā Sīn and Nūn (281), the dāl of Ṣād before dhāl (282), and the nūn of Sīn in Ṭā-Sīn-Mīm and Ṭā-Sīn before *tilka* (283). Do not infer that every junction or assimilation has been modeled.
- **Madd:** natural, connected and separated, fixed six-count lāzim, opening-letter names, ʿāriḍ and ʿiwaḍ, and selected ṣilah (112, 158–159, 168–182). The exception *yarḍahu lakum* has a short unlinked hāʾ for Nāfiʿ (164–165). The ʿiwaḍ at a stop is a shared rule; 385 provides a specific poetic example, not a general statement of every ʿiwaḍ case. Badal includes source-listed exceptions and some changed hamzahs (171–175, 226, 230–233). Līn before hamzah excludes *mawʾil*, *mawʾūdah*, and the separately handled *sawʾāt* (179–182). The engine does not establish every madd interaction or all stop forms.
- **Hamzah:** selected naql, including the final wāw al-līn in *khalaw ilā* and exceptional within-word *ridʾan*, ibdāl, same-word and cross-word hamzah treatments, *al-ān*, *ʿādan al-ūlā*, *al-lāʾī*, *hāʾantum*, *aʾimmah*, *araʾayta*, and other sourced forms (183–234, 559–560, 965–966). Much of the lexical inference remains flagged; absence of a flag is not a substitute for a qāriʾ's review.
- The independently derived `madd-lin-mahmuz` rule identifies līn before a hamzah within the word; `madd-lin` also covers the separate non-hamzah stop case. On the ibdāl wajh of two open hamzahs before original sukūn, the engine emits a separate six-count lāzim annotation (176, 183–184). The written alif in sourced forms such as *faʾtū*, *yaʾtiyannakum*, and *ataʾmurūna* can represent ibdāl of the sākin first-radical hamzah after fatḥah (214–215); other independently indexed matches remain flagged. In the 2:12 *alā* example, the hamzah belongs instead to the cross-word ḍamm/fatḥ treatment (209–212).
- **Inclination:** lexical dhawāt al-yāʾ, selected endings in the eleven sūrahs, the rāʾ-alif chapter, the *raʾā* family, the opening letters, and the full inclination in Ṭā-Hā (291–315, 321–338, 646–649, 738–741). Recognition is incomplete for forms not in the transmitted or derived tables. The corpus writes fatḥ at eleven sites where the global default selects taqlīl; see the audit.
- **Rāʾ and lām:** al-Azraq's selected light-rāʾ patterns, blocking letters, names and stop choices (343–357), and heavy-lām conditions, optional separated/stop forms, and the lām–dhawāt coupling (359–362). The interaction of exceptions and stopping still needs a complete review.
- **Stop and yāʾ:** the present stop pass handles selected original-vowel sukūn/rawm/ishmām, feminine endings and their written open-tāʾ forms (367–378). It rejects a requested rawm/ishmām when eligibility is unavailable or not established. The lexical yāʾ al-iḍāfah pass covers the fourteen before the article, four before bare hamzat al-waṣl, and selected qaṭʿ and consonant cases, including *bi-muṣrikhiyya* (390–419, 798–799). The additional-yāʾ pass covers the named cases in 420–438 and distinguishes retention in waṣl from deletion at a stop. Full yāʾ and stop coverage is not proven.

## Options

Construct a parameter set with `{ ...WARSH_AZRAQ, option: value }`. Defaults below describe the implementation, not a claim that all alternative readings have been exhaustively modeled.

| Parameter | Values; default | Scope and source |
| --- | --- | --- |
| `maddBadal` | 2, **4**, 6 | Badal (171–175); restricted exceptions remain two. |
| `maddLinMahmuz` | **4**, 6 | Līn before same-word hamzah (179–181). |
| `maddLinStop` | `qasr`, 4, **6** | Līn before a non-hamzah stop (179–181); qaṣr means no additional extension. |
| `dhawatAlYa` | `fath`, **`taqlil`** | Optional yāʾ-derived alifs (291–315). |
| `sawatLin` | **`qasr`**, `tawassut` | *sawʾāt* (182); `tawassut` requires badal 4. |
| `maddArid` | 2, 4, **6** | Covered stop-induced lengthening (176). |
| `fawatihAyn` | 4, **6** | Letter-name ʿayn (177–178). |
| `doubleHamzaFath` | **`ibdal`**, `tashil` | Second open hamzah in one word (183–184). |
| `doubleHamzaWords` | `ibdal`, `tashil`; omitted follows the written vowel form | Same-vowel hamzahs across words (206–208, 212). |
| `haulaiIn` | `ibdal`, `tashil`, `ibdal-ya`; omitted follows `doubleHamzaWords` or the written form | Three readings of *hāʾulāʾi in* (207–208). |
| `bighaiIn` | `tashil`, `ibdal-ya`, `ibdal-2`, `ibdal-6`; omitted follows the general choice | Four readings of *al-bighāʾi in aradna* (207–208, 226). |
| `sameHamzaMovingSakin` | 2, **6** | Replacement length where the following original sākin acquires a temporary vowel (207–208, 226). |
| `differentHamzaDammKasr` | **`tashil`**, `ibdal` | Ḍammah followed by kasrah (209–212). |
| `jaaAlHamza` | `tashil`, **`ibdal-2`**, `ibdal-6` | *jāʾa āli*, with badal interaction (171–172, 206–208). |
| `allaiWasl` | 2, **6** | *al-lāʾī* continuation (965–966). |
| `allaiStop` | **`ibdal-6`**, `rawm-tashil-2`, `rawm-tashil-6` | *al-lāʾī* stop (965–966). |
| `araayta` | **`ibdal`**, `tashil` | Interrogative *araʾayta* family (183–184). |
| `araaytaStop` | **`tashil`**, `ibdal-dani` | Stop on singular *araʾayta* (183–184; al-Wāfī's report of al-Dānī). |
| `haantum` | **`ibdal`**, `tashil` | *hāʾantum* (559–560). |
| `interrogativeWasl` | **`ibdal`**, `tashil` | Interrogative hamzah with the following article (193–195). |
| `alanIbdalLength` | **2**, 6 | Replacement in the interrogative *āl-ān* sites (174, 193–195). |
| `alanBadal`, `ulaBadal` | **`qasr-only`**, `three-lengths` | Separate policies for the cited *āl-ān* and *ʿādan al-ūlā* cases (174, 230–233). |
| `startOnNaqlArticle` | **`hamzat-wasl`**, `lam` | Fresh start after naql to article lām (226, 233). |
| `jarJabbar` | `fath`, **`taqlil`** | Optional *al-jār* and *jabbārīn* (321–325). |
| `arakahum` | `fath`, `taqlil`; omitted follows `dhawatAlYa` | *arākahum*, subject to the badal restriction (314–315). |
| `lamAlifSeparated`, `lamStop` | **`taghliz`**, `tarqiq` | Alif-separated lām and lām made sākin at a stop (361–362). |
| `mahyaya` | **`sukun`**, `fath` | Yāʾ of *maḥyāya* (413). |
| `kitabiyahHa` | **`sukun`**, `naql` | *kitābiyah innī* (234); al-Wāfī prefers sukūn. |
| `maliyahHa` | **`sakt`**, `idgham` | *māliyah halaka* (276, 234), coupled to the preceding choice as described below. |
| `raTanwinFath`, `raHayran` | **`tafkhim`**, `tarqiq` | Specified rāʾ exceptions (346–347). |
| `raMisrStop` | **`tafkhim`**, `tarqiq` | Stop on Miṣr (355–357). |
| `raQitrStop`, `raFirq` | **`tarqiq`**, `tafkhim` | Stop on qiṭr; *firq* (349–351, 355–357). |
| `noonQalam` | **`idgham`**, `izhar` | Nūn wa-l-qalam (281). |
| `taamanna` | **`ishmam`**, `ikhtilas` | Nūns in *taʾmannā* (773–774). |
| `surahBoundary` | `basmalah`, **`sakt`**, `wasl` | Consecutive sūrahs (100–103, 107). |
| `beforeBaraa` | `waqf`, **`sakt`**, `wasl` | Before Barāʾah, without basmalah (105, 107). |
| `stopVowel` | **`sukun`**, `rawm`, `ishmam` | Supported stop endings; non-eligible selections are rejected (367–370, 373). |
| `stopHaKinayah` | **`restricted`**, `allow-all` | The two approaches to rawm/ishmām on the currently recognized pronominal hāʾ forms (374–375). |

`maddMuttasil`, `maddMunfasil`, and `maddLazim` must each be 6 for this parameter set. Invalid values and the pairwise combinations below are rejected before annotation. The global default 4/4/taqlīl is a consistent combination, but al-Wāfī presents qaṣr of badal first and the brief calls for that ordering when the text does not select a reading. The present default therefore needs further reconciliation with the brief's default policy and with the printed optional inclinations. It does not reproduce the printed choice at all eleven inclination sites noted above.

## Pairwise taḥrīrāt

The following constraints were supplied by the project owner as the teaching rules from al-Mutawallī, *al-Rawḍ al-Naḍīr*, without page attribution. Al-Wāfī on 171–175 and 361–362 supplies the underlying badal and lām material; the pairwise restrictions themselves are attributed to the taḥrīrāt.

| Badal | Dhawāt al-yāʾ | Līn mahmūz |
| --- | --- | --- |
| 2 | fatḥ | 4 |
| 4 | taqlīl | 4 |
| 6 | fatḥ or taqlīl | 4 or 6 |

The six triples shown by expanding the last row are accepted in either order. An order-dependent refinement reducing a particular sequence to five readings is not verified and is not enforced. The compatible `wajh.options` are calculated with the other parameter selections fixed; switching to a different global combination requires changing the related parameters together. At *sawʾāt*, the separate tawassuṭ option additionally requires badal 4.

Al-Wāfī on 234 also pairs sukūn in *kitābiyah innī* with sakt in *māliyah halaka*, and naql in the first with idghām in the second. The engine rejects the other two pairings and infers the corresponding value if only one is supplied. Its default follows the sukūn reading al-Wāfī calls stronger. The supplied muṣḥaf writes that sukūn at the first junction but shaddah at the second, so one globally coupled default cannot simultaneously reproduce both written choices; this is recorded in the audit. The latter sakt is the specific permitted hāʾ junction, not a Ḥafṣ sakt site.

For the recognized pronominal hāʾ vocabulary, `restricted` follows the first approach described by al-Wāfī on 374–375: rawm and ishmām are unavailable after ḍammah, kasrah, or a sākin wāw or yāʾ. `allow-all` follows the second approach; the ordinary vowel conditions still apply. The hāʾ vocabulary is deliberately incomplete, so an unrecognized word can still reject a requested stop method.

### Letter-level corrections in run 5

The written article alif and the carrier following a naql lām are not themselves natural madd; the original long alif in *al-ākhirah* remains badal. The final alif of *anā* is omitted in connection except before an open or ḍamm qaṭʿ hamzah and returns at a stop (521; al-Wāfī f51). The alif after plural wāw is a silent separator and the wāw itself is long. The interrogatives *a-alidu* and *a-amintum* have two-count ibdāl or tashīl (183–184; c119), rather than the usual badal lengths. The substitutions in *biʾr*, *biʾsa* and *al-dhiʾb* follow 222 (c139).

The lām of the divine name and its unwritten long vowel are annotated in the covered spellings. The long vowel takes ʿāriḍ at a stop. The rāʾ of *ishraḥ* is heavy because the waṣl vowel is temporary, whereas the original kasrah transferred in *al-irbah* and *al-ikrām* can lighten rāʾ (343–344, 349; c189, c194). A deleted final additional yāʾ exposes the preceding qalqalah letter at a stop (420, 422, 423–438, 1158). The ṭāʾ in *basaṭta* and comparable forms merges partially into tāʾ with its iṭbāq retained (274–275).

The [letter-level diagnostic](../../reports/warsh-letter-ledger.md) is provisional: it uses the engine's tokenizer, records unresolved candidates, and is not an independent full phonological classification or a word alignment against Ḥafṣ.

The stop-only pass restores the suppressed final alif for a limited list including *al-aʿlā*, *al-ashqā*, *hudā*, *ḍuḥā*, *musammā*, *qurā* and *muftarā* (314–315, 335–338). Its `wajh` is filtered by the chosen taḥrīrāt where the reading is optional; the sourced rāʾ and verse-ending cases are fixed to taqlīl. The list is not a complete treatment of all suppressed alifs.
