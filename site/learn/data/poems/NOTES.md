# The poems: where the text comes from

`tuhfah.json` is Tuhfat al-Atfal by al-Jamzuri, 61 lines. `jazariyyah.json` is
al-Muqaddimah al-Jazariyyah by Ibn al-Jazari, 109 lines: 107 of the poem and 2 added later.

No line was written from memory. A plain digital typing was changed by script, word by word,
until it read as the main edition prints it. Then every line was read against the printed pages.
Editors' notes are not copied here.

## Editions

Full details, links and the exact words about copying are in each file under `editions`.

Al-Jazariyyah:

- A, Suwayd (Jeddah 2009). From Istanbul, Laleli 70, a copy read to the author.
- B, al-Zarruq (Benghazi 2007). From the same manuscript, edited separately.
- C, al-Qasim (2019). From nine manuscripts, Laleli 70 among them.
- D, al-Mutayri (Kuwait 2008). From a copy of the author's manuscript and the early commentaries.
- E, al-Zu'bi (Madinah 2015). Follows Abd al-Daim al-Azhari, who read the poem to the author.

Tuhfat al-Atfal:

- A, al-Warraqi (no year). From manuscripts of the poem and of the author's own commentary.
- B, al-Mutayri (Kuwait 2008). Compared with the author's commentary and later ones.
- C, al-Zu'bi (Madinah 2015).
- D, Ibn Hayman (2024). Uses A, B, C and others.
- E, the text with al-Dabba's notes, Shamela 9632, digital.

`R` in both files is the copy that was in `docs/sources` until December 2026, taken from Arabic
Wikisource. `docs/sources` has since been corrected and now holds the main text.

## How independence was judged

Two texts count as independent when they have different editors who name their own sources and
who really differ in readings.

- Al-Jazariyyah: A, C, D and E count. A and B share one manuscript, so together they are one
  witness to it. C and D used that manuscript or a copy of it too, but with other sources.
- Tuhfah: A, B and C count. D is a judge only, because it uses them. E is a digital copy.
- R is not independent. A PDF from the Zulfi office has the same text down to the same stretched
  letters, so the two are one file. It was left out.

## How differences were settled

Each line lists them in `v`: the edition, the words in the main text (`for`), what the edition
prints (`reads`), the kind, and a short reason. `also` means it prints both readings.
Kinds: `letters` (another word or letter), `vowels`, `spelling` (same sound).

Al-Jazariyyah follows A, except where:

- the metre rules A's reading out and another edition has a sound one: 10 (first words),
  11 (second half), 30 (second half), 80 (`مَلْجَأٍ`);
- A leaves its own manuscript and B to E keep it: 83 (first half);
- A prints a Quran word without the long a of the rhyme and most others print it: 54 and 83;
- A prints two endings: 102, the one in B, C and D is used. In 4, 32 and 39 A prints two vowels,
  and the one in B to E is used. In 78 (second half) A prints several endings, and those in C and D are used;
- small spellings: 93 has `وَيَا وَهَا` as in B.

Tuhfat al-Atfal follows A, except 25 (`إِبْغِ`, as in B, C and D; B says A's form is not correct)
and 52 (`مُخَفَّفٌ`, a misprint in A). The lines are in the order of A, D and E. B and C put line 59 last.

The metre (rajaz) was tested by script on every half-line. All fit except line 88 below.

Changed without a note on each line: the editors' commas, brackets and colours are gone; the
small Quranic sukun is an ordinary one; the small alif is kept as in the main edition, but not
before a joining alif. In al-Jazariyyah 44 and 65 A prints a small noon with a vowel to show the
joining: `فَتْحٍ اوْ` is read "fathina-w" and `إِظْهَارٌ ادْغَامٌ` "izharuni-dgham".

## Line numbers

`n` is the number in `docs/sources`, which the lessons already cite. In al-Jazariyyah `ed_n`
is the number in A, and the lines are in A's order.

- `ed_n` 17 is missing from `docs/sources`, so its `n` is null. From there `n` is one less.
- The end differs. All editions have `ed_n` 106 and 108. A marks 107 (the count) and 109
  (the blessing) as added by later scholars. B and C leave both out, E has 107, and D has both
  with the count last. `docs/sources` has another wording of 109.

Section headings are the editors' in al-Jazariyyah. In the Tuhfah they are the author's
according to A, except the first, which was added.

## Undecided

- Al-Jazariyyah 27: "read it correctly" (A, B, C) or "read it with tajweed" (D, E). Both are
  reported from the author.
- Al-Jazariyyah 78 (first half): `يَجِبْ` (A, B) or `وَجَبْ` (C, D, E). E says the second was fixed last.
- Al-Jazariyyah 83: A's reading is also reported as read to the author.
- Al-Jazariyyah 88: `شُعَرَا` (A, B, E) does not fit the metre. `ظُلَّةٍ` (C, D) does, but D traces it
  to one commentator. The main text keeps the common word.
- Al-Jazariyyah 6, 59, 77, 95, 98 and the case endings in `v`: the metre allows both.
- Tuhfah 7, 11, 15, 27, 37, 41 and 51: editors allow more than one vowel.
- The year al-Jamzuri died. D gives 1227 AH; A only says alive in that year.

## The second reading

A second reader, who had not made these files, compared every line of the first two poems with the page
images again (23 December 2026): the Tuhfah with A, B, C and D, al-Jazariyyah with A, B, C, D and E.

- Al-Jazariyyah 74 and 76 were changed to `تَامٌ` and `فَالتَّامُ`, with no shaddah on the meem, as A, B, C
  and D print them for the metre. E alone has the shaddah and is recorded as a variant.
- Readings were added at al-Jazariyyah 40 and at Tuhfah 7, 27, 37, 41, 46, 48, 50 and 51.
- The hashes of al-Jazariyyah A to D and of Tuhfah D changed with these corrections.

## Against old copies

On 23 December 2026 every line was also compared once with copies older than any modern edition. Only
the wording was compared for the Tuhfah, because that print has no vowels.

- Tuhfat al-Atfal: Cairo, al-Maymaniyya, 1317 AH (1900), https://archive.org/details/AAlexandrina-164086.
  The wording is the same except in four lines, where the print has `أدغما` (10), `كان` (11), `حروفها` (39)
  and `تاريخه` (59). Line 3 is misprinted there and a word in 36 is unclear.
- Al-Jazariyyah: the same print, and an undated vowelled manuscript,
  https://archive.org/details/abusalim604_gmail_20131223_0433. Each differs from the main text in places
  where the other agrees with it. Both differ from it at `n` 77 (`وجب`) and 78 (`في مصحف الإمام`), and both
  lack `n` 107 and 108, the lines added later. At 48, 89 and 102 the difference is spelling.

The main text was not changed for these: the editions above rest on older manuscripts there.

## Limits

- Editions A to E of al-Jazariyyah and A to D of the Tuhfah are page images. They were read by eye.
  The script works from the record of that reading. Tuhfah E and both `R` copies were compared as text.
- The author's own commentary on the Tuhfah was not collated line by line. What it says is taken
  from the notes of A, B and D.
- The manuscripts themselves were not read.

## Checking

`python tools/learn/check-poems.py` checks both files, and compares them with
`docs/sources`, as it is now and as it was before it was corrected.
The editions' plain texts are not in the repo because their books reserve the rights; only their
sha256 is. With a text on disk: `--witness jazariyyah:A=FILE`.
