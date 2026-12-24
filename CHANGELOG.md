# Changelog

## 1.0.0 (not yet released)

Seven more transmitters, all by the way of al-Shāṭibiyyah. Ḥafṣ stays the
default, and its bundled text is the same.

**New recitations**

| Recitation | Export | What it brings |
| --- | --- | --- |
| Warsh, by al-Azraq | `WARSH_AZRAQ` | The hamzah's vowel moved to the letter before it (naql), madd badal and līn before hamzah, taqlīl, light rāʾs and heavy lāms, and the pairing of these choices by al-Qāḍī |
| Qālūn, by Abū Nashīṭ | `QALUN` | The plural mīm still or linked, separated madd of 2 or 4, softened hamzahs, naql in a few words |
| Shuʿbah | `SHUBAH` | His 368 word readings, inclination, his own mergers, no light pause at the four places of Ḥafṣ |
| al-Bazzī | `BAZZI` | The plural mīm and the pronoun hāʾ linked, 31 verbs with a doubled tāʾ, the added hāʾ when stopping on *fīma* and its like |
| Qunbul | `QUNBUL` | The same links, and his own treatment of two hamzahs |
| al-Dūrī | `DURI_ABU_AMR` | Inclination and taqlīl, mergers of still letters, separated madd of 2 or 4 |
| al-Sūsī | `SUSI` | The great merger, and the still hamzah replaced |

Load the text of the recitation and pass both:
`annotateVerse(2, 3, { riwayah: WARSH_AZRAQ, corpus: loadRiwayahCorpus(json) })`.
The text is that of the King Fahd Complex. It is **not in the package**; where to
get it, and on what terms, is in
[docs/riwayat](https://github.com/mwiederrecht/ghunna/blob/main/docs/riwayat/README.md).
The same page says what the output was compared with. No qualified reader has
reviewed it. Each transmitter has a page with his options and known limits.

**Ḥafṣ: three corrections at a stop**

Over every verse in the three modes, and a stop on every word, these are the only
entries that differ from 0.2.0.

- Rawm is no longer offered on lākini and jāhidi before a connecting hamzah
  (2:253, 3:198, 4:162, 4:166, 7:143, 9:73, 9:88, 19:38, 39:20, 66:9). The i is
  only there to reach the next word.
- Rawm and ishmām are offered on a hāʾ that belongs to the word itself:
  fawākihu (23:19, 37:42), wujūhu (20:111, 67:27), wujūhi (22:72, rawm only).
- Rawm is offered on yushāqqi (59:4). The qāf is doubled, so its i has its cause
  in the word itself.

**If you use only Ḥafṣ: what can break**

- **`RuleId` has 29 new values.** None of them appears in Ḥafṣ output, but a
  `switch` that must cover every `RuleId`, or a `Record<RuleId, …>`, no longer
  compiles until it has them. They are `naql`, `taqlil`, `farsh`, `ikhtilas`,
  `taamanna`, `madd-lin-mahmuz`, `lam-taghliz`, `lam-tarqiq`, `fath-ra`,
  `dhawat-al-ya`, `ibdal-hamzah`, `hadhf-hamzah`, `tahqiq-hamzah`,
  `hamzatayn-kalima`, `hamzatayn-kalimatayn`, `hamzat-qat`, `sila-mim-jam`,
  `sila-ha-kinayah`, `qasr-ha-kinayah`, `idgham-riwayah`, `izhar-riwayah`,
  `izhar-mutajanisayn`, `ya-idafah`, `ya-zaidah`, `ishmam-vowel`, `waqf-vowel`,
  `waqf-rasm`, `waqf-ta-marbuta` and `surah-boundary`.
- **`SourceRef.text` has one new value, `durar`** (Ibn Barrī's al-Durar
  al-lawāmiʿ). The same applies to it.
- **`tokenize` takes a second argument**, `{ profile }`. `texts.map(tokenize)` no
  longer compiles. Write `texts.map((t) => tokenize(t))`.
- **The full package is larger.** Its CommonJS build grew from 1.5 to 3.3 MB
  (331 KB to 738 KB gzipped), because it carries the tables of all recitations.
  `ghunna/core` still holds Ḥafṣ only and stays small (77 KB, 20 KB gzipped).

Nothing that 0.2.0 exported was removed, and `RULE_META` still holds the same 41
rules.

**New for code**

- Exports: the seven parameter sets above, `loadRiwayahCorpus`,
  `RECITATION_RULE_META` (names for `hamzat-qat` and `hadhf-hamzah`), and the types
  `RiwayahCorpus` and `TransmittedReading`. They are in `ghunna`, not in
  `ghunna/core`.
- `annotateVerse` takes `corpus`, `basmalah` (joining two sūrahs),
  `previousSurahWasl` and `openingMimAllah`. The result can carry `basmalah`.
- An annotation can carry `counts` (the length in ḥarakāt), `wajh` (the way
  selected and the ways open), `transmittedReadings`, `otherCitations`, `tahrirat`,
  `idghamFamily`, `boundaryWays`, and in mode `both` `contexts`. All are optional.
- `RiwayahParams` has many new options, all optional.

**Known limits**

- The limits of Ḥafṣ listed under 0.2.0 stand. The note on the open tāʾ covers
  only the nouns that al-Jazariyyah lists, so ghayābat (12:10, 12:15) has none in
  Ḥafṣ, though it has one in Shuʿbah.
- The seven recitations need the whole text of their own edition. A text that is
  incomplete, or that belongs to another recitation, is refused with an error.

## 0.2.0 (24 December 2026)

Corrections to the labels of Ḥafṣ. Each one follows a rule in the cited
sources and is tested on every word of the Qurʾān the rule touches.

**Wrong labels, corrected**

- The Name is read light, not heavy, after a long i that joining drops (fī
  llāhi, yahdī llāhu): 2:139, 3:86, 3:144, 5:54, 6:80, 9:2, 9:3, 13:13, 14:10,
  16:31, 16:41, 22:3, 22:8, 22:78, 24:35, 29:10, 31:20, 39:61, 42:16, 66:8; and
  after tanwīn, 7:164 and 11:31. When you begin on the Name itself it is heavy.
- Al-lahw (62:11) and al-lahab (77:31) are ordinary words, not the Name: a sun
  lām, not the heavy lām.
- The first long a of a-hāʾulāʾi and wa-hāʾulāʾi (5:53, 6:53, 7:49, 17:20,
  34:40) and of wa-yā ādamu (7:19) is a separated madd, not a joined one.
- The six-count madd of ādh-dhakarayni (6:143, 6:144) and āllāhu (10:59, 27:59)
  is the heavy kind (muthaqqal), not the light one.
- Beginning on ittaqū, imshū, iqḍū and iʾtū now takes i, and on uttubiʿū u.
  Where a still hamzah follows, the note names the long vowel it becomes.
- The lām in the middle of yuḍlilhu (6:39) is no longer called a moon lām.
- Stopping on the pronoun hu or hi drops its long vowel. The label is gone.
- Rawm and ishmām are no longer offered on tāʾ marbūṭah, on a plural mīm, or on
  a vowel that is only there to reach the next word (quli llāhumma,
  yawmaʾidhin). On the pronoun hāʾ the library follows the view Ibn al-Jazarī
  calls the most balanced: not after u, i, wāw or yāʾ. Other views exist.
- The note on the open tāʾ no longer falls on verbs (anʿamta 1:7, laʿanat 7:38,
  ḥasunat 25:76 and others) or on al-ʿanat (4:25). It now covers 16:72.
- A stop on ṭā-sīn (27:1) or nūn (68:1) cuts the letter off from the next word.

**Labels that were missing**

- ʿAṣaw wa-kānū and its like: the two wāws merge, 23 places (2:61, 2:137, 3:20,
  3:112, 3:188, 5:78, 5:93 three times, 7:95, 8:23, 8:72, 8:74, 9:50, 9:76,
  9:92, 13:35, 16:128, 19:72, 23:60, 38:3, 64:6, 83:3).
- Al-aykah written without its alif (26:176, 38:13): moon lām, and it begins
  with a.
- The echo on the dāl of the letter ṣād (7:1, 19:1, 38:1).
- The silence at 18:1, 36:52 and 83:14, beside the one at 75:27.
- The inclined vowel at 11:41 (`imala-kubra`) and the softened hamzah at 41:44
  (`tashil-hamzah`).
- At a stop: the long vowel of ilā and ʿalā before a connecting hamzah, and of
  huwa and hiya; the līn length of shayʾ and sawʾ; the alif that replaces tanwīn
  after a final hamzah (māʾan, 56:35); the heavy rāʾ of alif-lām-rā.

**For code that uses the library**

- `RuleId` has two new values, `imala-kubra` and `tashil-hamzah`, and a citation
  can now name `shatibiyyah`. `RULE_META` does not hold these two rules. Read
  their name from the annotation itself.

**Known limits**

- No label for: the long a in the Name; tāʾ marbūṭah read as hāʾ at a stop; the
  mīms inside the names of the opening letters; what joining one verse to the
  next does, since a call sees one verse.
- Where two ways of reading are transmitted, one is given: al-ism (49:11) may
  also begin with li-, ātāni (27:36) may be stopped on with or without its yāʾ,
  the silence at 69:28 is optional, and taʾmannā (12:11), labelled with ishmām,
  is also read with rawm.
- Ḥafṣ only. Other recitations are being built and are not in this version.

## 0.1.2 (24 December 2026)

- Starting on iltaqa ("they met") in 3:13, 3:155, 3:166, 8:41 and 8:44 now
  begins with an i (kasrah). It was wrongly given the a (fatḥah) of al-.
- The lām of wa-lʿanhum (33:68) and wa-lghaw (41:26) belongs to the verb and is
  no longer labelled a moon lām.

Nothing else in the output changes.
