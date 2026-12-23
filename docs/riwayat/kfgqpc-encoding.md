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

- U+0653 is a maddah. U+06EA on a consonant commonly accompanies an inclined
  vowel, but it also occurs at softened-hamzah sites, including *al-lāʾī*
  and one spelling of *aʾimmah*. On initial alif, it can accompany a
  connecting alif or a changed hamzah across words. These are outcome evidence
  and must not drive rule predicates.
- U+06EC must be interpreted by context. It appears on initial alifs of
  articles and at changed hamzahs, and on other letters in cases such as
  *yuʾākhidh*, *sīʾa* and *taʾmannā*. Treating every occurrence as the Ḥafṣ
  tashīl case is incorrect. These observations are corpus-specific; the full
  semantics have not been verified against an authoritative KFGQPC manual.
- U+0655 appears on a carrier as a hamzah-below sign. U+0656, U+0657 and
  U+065E carry kasr, fatḥ and ḍamm tanwīn respectively. Their alternate shapes
  must not be used to select a tajwīd outcome. Tanwīn attached to an alif
  seat still needs a complete phonological model.
- U+06D2 is treated as yāʾ (e.g. 2:9). U+06E5/U+06E6 are small wāw/yāʾ;
  U+06E7 can be a small yāʾ and U+06E8 a small nūn. Their functions depend on
  the surrounding word and riwāyah, not merely their Unicode names.
  For example, Shuʿbah's 8:42 writes the first, consonantal yāʾ of *ḥayiya*
  with U+06E7 and kasra; al-Wāfī on line 719 explicitly reads two distinct
  yāʾs. The eastern profile normalizes U+06E7 followed by a vowel or shaddah
  to consonantal `YEH`, while unvocalized U+06E7 remains `SMALL_YEH`.
  The older tokenizer keeps both as `SMALL_YEH`; the Ḥafṣ comparison
  normalizes its vocalized form to the same consonant.
- U+06DF, the rounded zero, often identifies a written carrier omitted in
  connected recitation, including after naql. It is also found on the wāw
  carrier in *a-unabbiʾukum* (3:15), so its base is not always initial alif.
  U+06E2 is a small-mīm outcome sign used for iqlāb. Neither is a rule input.
- U+06D6 occurs as a stop sign; U+06DE as a rubʿ marker; U+06E9 as a
  prostration marker. The engine preserves their codepoint offsets but does
  not use them to decide tajwīd rules.

An initial alif's printed vowel must be interpreted in context. It should not
be assumed universally to be the vowel used for a fresh start: a connecting
alif can have a different starting vowel from the written junction context.
The present lexical classification and fresh-start treatment are incomplete.

The separate KFGQPC tokenizer records U+06EA, U+06EC, U+0653, U+06E2 and
U+06DF as hints, and its rule pass does not consult them. The reproducible
mark-to-derivation and selected reverse checks are in `RESIDUE-WARSH.md`.
An overlap between a sign and an annotation does not prove that the annotation
is linguistically correct or that every unmarked site has been checked.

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

## Six eastern-style files: content inventory

The supplied Ḥafṣ, Shuʿbah, Dūrī, Sūsī, Bazzī and Qunbul files use a
related but not identical encoding. Counts below exclude each validated
verse-number suffix; the first reference is the first file in the column
order where the codepoint occurs. The Dūrī and Sūsī files retain some signs
also used by Warsh. Verse counts differ because these files use different
verse-numbering traditions. The Ḥafṣ JSON calls the surah field `sora`,
whereas the other five call it `sura_no`.

Unicode names below identify characters, not always their function. Arabic
letters represent their named base, with hamzah-carrier distinctions retained.
Spaces delimit words; U+00A0 is also used adjacent to structural markers;
U+200D is a shaping control. U+0640 is a carrier or extender. U+066E occurs
as a dotless carrier in a hamzah spelling; U+0622 is an alif with maddah.
U+0671 is the connecting alif. U+0670 and U+06E5–U+06E8 represent
small letters, subject to their surrounding word. U+064B–U+0651 are the
ordinary vowels, tanwīn and shaddah; U+0652 and U+06E1 are sukūn forms.
U+0654–U+0655 are hamzah marks. U+0656, U+0657 and U+065E are alternate
kasr, fatḥ and ḍamm tanwīn shapes, respectively. U+0653 is a maddah;
U+065C is the dot used here for inclination. U+06D6–U+06DB are stop
signs, U+06DE marks a rubʿ, and U+06E9 marks a prostration. U+06E4 marks
prostration-span text. U+06DC marks a reading or sakt depending on context;
U+06DF and U+06E0 are zero signs for silent letters, with different stop
behavior. U+06E2 and U+06ED are small mīm signs associated with iqlāb.
U+06EA and U+06EC are context-dependent outcome signs, as discussed above;
their Unicode names alone do not establish the intended treatment.

The six ordinary stop signs have distinct meanings in this project's
[stop-sign specification](../SPEC.md): U+06D6 ۖ indicates continuation is
preferred; U+06D7 ۗ indicates stopping is preferred; U+06D8 ۘ indicates a
necessary stop; U+06D9 ۙ indicates that a stop is forbidden; U+06DA ۚ permits
either; and U+06DB ۛ marks a paired stop, where one stops at one member of
the pair rather than both. These are suggestions or instructions for choosing
a stop, not evidence for rules in uninterrupted recitation.

The family profile accepts the Arabic-Indic verse number appended to an
`aya_text` field when it is a terminal digit run preceded by whitespace. It
keeps the original input string and source offsets, while excluding that suffix
from words and signs. Embedded digit runs remain invalid input.

The outcome signs are recorded as hints, never used to choose a recitation
rule. In particular, the profile does not yet reconstruct an unprinted
fatḥah from U+065C or a tanwīn implicit in a single vowel plus U+06E2
or U+06ED (for example, fatḥ tanwīn at 59:7 or kasr tanwīn at 27:22); lexical
information is needed to represent those cases without using outcome signs as
rule predicates. This separate tokenizer is not wired into the existing
annotation engine; its tokens are intended for the forthcoming shared core.
This inventory describes the supplied files, not an
authoritative KFGQPC encoding manual.

### Ḥafṣ comparison conventions

The KFGQPC and Tanzil Ḥafṣ files use different shapes for many written yāʾs:
KFGQPC commonly uses U+064A where Tanzil uses U+0649. Hamzah seats also
differ while denoting the same hamzah. In a further spelling, KFGQPC writes
an alif with hamzah above and maddah where Tanzil writes hamzah followed by
an alif. These comparisons concern word identity, not permission to use a
printed maddah as a rule predicate.
In 2:72 a small alif before standalone hamzah is its written seat, rather
than another long-vowel position; the eastern tokenizer retains the complete
seat-and-hamzah source range as one letter, matching the Tanzil convention.

KFGQPC sometimes writes a single vowel plus a small mīm for tanwīn at iqlāb,
where Tanzil writes the corresponding tanwīn explicitly. A comparison may
inspect the mīm as external evidence, but the tokenizer does not promote it
to rule-readable tanwīn. This is a substantive limitation of the current
token representation until lexical information is supplied.

The KFGQPC Ḥafṣ text joins the two words that Tanzil separates at 15:7,
27:20 and 36:22. The first verse of most sūrahs also has a basmalah in the
bundled Tanzil text that is absent from the corresponding KFGQPC verse record.
The comparison removes that extra basmalah and joins the three named pairs
only for matching; it does not change source offsets or token boundaries.
At 17:7, Tanzil supplies a small wāw in the word beginning *li-yasūʾū* that
the KFGQPC spelling omits. The comparison records this omission as an
explicit exception; the tokenizer does not invent the absent position.
In the Shuʿbah–Ḥafṣ comparison at 6:124, the long alif after sīn is a
superscript alif in Shuʿbah and a full alif in Ḥafṣ. The additional alif
after lām is a separate, source-cited plural reading; it is not removed as
a spelling convention.

- hafs: 6236 records
- shouba: 6236 records
- doori: 6217 records
- soosi: 6217 records
- bazzi: 6220 records
- qumbul: 6220 records

| Codepoint | Unicode name | Ḥafṣ | Shuʿbah | Dūrī | Sūsī | Bazzī | Qunbul | First reference |
|---|---|---:|---:|---:|---:|---:|---:|---|
| U+0020 | SPACE | 71194 | 71195 | 71215 | 78301 | 71219 | 71221 | 1:1 |
| U+00A0 | NO-BREAK SPACE | 199 | 199 | 433 | 433 | 199 | 199 | 2:26 |
| U+0621 | ARABIC LETTER HAMZA | 2783 | 2783 | 2705 | 2698 | 2646 | 2686 | 2:6 |
| U+0622 | ARABIC LETTER ALEF WITH MADDA ABOVE | 0 | 0 | 1 | 1 | 0 | 0 | 6:144 |
| U+0623 | ARABIC LETTER ALEF WITH HAMZA ABOVE | 9177 | 9169 | 9098 | 8630 | 9090 | 9065 | 1:7 |
| U+0624 | ARABIC LETTER WAW WITH HAMZA ABOVE | 705 | 721 | 726 | 216 | 712 | 714 | 2:3 |
| U+0625 | ARABIC LETTER ALEF WITH HAMZA BELOW | 5088 | 5098 | 5057 | 5057 | 5061 | 5046 | 1:5 |
| U+0626 | ARABIC LETTER YEH WITH HAMZA ABOVE | 908 | 910 | 872 | 759 | 901 | 904 | 2:5 |
| U+0627 | ARABIC LETTER ALEF | 24907 | 24900 | 38499 | 38967 | 25013 | 25053 | 1:5 |
| U+0628 | ARABIC LETTER BEH | 11491 | 11491 | 11486 | 11486 | 11486 | 11486 | 1:1 |
| U+0629 | ARABIC LETTER TEH MARBUTA | 2344 | 2345 | 2345 | 2345 | 2346 | 2346 | 2:3 |
| U+062A | ARABIC LETTER TEH | 10520 | 10515 | 10497 | 10497 | 10505 | 10504 | 1:5 |
| U+062B | ARABIC LETTER THEH | 1414 | 1414 | 1415 | 1415 | 1415 | 1415 | 2:17 |
| U+062C | ARABIC LETTER JEEM | 3317 | 3317 | 3317 | 3317 | 3317 | 3317 | 2:16 |
| U+062D | ARABIC LETTER HAH | 4140 | 4140 | 4138 | 4138 | 4140 | 4140 | 1:1 |
| U+062E | ARABIC LETTER KHAH | 2497 | 2497 | 2497 | 2497 | 2497 | 2497 | 2:4 |
| U+062F | ARABIC LETTER DAL | 5991 | 5991 | 5991 | 5991 | 5991 | 5991 | 1:2 |
| U+0630 | ARABIC LETTER THAL | 4932 | 4932 | 4932 | 4932 | 4932 | 4932 | 1:7 |
| U+0631 | ARABIC LETTER REH | 12403 | 12403 | 12402 | 12402 | 12404 | 12404 | 1:1 |
| U+0632 | ARABIC LETTER ZAIN | 1599 | 1599 | 1598 | 1598 | 1598 | 1598 | 2:3 |
| U+0633 | ARABIC LETTER SEEN | 6010 | 6010 | 6009 | 6009 | 6010 | 6010 | 1:1 |
| U+0634 | ARABIC LETTER SHEEN | 2124 | 2124 | 2124 | 2124 | 2124 | 2124 | 2:7 |
| U+0635 | ARABIC LETTER SAD | 2074 | 2074 | 2073 | 2073 | 2074 | 2074 | 1:6 |
| U+0636 | ARABIC LETTER DAD | 1686 | 1686 | 1687 | 1687 | 1686 | 1686 | 1:7 |
| U+0637 | ARABIC LETTER TAH | 1273 | 1273 | 1273 | 1273 | 1273 | 1273 | 1:6 |
| U+0638 | ARABIC LETTER ZAH | 853 | 853 | 854 | 854 | 854 | 854 | 2:7 |
| U+0639 | ARABIC LETTER AIN | 9405 | 9405 | 9405 | 9405 | 9405 | 9405 | 1:2 |
| U+063A | ARABIC LETTER GHAIN | 1221 | 1221 | 1221 | 1221 | 1221 | 1221 | 1:7 |
| U+0640 | ARABIC TATWEEL | 568 | 537 | 532 | 510 | 501 | 505 | 2:31 |
| U+0641 | ARABIC LETTER FEH | 8747 | 8747 | 8747 | 8747 | 8747 | 8747 | 2:2 |
| U+0642 | ARABIC LETTER QAF | 7034 | 7034 | 7034 | 7034 | 7034 | 7034 | 1:6 |
| U+0643 | ARABIC LETTER KAF | 10497 | 10497 | 10497 | 10497 | 10497 | 10497 | 1:4 |
| U+0644 | ARABIC LETTER LAM | 38102 | 38102 | 38098 | 38098 | 38102 | 38102 | 1:1 |
| U+0645 | ARABIC LETTER MEEM | 26735 | 26735 | 26732 | 26732 | 26737 | 26737 | 1:1 |
| U+0646 | ARABIC LETTER NOON | 27268 | 27269 | 27276 | 27276 | 27285 | 27286 | 1:1 |
| U+0647 | ARABIC LETTER HEH | 14850 | 14847 | 14847 | 14847 | 14847 | 14847 | 1:1 |
| U+0648 | ARABIC LETTER WAW | 24971 | 24955 | 24950 | 25460 | 24961 | 24959 | 1:4 |
| U+0649 | ARABIC LETTER ALEF MAKSURA | 2913 | 2918 | 2329 | 2334 | 2926 | 2926 | 2:2 |
| U+064A | ARABIC LETTER YEH | 21925 | 21923 | 22563 | 22671 | 21940 | 21937 | 1:1 |
| U+064B | ARABIC FATHATAN | 734 | 731 | 729 | 729 | 730 | 730 | 2:35 |
| U+064C | ARABIC DAMMATAN | 578 | 580 | 580 | 580 | 581 | 581 | 2:6 |
| U+064D | ARABIC KASRATAN | 599 | 600 | 597 | 597 | 597 | 595 | 2:29 |
| U+064E | ARABIC FATHA | 122777 | 122660 | 128784 | 128280 | 122688 | 122677 | 1:1 |
| U+064F | ARABIC DAMMA | 37454 | 37439 | 39816 | 39386 | 43695 | 43699 | 1:2 |
| U+0650 | ARABIC KASRA | 46069 | 46093 | 48845 | 48627 | 46038 | 46047 | 1:1 |
| U+0651 | ARABIC SHADDA | 22678 | 22694 | 22940 | 24166 | 21878 | 21847 | 1:1 |
| U+0652 | ARABIC SUKUN | 3988 | 3982 | 3992 | 3992 | 3984 | 3987 | 2:5 |
| U+0653 | ARABIC MADDAH ABOVE | 5652 | 5670 | 5549 | 2340 | 2380 | 2398 | 1:7 |
| U+0654 | ARABIC HAMZA ABOVE | 495 | 499 | 516 | 492 | 474 | 479 | 2:31 |
| U+0655 | ARABIC HAMZA BELOW | 14 | 14 | 16 | 16 | 16 | 20 | 10:15 |
| U+0656 | ARABIC SUBSCRIPT ALEF | 1935 | 1935 | 1931 | 1931 | 1928 | 1924 | 2:17 |
| U+0657 | ARABIC INVERTED DAMMA | 2901 | 2907 | 2903 | 2903 | 2901 | 2901 | 2:2 |
| U+065C | ARABIC VOWEL SIGN DOT BELOW | 0 | 79 | 0 | 0 | 0 | 0 | 6:76 |
| U+065E | ARABIC FATHA WITH TWO DOTS | 1807 | 1807 | 1806 | 1806 | 1807 | 1808 | 2:7 |
| U+066E | ARABIC LETTER DOTLESS BEH | 0 | 0 | 0 | 0 | 1 | 1 | 6:20 |
| U+0670 | ARABIC LETTER SUPERSCRIPT ALEF | 9726 | 9743 | 9788 | 9810 | 9706 | 9701 | 1:1 |
| U+0671 | ARABIC LETTER ALEF WASLA | 13483 | 13486 | 0 | 0 | 13490 | 13490 | 1:1 |
| U+06D6 | ARABIC SMALL HIGH LIGATURE SAD WITH LAM WITH ALEF MAKSURA | 1651 | 1650 | 1653 | 1642 | 1644 | 1644 | 2:5 |
| U+06D7 | ARABIC SMALL HIGH LIGATURE QAF WITH LAM WITH ALEF MAKSURA | 511 | 511 | 572 | 517 | 505 | 505 | 2:13 |
| U+06D8 | ARABIC SMALL HIGH MEEM INITIAL FORM | 21 | 21 | 23 | 22 | 22 | 21 | 2:26 |
| U+06DA | ARABIC SMALL HIGH JEEM | 2083 | 2083 | 2061 | 2096 | 2092 | 2094 | 2:19 |
| U+06DB | ARABIC SMALL HIGH THREE DOTS | 6 | 6 | 6 | 6 | 6 | 6 | 2:2 |
| U+06DC | ARABIC SMALL HIGH SEEN | 8 | 1 | 2 | 2 | 1 | 49 | 2:245 |
| U+06DE | ARABIC START OF RUB EL HIZB | 199 | 199 | 433 | 433 | 199 | 199 | 2:26 |
| U+06DF | ARABIC SMALL HIGH ROUNDED ZERO | 0 | 0 | 170 | 170 | 46 | 33 | 2:20 |
| U+06E0 | ARABIC SMALL HIGH UPRIGHT RECTANGULAR ZERO | 66 | 62 | 64 | 64 | 65 | 65 | 2:258 |
| U+06E1 | ARABIC SMALL HIGH DOTLESS HEAD OF KHAH | 37148 | 37146 | 37175 | 36060 | 32143 | 32144 | 1:1 |
| U+06E2 | ARABIC SMALL HIGH MEEM ISOLATED FORM | 510 | 510 | 608 | 608 | 508 | 508 | 2:10 |
| U+06E4 | ARABIC SMALL HIGH MADDA | 26 | 26 | 26 | 26 | 26 | 26 | 7:206 |
| U+06E5 | ARABIC SMALL WAW | 1256 | 1255 | 1259 | 1230 | 8037 | 8038 | 2:17 |
| U+06E6 | ARABIC SMALL YEH | 957 | 949 | 984 | 978 | 1431 | 1434 | 2:22 |
| U+06E7 | ARABIC SMALL HIGH YEH | 38 | 39 | 38 | 38 | 24 | 23 | 2:61 |
| U+06E8 | ARABIC SMALL HIGH NOON | 1 | 0 | 2 | 2 | 2 | 2 | 21:88 |
| U+06E9 | ARABIC PLACE OF SAJDAH | 15 | 15 | 15 | 15 | 15 | 15 | 7:206 |
| U+06EA | ARABIC EMPTY CENTRE LOW STOP | 1 | 0 | 1434 | 1306 | 57 | 72 | 11:41 |
| U+06EC | ARABIC ROUNDED HIGH STOP WITH FILLED CENTRE | 2 | 3 | 10052 | 10053 | 56 | 83 | 12:11 |
| U+06ED | ARABIC SMALL LOW MEEM | 99 | 100 | 626 | 593 | 100 | 100 | 2:41 |
| U+200D | ZERO WIDTH JOINER | 0 | 0 | 1 | 1 | 0 | 0 | 17:7 |
