# Changelog

## Not yet released

- Rawm is no longer offered on lākini and jāhidi before a connecting hamzah
  (2:253, 9:73 and others); the i is only there to reach the next word.
- Rawm and ishmām are offered on a hāʾ that belongs to the word itself:
  fawākihu (23:19, 37:42), wujūhu (20:111, 67:27), wujūhi (22:72, rawm only).
- Rawm is offered on yushāqqi (59:4): the qāf is doubled, so its i has its cause
  in the word itself.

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
