# The poems: where the text comes from

`tuhfah.json` is Tuhfat al-Atfal by al-Jamzuri, 61 lines. `jazariyyah.json` is
al-Muqaddimah al-Jazariyyah by Ibn al-Jazari, 109 lines: 107 of the poem and 2 added later.
`durar.json` is al-Durar al-Lawami by Ibn Barri, 273 lines. `shatibiyyah-warsh.json` holds 255 of
the 1,173 lines of al-Shatibi's Hirz al-Amani, the ones that concern Warsh. These two have their own
parts below; the site does not show them yet.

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

## Limits

- Editions A to E of al-Jazariyyah and A to D of the Tuhfah are page images. They were read by eye.
  The script works from the record of that reading. Tuhfah E and both `R` copies were compared as text.
- The author's own commentary on the Tuhfah was not collated line by line. What it says is taken
  from the notes of A, B and D.
- The manuscripts themselves were not read.

## Al-Durar al-Lawami

Lines 1 to 243 are the poem. Lines 244 to 273 are the poet's own appendix on the letters.

Editions (links and the words about copying are in the file):

- A, al-Abqari (Marrakesh, 2014). The main text. Built on al-Mintawri's commentary (d. 834 AH),
  which compares three transmissions from the poet and a copy in the poet's hand.
- B, Rabi (Algeria, 2022). As read aloud to a teacher whose chain goes back to the poet.
- C, al-Marighni's commentary (Beirut, 1995), with the lines printed inside it.

The three name different sources and differ in readings, so they count as independent. Left out:
the Madrasat Ibn al-Qadi file has A's text and layout, and Rabi's older file has B's.

How they were compared:

- A and C are page images and were read by eye, every line. A's text was made by script from B's
  letters plus a list of word changes, then read again in full against A's pages.
- B was read by script from the letters in its PDF. Doubtful places were checked by eye.
- C has many vowel marks missing or misplaced. Only its letters and its clear endings are recorded,
  so it has no hash. A line with no C entry does not prove that C has the same vowels.

The main text is A's everywhere. Entries marked `also` for A are the other transmissions its notes
report, mostly without vowels. They are not what A prints in the poem.

Where the editions differ in a word, and the metre allows both, nothing here decides:
58, 65, 101, 223, 225, 231, 241, 250 (A against B), and 28, 79, 127, 128, 145, 252, 267 (A against C).
In 58, 101, 145, 225, 241, 252 and 267 A's own notes report the other wording from the poet too.
Endings that stay open: 3, 21, 41, 48, 52, 71, 113, 114, 125, 263, 264.

Line 69 (second half): the poet lightened two doubled letters for the metre, according to A. B
prints them doubled.

Numbers: `n` is A's number. B has the same numbers to 273. C has none. `extra` holds lines that are
not counted: a couplet after 243 (B), and three closing lines after 273 (B numbers them 274 to 276,
and C prints them). A gives them only in its notes: the first is not the poet's, the three were
added by a student.

Section headings are A's editor's, not the poet's.

Changed without a note on each line: Quran words are in ordinary spelling with vowels (A sets them
in a mushaf script); a doubling that only shows merging across words, madd signs, colours, brackets
and colons are gone. The small waw and ya after a pronoun and the small ya in 213 to 226 are kept.
In 37, 127, 210 and 219 A prints a small noon to show the joining after `وَوَرْشٌ`.

## Al-Shatibiyyah: the lines that concern Warsh

Only lines 1 to 444 were searched: the introduction and the general chapters (usul). The chapters on
single words (farsh, 445 to 1120) are not collected.

Editions (links and the words about copying are in the file):

- A, al-Ghamidi (Beirut, 2016). The main text. From six old manuscripts, the first of them read to
  the poet's student al-Sakhawi, and five early commentaries.
- B, Suwayd, in someone else's digital transcription. The printed book was not seen, so a difference
  in B may be the typist's.
- C, al-Zu'bi (Damascus and Madinah, 2010).

The editors are different and the readings differ. C agrees with B against A in most places, so a
reading in both B and C is not two separate proofs.

How they were compared:

- A was read by eye, every chosen line. Its text was made by script from B's letters plus a list of
  word changes, then read again against A's pages, the second halves a third time enlarged.
- B was compared by script.
- C was read by eye, every chosen line, once, with doubtful places enlarged. Only other letters and
  other vowels are listed, not spelling, so it has no hash.

Every half-line fits the metre (tawil). In 392, 399, 402, 409, 412 and 418 B leaves out a vowel or
adds a long one and falls off the metre. C does not follow it there.

### `how` and `why`

- `key`: needed to read the codes, or to read a chosen line.
- `named`: names Warsh, or Nafi, or goes on from a line that does.
- `code`: his letter (ج), the letter of Nafi (ا), or a group with Nafi in it (عم, سما, حرمي, حصن), or
  goes on from such a line.
- `silent`: he is not named or coded. Either the line is for every reader, or it gives others and
  leaves him with the rest.

`why` says only how he comes into the line. It does not explain the rule. The choice of silent lines
was made from the poem's own method. It was not checked against a commentary.

Left out on purpose:

- 49 to 52: codes that do not include him.
- 117 to 157, 197, 198, 201, 205, 217 to 221, 236 to 254, 269, 333, 340 to 342: details of another
  reader's rule.
- 100, 202, 204, 261, 264, 265, 268, 273, 366, 421: the line beside it already places him.
- 109, 110, 227, 228, 293 to 305, 309 to 313, 316, 317, 332: the method alone does not make it certain.
- 97, 98, 354, 377, 389, 442 to 444: no rule for him.

### Undecided

A stands alone against B and C, and the metre allows both: 65, 165, 169, 207, 222, 224, 262, 263, 270,
278, 282, 314, 329, 331, 336, 359, 378, 379, 383, 419, 435. In 161 B stands alone, in 375 C. The main text keeps A.
In 113 and 169 A prints two vowellings; the one in B and C is used. In 108 A and B print a sad with a
small sin above it; the main text has sin, as in C.

### Numbers and spelling

`n` is the number in the whole poem. A, B and C all run from 1 to 1173 with the same numbers.
Section headings are A's.

Changed without a note on each line: Quran words are in ordinary spelling with vowels; madd signs,
merging marks, the small noon of joining, colours and brackets are gone. The small waw and ya after a
pronoun are kept where B prints them; A prints more of them. Some words run over from the first half
of a line into the second (for example 115, 185, 325). In 281 to 283 the letters that open a surah are
said by their names.

## Checking

`python tools/learn/check-poems.py` checks every file, and compares the first two poems with
`docs/sources`, as it is now and as it was before it was corrected.
The editions' plain texts are not in the repo because their books reserve the rights; only their
sha256 is. With a text on disk: `--witness jazariyyah:A=FILE`.
