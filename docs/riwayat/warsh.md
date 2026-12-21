# Warsh al-Azraq: experimental, incomplete

**Do not use this implementation for teaching or production.** Selecting
`WARSH_AZRAQ` currently returns a small subset of the required annotations.
Missing annotations do not mean no rule applies. Every emitted annotation is
flagged pending an audit of the KFGQPC profile and the complete rule set.

The current pass recognizes a written word-final nūn sākinah or explicit
tanwīn followed by a clearly represented word-initial consonant, excluding fawātiḥ. It derives
iẓhār ḥalqī (al-Shāṭibiyyah 289), idghām with ghunnah (287), idghām without
ghunnah (286), iqlāb and ikhfāʾ (290) from letter identities. Explicitly
sukūned nūn before yāʾ or wāw within the same word is classified as iẓhār
muṭlaq (288). Stops specified
with `stopAt` suppress the rule across that boundary. Mark shapes are not used
as triggers. The pass currently omits tanwīn written only as an iqlāb mīm
hint, most within-word rules, consonants
whose pronunciation requires more analysis, most other tajwīd families, Warsh
variants and restrictions. It must not be treated as a complete nūn/tanwīn
implementation.

Mīm sākinah before an explicitly written initial mīm in the next word is
also merged with ghunnah (276, on matching consonants). Other mīm rules and
mīm al-jamʿ ṣilah are not yet implemented.

A narrow connected-madd case is also emitted: an explicitly written madd
alif between fatḥah and a vocalized hamzah in the same word, at six counts.
Al-Shāṭibiyyah 168 and 170 describe connected madd; al-Wāfī on 168–170
specifies six counts for Warsh. Other madd shapes and interactions are not
yet supported.

Word-final madd alif followed by an explicitly written initial qaṭʿ hamzah
in the next word is reported as munfaṣil at six counts (168–170). The special
personal-pronoun shape and other madd-letter spellings are omitted. The
annotation is suppressed when `stopAt` falls between the words.

A lexical subset of word-internal lāzim muthaqqal (*ḍāllīn*, *ḥājj* and
*dābbah* forms) is emitted at six counts (176). Generic alif-plus-shaddah
matching is unsafe in this encoding: a connective alif can have the same
surface shape. Other lāzim cases are not yet derived.

The explicitly written *ʾāmana* family is recognized as badal, with
`maddBadal: 2 | 4 | 6`; the selected count and all three options are shown.
The default is two counts, the first option in al-Wāfī on 171–175 and the
short form represented in the supplied text. This is not a complete badal
implementation: changed hamzahs, the remaining vocabulary, exceptions,
precedence and restrictions between choices remain open.

An explicitly sukūned yāʾ or wāw between fatḥah and a same-word hamzah is
recognized as madd līn mahmūz: choose `maddLinMahmuz: 6 | 4` on the parameter
set. The default is six; the
annotation lists both. Al-Shāṭibiyyah 179–180 presents the two lengths and
al-Wāfī on 179–181 interprets them as six and four counts, in that order.
The exceptional *mawʾil* and *mawʾūdah* families are omitted;
other unmarked spellings and interactions with badal/taqlīl are not
implemented. This option has **not** been validated against the required
taḥrīrāt, so the implementation cannot validate combinations across rulings.

For the five written *sawʾāt* forms, `sawatLin: "qasr" | "tawassut"`
selects the special wāw treatment. Qasr is the default and means no additional
extension, rather than a two-count madd. The following badal accepts 2, 4 or 6
with qasr; with tawassuṭ the pass requires badal 4, following al-Wāfī on
Shāṭibiyyah 182. This implements only that particular restriction, not the
complete set of taḥrīrāt.

The pass additionally emits istiʿlāʾ for clearly vowelled letters (1155), and
some qalqalah cases: explicitly sukūned internal letters, excluding selected
assimilation pairs, and stop-final letters (1158). These are conservative
subsets, not complete articulation or idghām analyses.

For the two fawātiḥ contexts in Shāṭibiyyah 281, *yā sīn wa-l-qurʾān*
is emitted with idghām. For *nūn wa-l-qalam*, `noonQalam: "idgham" | "izhar"`
selects the wajh and both are listed. The default is idghām, matching the
written shaddah in the supplied Warsh v10 text; it is a parameter, not read
from that mark. Al-Wāfī on 281 records both ways for the latter. A `stopAt`
between the words suppresses the cross-boundary annotation.

At the unique phrase *irkab maʿanā* (11:42), the pass records Warsh's iẓhār
of bāʾ before mīm in connected recitation (284; al-Wāfī on 281–285). A stop
between the two words suppresses that junction annotation.

The naql pass recognizes a written article shape with a vowelled lām and
following alif, including common prefixes, while excluding the particle
*alā*. It uses the written form and a lexical exception, not a muṣḥaf mark.
See Shāṭibiyyah 226; the provided source flags that verse for transcription
differences. Naql at other sites and the starting alternatives remain open.

For a restricted written *yuʾmin*/*muʾmin* family, the pass identifies the
wāw substituted for the sākin root hamzah after ḍammah (214, with al-Wāfī on
214–215). Most ibdāl forms, the exception families and all two-hamzah
treatments remain open.

The two written occurrences of *aʾandhartahum* support
`doubleHamzaFath: "ibdal" | "tashil"`, both recorded in Shāṭibiyyah 183–184
and al-Wāfī there. The default is ibdāl, matching the supplied text, with six
counts before the following fixed sākin; the alternative is tashīl without
idkhāl. The remaining two-hamzah vocabulary and combinations are not covered.

Taqlīl is emitted for a narrow lexical subset of the original kasrah-rāʾ
chapter, the written *al-nār* and *al-dār* with final kasrah, in both waṣl
and waqf. Shāṭibiyyah 321–322 and 324, and al-Wāfī on 321–326, support this
subset. Most words of this chapter, the optional cases and the entire
dhawāt-al-yāʾ/head-verse analysis remain unimplemented.

The heavy-lām pass covers an open lām directly after an open or explicitly
sākin ṣād, ṭāʾ or ẓāʾ, with a following letter (Shāṭibiyyah 359–360). The
obvious alif-maqṣūrah/yāʾ cases are excluded pending analysis. Lām at a stop,
alif-separated cases, the remaining head-verse cases and their awjuh are not
implemented.

On the selected original-vowel words *al-ḥamd*, *rabb* and *al-raḥīm* at a
stop, rawm and, for ḍammah, ishmām are emitted as permitted alternatives with
sukūn listed. Shāṭibiyyah 367–370 and al-Wāfī there explain their use for
Nāfiʿ; these stop options are not exhaustive and junction vowels, mīm al-jamʿ
and tāʾ marbūṭah need separate treatment.

At a stop on selected *al-ʿālamīn*, *al-muttaqīn* and *al-ṣāliḥīn* forms,
the pass offers `maddArid: 6 | 4 | 2`. Six is the default, the first length
described in al-Wāfī on Shāṭibiyyah 176. This is a lexical subset of ʿāriḍ,
and its interaction with rawm and other madd choices is not yet modeled.

For the lexemes *qiradah* and *dhirāʿ*, the open rāʾ following an original
kasrah is marked as light (343). The wider rāʾ chapter, its exceptions,
separating letters, foreign names and stop alternatives are not implemented.

The KFGQPC tokenizer represents U+06EA, U+06EC, U+0653, U+06E2 and U+06DF as
unread outcome hints. Its unresolved phonological cases include alif waṣl,
tanwīn on an alif seat and ambiguous hamzah seats. See
`kfgqpc-encoding.md` and `WARSH-DONE.md` for verification and limitations.
