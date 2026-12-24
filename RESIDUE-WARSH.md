# Warsh evidence and remaining questions

This file uses the verse numbers of KFGQPC Warsh v10. Word indices and character offsets start at zero. The [display guide](docs/warsh-safe-rules.md) explains how to read the output. What the output was compared with is told in [the page of all recitations](docs/riwayat/README.md#status).

## Flags with the default settings

There are 22 flagged annotations per mode across 6,214 verses. They concern written seats or word origins. The sources agree on what is heard in all 22 places. The uncertainty belongs to the analysis attached to a particular letter. Keep the independent length and reading annotations separate.

| Rule | Sites | What remains uncertain |
| --- | --- | --- |
| `silent` | 2:178, 2:196, 5:102, 59:2, 65:10 | In the vocative *yā ulī*, Ibn al-Jazarī considers the wāw probably extra, and also records an analysis in which it carries the hamzah. See *al-Nashr* I, p. 456. |
| `silent` | 7:102, 10:75, 10:83, 11:97, 23:47, 28:32, 43:45 | In *malaʾihi* and its forms, al-Dānī and al-Shāṭibī identify the yāʾ as extra. Ibn al-Jazarī identifies the alif. See *al-Nashr* I, p. 454. |
| `silent` | 6:35 | In *nabaʾi*, the authorities differ over the alif and yāʾ. See *al-Nashr* I, p. 452. |
| `silent` | 7:145, 21:37 | In *sa-urīkum*, al-Dānī identifies the wāw as extra and Ibn al-Jazarī prefers the alif. See *al-Nashr* I, p. 456. |
| `silent` | 3:144, 21:34, 51:47, 68:6 | In *a-fa-in*, *bi-aydin* and *bi-ayyikum*, Ibn al-Jazarī identifies the alif as extra and records the alternative yāʾ analysis. See *al-Nashr* I, p. 457. |
| `ibdal-hamzah` | 70:1 | Nāfiʿ reads *sāla*. Al-Shāṭibiyyah 1081 and al-Wāfī allow three origins for the alif, from hamzah, wāw or yāʾ. |
| `ibdal-hamzah` | 90:20, 104:8 | Nāfiʿ reads *mūṣadah* with wāw (1114). Al-Wāfī discusses *āṣada* and *awṣada* when explaining al-Sūsī on 220. That discussion leaves the origin open. |

## Choices which need a warning

The defaults avoid the following disputed combinations. The derivation and `transmittedReadings` of the annotation name both sides. A triple at 10:51 gives the length in *āmantum*, the first alif of *āl-āna*, then the second alif. These earlier-word conditions end at a pause before *āl-āna*. They do not apply to 10:91.

| Condition | Evidence and treatment |
| --- | --- |
| 10:51, connected 2/6/2 | Al-Ṣafāqusī allows it and records his teacher’s objection in *Ghayth al-nafʿ*, p. 294. The first alif is flagged. |
| 10:51, connected 4/6/2 | Al-Qāḍī permits it in *al-Budūr*, Yūnus, case three. *Ghayth*, pp. 295–296 reports the earlier permission and rejects it. The first alif is flagged. |
| 10:51, preceding six and first alif four, stopping on *āl-āna* | *Ghayth*, p. 292 mentions two remaining ways without naming the pair. The isolated stopped lengths in *al-Nashr* I, pp. 357–358 do not decide this combination. The first alif is flagged. Do not advertise the three general stop lengths as verified for this setting. |
| 2:30, shorter stopped *ʿāriḍ* after a longer badal | Al-Qāḍī gives 18 combinations at *ṣādiqīn*. Al-Ṣafāqusī gives 27 there. Strict pairing rejects the shorter stop. With `stricterTahrirat: false` the disputed stop is flagged. |

These single places have two readings, or a reading which the poem does not state. The output names both and says which it selects.

| Place | Evidence and treatment |
| --- | --- |
| Stop on *kiltā* (18:33) | The Kūfans take the alif as a dual ending, which leaves fatḥ. The Baṣrans take it as feminine, which gives taqlīl. *Al-Nashr* II, p. 79 accepts both and leans to fatḥ. Fatḥ is selected. |
| Stop with sukūn on *nuthur*, *yasr*, *fa-sri* and *al-jawār* | The poem’s general rule gives heavy rāʾ (355, 358). *Al-Nashr* II, pp. 110–111 allows light rāʾ as a sign of the dropped yāʾ and prefers it in *yasr* and *fa-sri*. It counts *al-jawār* with *yasr* on p. 105 without repeating the choice there. |
| Stop on *ābāʾī*, *duʿāʾī* and *shurakāʾī* | Ibn al-Jazarī applies the badal lengths by analogy and says he found no text on it (*al-Nashr* I, pp. 343–344). |
| Stop on *kalimah* at 7:136 | *Al-Nashr* II, p. 130 lists it with tāʾ. Ghayth, al-Aʿrāf, reports a dispute over the spelling and relies on tāʾ. This edition writes hāʾ, and the stop follows it. |
| Stop on *hādhihi* | Abū Shāmah, p. 105 joins its hāʾ to the pronoun, which leaves sukūn after kasrah (374). *Al-Nashr* II, p. 123 allows rawm on every fixed kasrah without naming this word. Rawm is offered only under `stopHaKinayah: "allow-all"`. |
| Default badal of four counts | The poem names two first (171–172). *Al-Taysīr* reports four from the Egyptian teachers of Abū Yaʿqūb. All three lengths are available. |

Al-Shāṭibiyyah gives individual readings. Some pairings depend on later authorities. The engine uses al-Qāḍī’s restrictions by default. It preserves the independent treatment of *al-jār* and *jabbārīn* documented in [the options guide](docs/riwayat/warsh.md). Disabling strict pairing gives no guarantee that two individually transmitted choices can be read together.

## Questions resolved in the review

- **Verse counting.** The later Madinan count gives both fatḥ and taqlīl at *ilāhi Mūsā* (20:86), explicitly in *al-Budūr*, Ṭā-Hā, p. 207. For *man tawallā* (53:28), al-Dānī in *al-Bayān*, p. 233 assigns the ending to the Syrian count alone. The mnemonic in *Ghayth*, p. 390 and its list of non-endings in al-Najm agree, correcting an isolated reversal on p. 389.
- **Two open hamzahs.** *Ghayth* on Fuṣṣilat explicitly gives Warsh both readings at 41:43. The general treatment in 183–184 and the wording on 185 must be read with that attribution.
- **Five exclusions from the equal-position ibdāl comparison.** At 4:151 and 48:10 the verbs have Nāfiʿ’s nūn rather than Ḥafṣ’s yāʾ (611–612, 1041). The substitution follows 214–215. Al-Wāfī on 224 names *al-nasīʾ* at 9:37. The other two are the *mūṣadah* words above. All five receive annotations.
- **Word boundaries.** [The alignment guide](docs/riwayat/alignment.md) distinguishes one-word matches from groups. Warsh has 116 gaps in one-word correspondence, Qālūn 118. The gaps have documented causes. Group letters can locate a hamzah without authorizing a borrowed vowel.

## Limits of the checks

The letter ledger detects contradictions and missing lengths in defined classes. Its provisional letter categories do not certify every sound. Independent source alignments cannot decide all original vowels, especially on arbitrary text or an incomplete corpus. The checks cover the supplied edition, the tested settings and the individual passages described above. They do not establish every combination of optional settings across a continuous multi-verse performance.
