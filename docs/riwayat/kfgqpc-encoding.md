# KFGQPC Warsh v10 encoding inventory

This is an inventory of the supplied Warsh v10 `aya_text` fields, not a
complete interpretation of the encoding and not a tokenizer specification.
Regenerate the table with `python3 tools/riwayat/inventory.py`. The inventory
excludes only the validated final verse-number suffix. Counts and references
use this corpus's own Madani numbering. Unicode names are character names,
not authoritative descriptions of the function of a sign in this muṣḥaf.

The input has 6,214 records. In 6,212 the final verse-number separator is
U+00A0; in **17:110 and 28:88** it is U+0020. U+00A0 also occurs within verse
text, so splitting on the first such character would truncate verses. There
are 434 U+06DE rubʿ al-ḥizb signs and 434 internal U+00A0 characters. U+200F
is a direction-control character, not a recited letter. A profile must retain
source codepoint offsets even when it treats control or structural signs as
non-phonological.

## What is known and what needs study

- U+0653 is the maddah; U+06EA marks imālah/taqlīl in relevant contexts.
  They are outcome evidence and must not drive rule predicates.
- U+06EC must be interpreted by its context. In this corpus it appears, for
  example, on the initial alif in the articles of 1:1; treating every occurrence
  as the Ḥafṣ tashīl case is not justified. Its complete encoding semantics
  remain to be established from an authoritative KFGQPC description.
- U+0655 appears on a carrier as a hamzah-below sign. U+0656, U+0657 and
  U+065E occur in vowel/tanwīn contexts, including 2:16, 2:1 and 2:6
  respectively. Their exact interpretation and interaction with adjacent
  characters require verification, not assumptions from Unicode names.
- U+06D2 is used in written yāʾ-shaped forms (e.g. 2:9). U+06E5/U+06E6
  are small wāw/yāʾ; their function depends on the surrounding word and
  riwāyah, not merely their Unicode names.
- U+06D6 occurs as a stop sign; U+06DE as a rubʿ marker; U+06E9 as a
  prostration marker. Their exact segmentation and the interpretation of
  every other mark are still open. U+06DF, U+06E2, U+06E7 and U+06E8 also
  need corpus-specific classification before rule derivation.

The pre-existing Tanzil tokenizer is not a Warsh KFGQPC profile. In
particular, its handling of U+06EA and U+06EC cannot be transplanted unchanged.
No mark-versus-derivation comparison is claimed yet.

## Complete content-codepoint inventory

Records: 6214; distinct content codepoints: 66
Suffix separators: U+0020: 2, U+00A0: 6212

| Codepoint | Unicode name | Count | First reference |
|---|---|---:|---|
| U+0020 | SPACE | 72852 | 1:1 |
| U+00A0 | NO-BREAK SPACE | 434 | 2:16 |
| U+0621 | ARABIC LETTER HAMZA | 2595 | 2:5 |
| U+0623 | ARABIC LETTER ALEF WITH HAMZA ABOVE | 6179 | 1:6 |
| U+0624 | ARABIC LETTER WAW WITH HAMZA ABOVE | 185 | 2:30 |
| U+0625 | ARABIC LETTER ALEF WITH HAMZA BELOW | 4241 | 1:4 |
| U+0626 | ARABIC LETTER YEH WITH HAMZA ABOVE | 679 | 2:4 |
| U+0627 | ARABIC LETTER ALEF | 42161 | 1:1 |
| U+0628 | ARABIC LETTER BEH | 11485 | 1:1 |
| U+0629 | ARABIC LETTER TEH MARBUTA | 2346 | 2:2 |
| U+062A | ARABIC LETTER TEH | 10542 | 1:4 |
| U+062B | ARABIC LETTER THEH | 1415 | 2:16 |
| U+062C | ARABIC LETTER JEEM | 3317 | 2:15 |
| U+062D | ARABIC LETTER HAH | 4138 | 1:1 |
| U+062E | ARABIC LETTER KHAH | 2497 | 2:3 |
| U+062F | ARABIC LETTER DAL | 5992 | 1:1 |
| U+0630 | ARABIC LETTER THAL | 4932 | 1:6 |
| U+0631 | ARABIC LETTER REH | 12402 | 1:1 |
| U+0632 | ARABIC LETTER ZAIN | 1598 | 2:2 |
| U+0633 | ARABIC LETTER SEEN | 6009 | 1:4 |
| U+0634 | ARABIC LETTER SHEEN | 2124 | 2:6 |
| U+0635 | ARABIC LETTER SAD | 2074 | 1:5 |
| U+0636 | ARABIC LETTER DAD | 1686 | 1:7 |
| U+0637 | ARABIC LETTER TAH | 1273 | 1:5 |
| U+0638 | ARABIC LETTER ZAH | 853 | 2:6 |
| U+0639 | ARABIC LETTER AIN | 9405 | 1:1 |
| U+063A | ARABIC LETTER GHAIN | 1221 | 1:7 |
| U+0640 | ARABIC TATWEEL | 411 | 2:30 |
| U+0641 | ARABIC LETTER FEH | 8748 | 2:1 |
| U+0642 | ARABIC LETTER QAF | 7034 | 1:5 |
| U+0643 | ARABIC LETTER KAF | 10497 | 1:3 |
| U+0644 | ARABIC LETTER LAM | 38098 | 1:1 |
| U+0645 | ARABIC LETTER MEEM | 26733 | 1:1 |
| U+0646 | ARABIC LETTER NOON | 27279 | 1:1 |
| U+0647 | ARABIC LETTER HEH | 14847 | 1:1 |
| U+0648 | ARABIC LETTER WAW | 25486 | 1:3 |
| U+0649 | ARABIC LETTER ALEF MAKSURA | 2573 | 2:1 |
| U+064A | ARABIC LETTER YEH | 19484 | 1:1 |
| U+064B | ARABIC FATHATAN | 730 | 2:34 |
| U+064C | ARABIC DAMMATAN | 588 | 2:5 |
| U+064D | ARABIC KASRATAN | 603 | 2:28 |
| U+064E | ARABIC FATHA | 125433 | 1:1 |
| U+064F | ARABIC DAMMA | 41077 | 1:1 |
| U+0650 | ARABIC KASRA | 48921 | 1:1 |
| U+0651 | ARABIC SHADDA | 21720 | 1:1 |
| U+0652 | ARABIC SUKUN | 37553 | 1:1 |
| U+0653 | ARABIC MADDAH ABOVE | 6335 | 1:7 |
| U+0654 | ARABIC HAMZA ABOVE | 622 | 2:14 |
| U+0655 | ARABIC HAMZA BELOW | 45 | 2:60 |
| U+0656 | ARABIC SUBSCRIPT ALEF | 1935 | 2:16 |
| U+0657 | ARABIC INVERTED DAMMA | 2916 | 2:1 |
| U+065E | ARABIC FATHA WITH TWO DOTS | 1815 | 2:6 |
| U+0670 | ARABIC LETTER SUPERSCRIPT ALEF | 10033 | 1:1 |
| U+06D2 | ARABIC LETTER YEH BARREE | 2996 | 2:9 |
| U+06D6 | ARABIC SMALL HIGH LIGATURE SAD WITH LAM WITH ALEF MAKSURA | 9946 | 1:3 |
| U+06DE | ARABIC START OF RUB EL HIZB | 434 | 2:16 |
| U+06DF | ARABIC SMALL HIGH ROUNDED ZERO | 281 | 2:20 |
| U+06E2 | ARABIC SMALL HIGH MEEM ISOLATED FORM | 575 | 2:9 |
| U+06E5 | ARABIC SMALL WAW | 2142 | 2:5 |
| U+06E6 | ARABIC SMALL YEH | 1006 | 2:21 |
| U+06E7 | ARABIC SMALL HIGH YEH | 22 | 2:60 |
| U+06E8 | ARABIC SMALL HIGH NOON | 2 | 12:110 |
| U+06E9 | ARABIC PLACE OF SAJDAH | 11 | 7:206 |
| U+06EA | ARABIC EMPTY CENTRE LOW STOP | 2569 | 1:5 |
| U+06EC | ARABIC ROUNDED HIGH STOP WITH FILLED CENTRE | 10056 | 1:1 |
| U+200F | RIGHT-TO-LEFT MARK | 14 | 8:65 |
