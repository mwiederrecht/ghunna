# Warsh ʿan Nāfiʿ, al-Azraq via al-Shāṭibiyyah

Its status is in one place for all seven recitations: [what was compared, and with what](README.md#status). No qualified reader has reviewed the output.

The [display guide](../warsh-safe-rules.md) says how to show an entry to a student, and the [open questions](../../RESIDUE-WARSH.md) list every flagged place. Confidence belongs to the individual annotation. A missing annotation gives no assurance about a reading.

The input profile is KFGQPC Warsh v10, with Madani verse numbering. The caller supplies the text: it is not part of the package. See [where to get it and on what terms](README.md#the-text). See [the encoding notes](kfgqpc-encoding.md). Ranges are half-open Unicode codepoint offsets into the returned verse text, after removal of its verse-number suffix.

```ts
import { annotate, annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ } from "ghunna";

const corpus = loadRiwayahCorpus(yourKfgqpcJson);
const result = annotateVerse(2, 5, { riwayah: WARSH_AZRAQ, corpus, mode: "both" });
const fromText = annotate(yourVocalizedWarshText, { riwayah: WARSH_AZRAQ });
```

`mode` is `continue` (the default), `stop`, or `both`. `stopAt` stops after a zero-based word index, and `startFresh` starts the first word afresh. In `both`, readings limited to a particular context use `appliesIn`. When the same rule and span have different connected and stopped details, one annotation carries the complete readings in `contexts.wasl` and `contexts.waqf`; consult those fields for their respective selections and citations. Verse-level calls provide adjacent-verse context where available. A direct `annotate` call can provide `verseRef`, `precedingText`, `followingText`, and `nextSurah`; without a reference, reference-dependent rules such as the opening letters and verse-ending rules cannot be identified reliably. An annotation's `counts` is measured in ḥarakāt. `wajh.selected` names the applied reading and `wajh.options` gives alternatives compatible with the other choices held fixed. The taḥrīrāt source is separately recorded on affected annotations.

At a known sūrah boundary, selected sakt is a brief stop without a breath, so the previous word receives its stop form even in `continue` mode (103–104; al-Wāfī). Selecting `wasl` uses the connected form instead.

To annotate the first word of a sūrah joined to the preceding sūrah, call `annotateVerse(nextSurah, 1, { corpus, riwayah, previousSurahWasl: true })` with `surahBoundary: "wasl"` in `riwayah`, or `beforeBaraa: "wasl"` before Barāʾah. For a fresh beginning use `startFresh: true` instead, or read `result.basmalah.followingVerse` when a supplied basmalah performance joins into the next sūrah.

When the caller supplies the complete 6,214-verse Warsh corpus, verse annotation also uses a conservative word alignment with the bundled Tanzil text to identify some original hamzahs and final sukūn. The source tokenizer's hint, silent-sign and orthography fields are stripped before the Warsh rules examine those words. Ambiguous or missing correspondences are left unresolved, and source-derived inferences remain flagged where their proof is incomplete. Direct text annotation and incomplete supplied corpora do not have that alignment.

For an aligned article, a source sākin lām followed by qaṭʿ whose vowel matches the written Warsh lām supports a `certain` naql annotation (226; al-Wāfī). The corpus comparison finds 1,283 transfers and 11,075 non-transfers with no mixed cells; five positions could not be compared (`tools/riwayat/evidence-audit.ts` lists them). Al-Wāfī separately names *al-ākhirah* and its fresh-start options (230–233; al-Wāfī), and *al-āyāt* after *nufaṣṣil* (742; al-Wāfī). The alignment comparison does not establish other unaligned naql.

For the contracted article after *li-* or *la-*, the aligned comparison finds 22 transfers and 541 non-transfers with no mixed or differing-vowel cases; one position has a different transmitted word division (1071). The transfer and any following badal are annotated separately (171–172, 226; al-Wāfī).

When a written yāʾ or wāw follows the transferred hamzah, that letter carries the badal ruling; its preceding alif seat is not a second long vowel. In *lil-īmān* this leaves one badal on the yāʾ and a separate naql annotation (171–172, 226; al-Wāfī).

For adjacent words within a verse, the aligned comparison finds 1,868 transfers and 10,665 non-transfers matching the source sākin/tanwīn and next hamzah. Four mixed cases have named farsh explanations; 13 vowel-comparison notes are retained. The same-sūrah verse-boundary comparison finds 329 matching transfers, 217 matching non-transfers and one incomparable pair, with no mixed or differing-vowel cases. Matching transfers and the specifically sourced farsh cases are marked certain, while unproven inferences remain flagged (226; al-Wāfī).

For sākin first-radical ibdāl, the audit separately aligns KFGQPC's Ḥafṣ text, which is not an engine input. It checks 886 annotations in the audited families without a source mismatch. The wider four-cell table and seven incomparable positions in the independent ibdāl comparison are printed by `tools/riwayat/evidence-audit.ts`; this is corroboration of that class, not complete proof of the engine.

For pronominal hāʾ before qaṭʿ, that separate comparison records 316 matching linkages and 444 matching non-linkages, with one reading difference: Warsh links *fa-alqihi* at 27:28, where Ḥafṣ has sukūn (161–163; al-Wāfī). The hāʾ of the feminine demonstrative *hādhihi* is not masculine pronominal hāʾ; its written long vowel retains its length ruling without a `sila-ha-kinayah` label (158–159; al-Wāfī).

The source-specific citations also cover *arjihī* in al-Aʿrāf and al-Shuʿarāʾ (166–167; al-Wāfī) and *yattaqihī* in al-Nūr (161–162; al-Wāfī). The linking vowel is omitted when stopping on that word.

The four written alif seats before līn yāʾ in the *tayʾas* and *shayʾ* forms are silent: their separate-source comparison has four matches and 330 non-matches, without mixed or unaligned cases (179–181; al-Wāfī).

The written yāʾ after the kasrah hamzah in *tilqāʾi*, *ītāʾi*, *ānāʾi*, and *warāʾi* is a seat, not an additional yāʾ sound. The hamzah remains pronounced; al-Nashr I:451 describes these four spellings.

The extra alif in *la-aḏbaḥannahu* at 27:21 is silent. Its independently audited Tanzil sign agrees with the source-attested verb stem; that sign is discarded before the engine examines source words (1000; al-Wāfī).

In *al-diyār*, the yāʾ is a consonant before the inclined alif, not a second long vowel (321–326; al-Wāfī). A preceding long vowel in a standalone spelling such as *Mūsā*, however, remains long even when no verse reference is supplied.

At 58:13, the transfer of the first interrogative hamzah is assessed separately from the following hamzah's selectable ibdāl or tashīl. The following alif on the ibdāl reading is not described as an original badal letter (183–184, 226; al-Wāfī).

At *aʿjamiyyun* (41:43), *Ghayth al-nafʿ* on Fuṣṣilat explicitly gives Warsh both treatments of the second hamzah. Read the general Warsh rule (183–184) with that passage when interpreting 185. The default is ibdāl. Select `doubleHamzaFath: "tashil"` for the softened reading.

## Rules covered and limitations

Citations below are to the numbered [Shāṭibiyyah excerpts](../sources/shatibiyyah.md); the explanatory reference used in development is al-Wāfī on those verses. The rules are derived from written letters, vowels, word boundaries, and lexical or contextual tables, never from the outcome signs U+06EA, U+06EC, U+0653, U+06E2 or U+06DF. The source text's written small letters remain letters. Lexical tables derived from independent Tanzil material need review where flagged.

- **Consonants and ghunnah:** nūn and tanwīn, mīm sākinah, doubled nūn and mīm, sun and moon lām, qalqalah, istiʿlāʾ, and selected idghām/iẓhār contexts (259–290, 1151, 1155, 1158). The seven elevated letters are labelled under every vowel, with tanwīn and with sukūn. Opening-letter names include Yā Sīn and Nūn (281), the dāl of Ṣād before dhāl (282), and the nūn of Sīn in Ṭā-Sīn-Mīm and Ṭā-Sīn before *tilka* (283). Do not infer that every junction or assimilation has been modeled.
- **Madd:** natural, connected and separated, fixed six-count lāzim, opening-letter names, ʿāriḍ and ʿiwaḍ, and selected ṣilah (112, 158–159, 168–182). The exception *yarḍahu lakum* has a short unlinked hāʾ for Nāfiʿ (164–165). The ʿiwaḍ at a stop is a shared rule; 385 provides a specific poetic example, not a general statement of every ʿiwaḍ case. Badal includes source-listed exceptions and some changed hamzahs (171–175, 226, 230–233). Līn before hamzah excludes *mawʾil*, *mawʾūdah*, and the separately handled *sawʾāt* (179–182). The engine does not establish every madd interaction or all stop forms.
- **Hamzah:** selected naql, including the final wāw al-līn in *khalaw ilā* and exceptional within-word *ridʾan*, ibdāl, same-word and cross-word hamzah treatments, *al-ān*, *ʿādan al-ūlā*, *al-lāʾī*, *hāʾantum*, *aʾimmah*, *araʾayta*, and other sourced forms (183–234, 559–560, 965–966). The three default flags in this family concern the roots of *sāla* and *mūṣadah*. See [the evidence limits](../../RESIDUE-WARSH.md).
- The independently derived `madd-lin-mahmuz` rule identifies līn before a hamzah within the word; `madd-lin` also covers the separate non-hamzah stop case. On the ibdāl wajh of two open hamzahs before original sukūn, the engine emits a separate six-count lāzim annotation (176, 183–184). The written alif in sourced forms such as *faʾtū*, *yaʾtiyannakum*, and *ataʾmurūna* can represent ibdāl of the sākin first-radical hamzah after fatḥah (214–215). In the 2:12 *alā* example, the hamzah belongs instead to the cross-word ḍamm/fatḥ treatment (209–212).
- **Inclination:** lexical dhawāt al-yāʾ, selected endings in the eleven sūrahs, the rāʾ-alif chapter, the *raʾā* family, the opening letters, and the full inclination in Ṭā-Hā (291–315, 321–338, 646–649, 738–741). In connection the same rule of 296 decides the endings written as yāʾ. At the discussed sites, both the printed fatḥ and the selected taqlīl are transmitted readings; the *yaṣlā* family also couples the lām's weight to the vowel (315, 361–362; al-Wāfī). The chosen badal setting limits the available options under al-Qāḍī’s default practice below.
- **Rāʾ and lām:** al-Azraq's selected light-rāʾ patterns, blocking letters, names and stop choices (343–357), and heavy-lām conditions, optional separated/stop forms, and the lām–dhawāt coupling (359–362). At the six *nuthur* endings in al-Qamar the default stop is heavy, and at *yasr* (89:4) and *fa-sri* (11:80, 15:65, 44:22) it is light. Both weights are available with sukūn. Rawm keeps the light rāʾ (355–358 and al-Nashr II, pp. 109–111).
- **Stop and yāʾ:** the present stop pass handles selected original-vowel sukūn/rawm/ishmām, feminine endings and their written open-tāʾ forms (367–378). It rejects a requested rawm/ishmām when eligibility is unavailable or not established. The lexical yāʾ al-iḍāfah pass covers the fourteen before the article, four before bare hamzat al-waṣl, and selected qaṭʿ and consonant cases, including *bi-muṣrikhiyya* (390–419, 798–799). The additional-yāʾ pass covers the named cases in 420–438 and distinguishes retention in waṣl from deletion at a stop. Full yāʾ and stop coverage is not proven.

## Options

Pass `mode`, `stopAt`, `startFresh`, `openingMimAllah` (6 by default or 2 in joined 3:1), `previousSurahWasl` and `basmalah` directly to `annotateVerse`. `openingMimNaql` belongs inside `riwayah` and concerns *aḥasiba*. A pause separates the paired passages. It can change alternatives elsewhere without changing a remote selection.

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
| `openingMimNaql` | 2, **6** | The opening mīm before *aḥasiba*, when joined (176, 226; al-Wāfī presents six first). |
| `doubleHamzaFath` | **`ibdal`**, `tashil` | Second open hamzah in one word (183–184). |
| `doubleHamzaWords` | **`ibdal`**, `tashil` | Same-vowel hamzahs across words (206–208, 212). |
| `haulaiIn` | `ibdal`, `tashil`, `ibdal-ya`; omitted follows `doubleHamzaWords` | Three readings of *hāʾulāʾi in* (207–208). |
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
| `alanIbdalLength` | **2**, 4, 6 | Replacement in the interrogative *āl-ān* sites; the four-count analysis is discussed by al-Ṣafāqusī and Ibn al-Jazarī. |
| `alanBadal`, `ulaBadal` | **`qasr-only`**, `three-lengths` | Separate policies for the cited *āl-ān* and *ʿādan al-ūlā* cases (174, 230–233). |
| `startOnNaqlArticle` | **`hamzat-wasl`**, `lam` | Fresh start after naql to article lām (226, 233). |
| `jarJabbar` | `fath`, **`taqlil`** | Optional *al-jār* and *jabbārīn* (321–325). |
| `arakahum` | `fath`, `taqlil`; omitted follows `dhawatAlYa` | *arākahum* (314–315). |
| `stricterTahrirat` | `false`, **`true`** | Apply al-Qāḍī's pairing practice; `false` exposes the individually transmitted readings without asserting every pairing. |
| `lamAlifSeparated`, `lamStop` | **`taghliz`**, `tarqiq` | Alif-separated lām and lām made sākin at a stop (361–362). |
| `mahyaya` | **`sukun`**, `fath` | Yāʾ of *maḥyāya* (413). |
| `kitabiyahHa` | **`sukun`**, `naql` | *kitābiyah innī* (234); al-Wāfī prefers sukūn. |
| `maliyahHa` | **`sakt`**, `idgham` | *māliyah halaka* (276, 234), coupled to the preceding choice as described below. |
| `raTanwinFath`, `raHayran` | **`tafkhim`**, `tarqiq` | Specified rāʾ exceptions (346–347). |
| `raMisrStop` | **`tafkhim`**, `tarqiq` | Stop on Miṣr (355–357). |
| `raZaidahStop` | `tafkhim`, `tarqiq`; omitted uses the word’s preferred weight | Stop on rāʾ whose following yāʾ is dropped: *nuthur*, *yasr*, *fa-sri* and *al-jawār* in all three sūrahs (355–358; al-Nashr II, pp. 105, 109–111). |
| `raQitrStop`, `raFirq` | **`tarqiq`**, `tafkhim` | Stop on qiṭr; *firq* (349–351, 355–357). |
| `noonQalam` | **`idgham`**, `izhar` | Nūn wa-l-qalam (281). |
| `nakhluqkum` | **`complete`**, `partial` | The two assimilations in *nakhluqkum*; the first is the more widely used reading (139–140). |
| `taamanna` | **`ishmam`**, `ikhtilas` | Nūns in *taʾmannā* (773–774). |
| `surahBoundary` | `basmalah`, **`sakt`**, `wasl` | Consecutive sūrahs (100–103, 107). |
| `beforeBaraa` | `waqf`, **`sakt`**, `wasl` | Before Barāʾah, without basmalah (105, 107). |
| `stopVowel` | **`sukun`**, `rawm`, `ishmam` | Supported stop endings; non-eligible selections are rejected for the stop asked for (367–370, 373). A sūrah’s last word stopped by sakt falls back to sukūn. |
| `stopHaKinayah` | **`restricted`**, `allow-all` | The two approaches to rawm/ishmām on the currently recognized pronominal hāʾ forms (374–375). |

`maddMuttasil`, `maddMunfasil`, and `maddLazim` must each be 6 for this parameter set. Invalid values and al-Qāḍī's incompatible pairings below are rejected by default. The default badal of four is the length al-Dānī reports in *al-Taysīr* from the Egyptian teachers of Abū Yaʿqūb al-Azraq. The poem names short first and medium last (171–172). For matching hamzahs across words the poem names tashīl first (206) and *al-Taysīr* gives only that. The default ibdāl is the reading of most of al-Azraq’s Egyptian transmitters according to *al-Nashr* I, p. 384. For verse endings with feminine *hāʾ*, al-Wāfī explicitly permits fatḥ and taqlīl, apart from the fixed rāʾ case *dhikrāhā*; the selected taqlīl is a valid alternative to the printed fatḥ. In the non-verse-ending *yaṣlā* class, al-Wāfī gives both fatḥ with heavy lām and taqlīl with light lām, and prefers the former; the implementation defaults to the latter.

## Al-Qāḍī's combination practice

`transmittedReadings` names every reading transmitted for the place, each with the work that states it and the condition under which it applies. `wajh.options` holds only the choices compatible with the current settings, so it can be shorter. Where the poem gives one reading and a commentary the other, each cites its own work. For the rāʾ after a dropped yāʾ, for example, heavy rāʾ rests on 355–358 and light rāʾ on *al-Nashr* II, pp. 110–111.

Al-Qāḍī gives the following pairings in *al-Budūr al-zāhirah*, al-Baqarah, on *li-Ādam* and *min āyah … shayʾ*. The pairings are his presentation of the Shāṭibiyyah readings; they are not explicitly stated as a table in the poem or al-Wāfī. They are applied by default. Setting `stricterTahrirat: false` exposes the individual readings without claiming that every resulting combination is transmitted.

| Badal | Dhawāt al-yāʾ | Līn mahmūz |
| --- | --- | --- |
| 2 | fatḥ | 4 |
| 4 | taqlīl | 4 |
| 6 | fatḥ or taqlīl | 4 or 6 |

These settings illustrate how to put the global choices together with `stricterTahrirat: true`. Local restrictions still apply.

| `maddBadal` | `dhawatAlYa` | `maddLinMahmuz` | `maddArid` |
| --- | --- | --- | --- |
| 2 | `fath` | 4 | 2 |
| 4 | `taqlil` | 4 | 4 |
| 6 | `taqlil` | 6 | 6 |

For example, setting only `maddArid: 2` leaves the default badal at 4 and can be rejected when the two occur in a joined passage. Use the first row, or set `stricterTahrirat: false` to lift al-Qāḍī's pairing; that setting does not establish every combination as transmitted.

Al-Qāḍī states the same four badal–yāʾ combinations whether badal precedes or follows the yāʾ word. In the specific sequence *yā banī Ādam … sawʾāt … al-taqwā*, al-Qāḍī and al-Ṣafāqusī list five readings: badal 2 with fatḥ and unextended wāw; badal 4 with taqlīl and either unextended or medium wāw; and badal 6 with unextended wāw and either fatḥ or taqlīl. Al-Wāfī al-Wāfī independently states the four internal *sawʾāt* pairings. Al-Wāfī al-Wāfī and al-Qāḍī in al-Anfāl give the two readings of *arākahum*, but the passages inspected do not state a separate badal-pairing table for it. The parameter is independent; that does not establish every pairing as transmitted.

An order-dependent refinement that changes this set according to which word comes first is not stated in the poem or al-Wāfī passages consulted. Al-Qāḍī instead gives the same set in both orders. No different order-dependent table is enforced here.

Ibn Barrī's *al-Durar al-lawāmiʿ* is a useful comparison, not a substitute for the Shāṭibiyyah's enumerated ways: lines 73 and 79–84 discuss badal, its named exceptions, līn and stops; 147–155 distinguish rāʾ words, *arākahum*, hāʾ endings, *al-jār* and *jabbārīn*. His line 175 gives heavy rāʾ for the *sitran* class, whereas al-Shāṭibī 346 and al-Wāfī give the two readings implemented here. Lines 176 and 184 support light first and stopped final rāʾ in *bi-shararin*, and line 179 records the alternative in *firq*.

For *yuʾākhidh*, Ibn Barrī 79 and the wording of al-Shāṭibiyyah 174 suggest a disagreement. Al-Dānī reports consensus for qaṣr, and *al-Nashr* I, p. 340 explains the poem’s wording as a misunderstanding of *al-Taysīr*. Al-Wāfī on 171–175 agrees. The engine gives two counts, and the annotation’s derivation says why.

For verse-ending inclination in all eleven sūrahs—Ṭā-Hā, al-Najm, al-Maʿārij, al-Qiyāmah, al-Nāziʿāt, ʿAbasa, al-Aʿlā, al-Shams, al-Layl, al-Ḍuḥā, and al-ʿAlaq—al-Qāḍī and al-Ṣafāqusī prefer the later Madinan count; they also report al-Dānī's earlier Madinan approach (*al-Budūr*, Ṭā-Hā p. 207; *Ghayth*, pp. 389–390). Al-Dānī's *al-Bayān*, Ṭā-Hā pp. 182–183, counts both *minnī hudā* and *zahrata l-ḥayāti d-dunyā* in both Madinan counts, so Warsh's latter ending has fixed taqlīl. Both counts leave *fa-ammā man ṭaghā* in al-Nāziʿāt outside the verse endings, giving Warsh both readings. They differ on *ilāhi Mūsā* in Ṭā-Hā: the preferred later count leaves it non-final and permits fatḥ, while the earlier count makes it an ending. At *man tawallā* (53:28), the mnemonic on p. 390 of *Ghayth* and the book’s own list of non-endings in al-Najm agree with al-Dānī (*al-Bayān*, p. 233) and al-Qāḍī (*al-Budūr*, p. 309). A sentence on p. 389 reverses that assignment. The implementation uses the later Madinan count and permits both readings at 20:86 and 53:28.

At 19:25, *qarrī* ends in a true long yāʾ and has no alif to incline at a stop.

The relationship of *al-jār* and *jabbārīn* to the yāʾ words has more than one transmitted practice. On 4:36 al-Qāḍī records three ways of combining *shayʾan*, *al-qurbā/al-yatāmā*, and *al-jār*; al-Ṣafāqusī (al-Nisāʾ, p. 169) gives the eight combinations with independent fatḥ or taqlīl of *al-jār*. On 5:24 al-Qāḍī records both independent choices for *Mūsā* and *jabbārīn* and a practice pairing their readings. The independent selections represented here follow one recorded practice; the competing restrictions are not asserted as universal.

Al-Wāfī al-Wāfī gives 2/4/6 for badal after a fixed hamzah and after hamzah changed by naql, tashīl, or ibdāl, with the exceptions it lists. For *jāʾa āli*, al-Wāfī specifies three badal lengths with tashīl and two ibdāl lengths, giving five readings. Al-Qāḍī (al-Baqarah, pp. 20–21, *āmannā … al-ākhir*) states that an ordinary badal and a badal changed by naql are equalized; he applies the same equalization to a preceding badal and the badal after tashīl in *jāʾa āli* (al-Ḥijr, p. 177). The engine's `maddBadal` is a single global selection and follows this equalization. Al-Wāfī al-Wāfī also reports the two policies for the second alif of interrogative *āl-āna* and for *ʿādan al-ūlā*.

At connected *āl-āna*, al-Qāḍī (Yūnus) permits only a short second alif when the first replacement is short; the long replacement and tashīl each permit the three badal lengths. Al-Ṣafāqusī (*Ghayth*, Yūnus pp. 293–296) and Ibn al-Jazarī (*al-Nashr* I:357–358) also discuss a four-count first alif under the obligatory-badal analysis, paired in isolation with a two- or four-count second alif. Al-Ṣafāqusī gives further restrictions when a preceding *āmantum* is joined. He gives different combinations at a stop on the word. The local alternatives for *āl-āna* and *jāʾa āli* hold the other selected parameters fixed. The lām derivations identify al-Qāḍī's badal pairing and state that `stricterTahrirat: false` lifts it.

For a stop on *āl-āna* after a six-count *āmantum*, *Ghayth* p. 292 says that four counts on the first alif leaves two stopped readings, without identifying those two in that passage. The implementation flags this selected first-alif reading and does not claim the three displayed stop lengths are all established for that combination.

At 10:51 in connection, read triples in the order *āmantum*, first alif, second alif. Al-Ṣafāqusī accepts 2/6/2 and reports his teacher’s objection (*Ghayth*, p. 294). Al-Qāḍī includes 4/6/2 in his third case, while *Ghayth* pp. 295–296 rejects it. Both selections carry a flag on the first alif. A pause between the two words removes that earlier constraint, as does starting on *āl-āna* at 10:91. With strict pairing, a connected four-count first alif also limits the earlier badal to four.

In *āl-āna*, the interrogative rule carries the first replacement's length. The second alif is carried by `madd-badal` in connection and by `madd-arid-lissukun` at a stop.

For stopping, al-Wāfī gives ʿāriḍ 2/4/6 and al-Wāfī includes *maʾāb*, a badal word, among its examples. For non-hamzah līn at a stop, al-Wāfī gives unextended/4/6; when the final letter is hamzah, it retains Warsh's 4/6 līn-mahmūz readings. Al-Qāḍī on *āmanū … ṭūbā … maʾāb* gives the stop length as at least the preceding badal: 2 permits 2/4/6, 4 permits 4/6, and 6 permits 6. On *ʿallama Ādama … ṣādiqīn* (2:30), he applies the same relationship; al-Ṣafāqusī instead permits all three stop lengths with each badal length. The latter conflict is flagged if the broader choice is selected.

For one vowel with two causes, these examples make the distinction concrete: the continuing hamzah cause governs *shayʾ* at a stop, so the ordinary unextended stop-līn choice cannot shorten it; at stopped *maʾāb*, the ʿāriḍ reading supplies the single duration rather than a second one added to badal. It is never shorter than the badal chosen for that word: 2 permits 2/4/6, 4 permits 4/6 and 6 permits 6 (*al-Nashr* I, p. 361, on *yastahziʾūn*, *muttakiʾīn* and *al-maʾāb*; *Ghayth*, p. 58). *Isrāʾīl* and *al-qurʾān* are excepted from badal (173) and keep all three. This is separate from al-Qāḍī's comparison of a preceding badal with a later stopped vowel.

Al-Wāfī on 234 also pairs sukūn in *kitābiyah innī* with sakt in *māliyah halaka*, and naql in the first with idghām in the second. The engine rejects the other two pairings and infers the corresponding value if only one is supplied. Its default follows the sukūn reading al-Wāfī calls stronger. The supplied muṣḥaf writes that sukūn at the first junction but shaddah at the second, so one globally coupled default cannot simultaneously reproduce both written choices. The latter sakt is the specific permitted hāʾ junction, not a Ḥafṣ sakt site.

For the recognized pronominal hāʾ vocabulary, `restricted` follows the first approach described by al-Wāfī on 374–375: rawm and ishmām are unavailable after ḍammah, kasrah, or a sākin wāw or yāʾ. `allow-all` follows the second approach; the ordinary vowel conditions still apply. The hāʾ vocabulary is deliberately incomplete, so an unrecognized word can still reject a requested stop method.

### Starts and vowel length

A feminine noun written with open tāʾ keeps it at a stop (376–378), also behind two joined letters as in *wa-bi-niʿmati* (16:72). At 7:136 the spelling of *kalimah* is disputed. This edition writes hāʾ, while *al-Nashr* II, p. 130 lists the word with tāʾ, so the note names both stops.

In twelve verbs the lām after hamzat al-waṣl begins the root, as in *iltaqā*, *iltaffat* and *ilʿan*. They start with kasrah (al-Jazariyyah 101) and take no label of the article’s lām.

The imperatives *iʾti* and *īdhan* with their endings, and *uʾtumina*, start with a long vowel of two counts alone (174). They are recognized in a passage cut out of its verse too. A start on *al-ism* (49:11) has two ways, *a-lismu* and *lismu*. Al-Wāfī on 233 allows both to every reader and *al-Nashr* I, p. 416 prefers the first. `startOnNaqlArticle` selects between them.

At 2:282, stopping after word 14 starts word 15 afresh. The opening hamzat al-waṣl takes ḍammah. The replacement receives `ibdal-hamzah` and `madd-badal` fixed at two (174, 214–215). In connection the preceding kasrah determines the substitute, with `madd-tabii` of two. Stopping on the word itself leaves that initial length intact. A substitution immediately before a consonant made sākin by the stop follows 176.

Ṭuwā has no tanwīn for Nāfiʿ (872–873). Its alif sounds before the wāw in 20:12 and drops before the connecting hamzah in 79:17. Both stops restore the long vowel. The wāw of the name is consonantal.

The written article alif and the carrier following a naql lām are not themselves natural madd; the original long alif in *al-ākhirah* remains badal. The final alif of *anā* is omitted in connection except before an open or ḍamm qaṭʿ hamzah and returns at a stop (521; al-Wāfī). The alif after plural wāw is a silent separator. The long wāw is dropped in connection before the sākin after a following hamzat al-waṣl and returns at a stop; the same meeting-of-sākinayn principle applies to other final madd letters (171–175; al-Wāfī). A written separator also follows the moving wāw in the source-aligned subjunctive forms such as *yaʿfuwa*; the alif of the dual *dhawā* is pronounced. The interrogatives *a-alidu* and *a-amintum* have two-count ibdāl or tashīl (183–184; al-Wāfī), rather than the usual badal lengths. The substitutions in *biʾr*, *biʾsa* and *al-dhiʾb* follow 222 (al-Wāfī).

At *aw-amina* (7:97 in this edition), Nāfiʿ's conjunction has a sākin wāw and Warsh transfers the following hamzah's vowel to it (226, 692; al-Wāfī on 692). A final alif written as bare maqṣūrah is likewise omitted before a following waṣl consonant, as in *ilā al-nār*, and returns at a stop (335–336). Inclination identifies the quality of a sounded alif; its natural two-count length is recorded separately when no stronger length applies (168; al-Wāfī on 168–170).

The lām of the divine name and its unwritten long vowel are annotated in the covered spellings. The long vowel takes ʿāriḍ at a stop. The rāʾ of *ishraḥ* is heavy because the waṣl vowel is temporary, whereas the original kasrah transferred in *al-irbah* and *al-ikrām* can lighten rāʾ (343–344, 349; al-Wāfī). A deleted final additional yāʾ exposes the preceding qalqalah letter at a stop (420, 422, 423–438, 1158). The ṭāʾ in *basaṭta* and comparable forms merges partially into tāʾ with its iṭbāq retained (274–275).

Two development checks, `tools/riwayat/letter-ledger.ts` and `tools/riwayat/alignment-ledger.ts`, look for letters without a length and for contradictions, and compare the lengths with the aligned words. They detect faults in defined classes. They do not establish that every sound is right.

A stop restores every final alif dropped before tanwīn or a connecting hamzah. If it is written as yāʾ it takes fatḥ or taqlīl, except in the five words of 296: *ʿalā*, *ilā*, *ḥattā*, *ladā* and *mā zakā*. *Al-aqṣā*, *aqṣā* and *ṭaghā* are written with alif and belong with them (291, 335–338). The choice is filtered by al-Qāḍī’s table under the default practice. After rāʾ and at the verse endings of the eleven sūrahs taqlīl is fixed. At *kiltā* (18:33) the grammarians differ over the alif. *Al-Nashr* II, p. 79 accepts both readings and leans to fatḥ. The engine selects fatḥ and names both.

A stop makes a last moving wāw after ḍammah, or yāʾ after kasrah, a long vowel of two counts. *Huwa*, *hiya* and the six verbs like *yaʿfuwa*, written with a silent alif, all follow this (*al-Nashr* I, p. 352). After hamzah the restored yāʾ is a badal with its three lengths, as in *ābāʾī* (12:38), *duʿāʾī* (71:6) and *shurakāʾī* (18:52) (*al-Nashr* I, pp. 343–344, by analogy). With rawm the letter keeps part of its vowel and has no length.

A stop also silences the small wāw or yāʾ which links a pronoun or plural mīm. An opening letter is recited as its name, so a stop on it offers neither rawm nor a second length.

After tanwīn, the derivation of `hamzat-wasl` names the vowel which the nūn of the tanwīn takes. It is ḍammah where the third letter of the next word has a lasting ḍammah, as in *baʿḍin unẓur*, and kasrah otherwise (495–498). The written text shows neither.

The rāʾ after *li-* and the article, as in *lil-raḥmān* and *lil-rusul*, is heavy: the preposition is a separate word (352, with Abū Shāmah).

A sūrah’s last word is written for a join to the next sūrah. Joined to the basmalah it follows the bāʾ instead: *wa-qtarib* and *fa-rghab* merge into it, the mīm of *amthālakum* is concealed before it, and the alif of *ihtadā* is sounded.

At a fresh start, `hamzat-qat` identifies a restored initial qaṭʿ hamzah where its vowel is absent from the written Warsh form. This includes a word whose hamzah changed only because of the hamzah before it (212). `wajh.selected` gives `fatha`, `kasra`, or `damma`; the connected naql is evidence only and is not emitted across the stop. The label is emitted when the aligned source and the transmitted reading establish the vowel.

## What a stop offers

### Rawm and ishmām

- Rawm belongs to an original ḍammah or kasrah, ishmām to an original ḍammah
  (367–372). Tanwīn and the case or building vowel of a noun or verb count as
  original. A fatḥah has neither.
- A vowel which only joins two words has neither (373). This covers the
  imperatives *wa-qtarib* (96:20), *wa-nḥar* (108:2) and *jāhid* (9:74, 66:9),
  and *iltaffat* (75:28).
- A plural mīm and the feminine *hāʾ* have neither (373). The mīm of *yaḥkumu*,
  *taktumu* and their like belongs to the root and has both.
- The hāʾ of *yantahi* and *tantahi* is a root letter whose kasrah lasts, also
  before a connecting hamzah (33:60).
- A vowel which meets a sākin inside its own word lasts, because that sākin is
  still there at the stop (*al-Nashr* II, p. 122). So every doubled last letter
  with ḍammah or kasrah has rawm, *yushāqqi* (59:4) included (Abū Shāmah,
  p. 271). *Yawmaʾidhin* and *ḥīnaʾidhin* have none: their kasrah only met the
  tanwīn, which the stop removes.
- *Arjihī* has sukūn alone (*al-Taysīr*, p. 111).
- The pronoun *hāʾ* after ḍammah, kasrah, or a sākin wāw or yāʾ has them only
  under `stopHaKinayah: "allow-all"`. After other sounds both approaches allow
  them (374–375). The hāʾ of *hādhihi* is treated the same way (Abū Shāmah,
  p. 105).
- A final hamzah keeps them when a silent alif or yāʾ carries it, as in
  *al-malaʾu* and *tilqāʾi* (370; *al-Nashr* I, pp. 448, 451).
- An opening letter is recited as its name and ends in sukūn, so it has neither.

### Length

- Stop lengthening needs a long vowel directly before the last sounded letter
  (176). *Ḥimārika*, *wa-bi-dārihi* and *fal-yuwaddi* have none.
- When the long vowel is itself a badal, the stop is not shorter than the badal
  chosen (*al-Nashr* I, p. 361). *Isrāʾīl* and *al-qurʾān* are excepted (173).
- *Sāla* (70:1) and *iʾti* (10:15) have a replaced hamzah before the last letter
  and take the lengths of 176 (214–215, 1081).
- With rawm the last vowel is still heard, so the long vowel before it keeps
  its ordinary two counts (al-Wāfī on 168–170 and 365–370).
- A last moving wāw after ḍammah, or yāʾ after kasrah, becomes a long vowel at
  the stop (*al-Nashr* I, p. 352).

### Starts

A start on the article after naql may begin with hamzat al-waṣl or with the
moving lām (233). With the lām the badal after it is short. *Al-ism* (49:11) has
the same two starts. Where a wāw, bāʾ, fāʾ or lām is joined before the article
one starts on that letter, and the badal keeps its three lengths.

## Known limits

- With the default options 22 places are `flagged` in each mode. They concern which written letter is silent, or the origin of a word, and not what is heard. [The list](../../RESIDUE-WARSH.md#flags-with-the-default-settings).
- **Starts on a hamzah printed without a vowel.** The edition leaves out the vowel at the start of some words, because the word is joined to the one before it. `annotateVerse` names that vowel in the `hamzat-qat` entry. When a passage is cut out and passed to `annotate`, it does not.
- **Marks missing from the file.** In these words of `warshData_v10.json` a vowel, sukūn or shaddah is not written. The library returns the text as it is and does not add the mark, so an entry that rests on it can be missing: 3:60 (the fāʾ of *fa-najʿal*), 8:55, 18:31, 33:72 and 58:10 (the opening wāw), 18:52 (*annahum*), 27:66 (*burhānakum*), and 19:88, 20:106 and 34:23 (the shīn of *al-shafāʿah*). At 43:58 *jadalan* has one fatḥah and no small mīm for its tanwīn; its entries are right all the same. The list comes from a search of the file and may not be complete.
- Al-Qāḍī's pairing of the choices is applied by default. With `stricterTahrirat: false` a combination may be one that nobody transmits.
- The [limits that all seven share](README.md#limits-that-all-seven-share).
