# RESIDUE

The catalog of genuine divergences between the tajweed rules **as written** in the
classical sources (Tuḥfat al-Aṭfāl, al-Muqaddimah al-Jazariyyah) and the annotated
mushaf tradition as encoded in the ground-truth data (cpfair/quran-tajweed).

Each entry: corpus location(s), what the rules-as-written derive, what the oracle
annotates, both readings, and why it is not obviously a bug on either side.
**These entries are deliberately left unresolved** where the divergence is
scholarly; where the evidence clearly favors one side, that is stated with its
basis, but the engine is never changed merely to match the oracle.

**Re-verification pass (2026-07-12):** every group below was re-researched
independently against fresh sources. R-001 (idgham naqis): confirmed again via
jazariyyah:45 "وبين الاطباق من أحطت مع بسطت", which names two of these
very words, and al-Mizan p.141. R-002: multiple current
tajweed references state the jalalah-lam tafkhim rule for الله AND اللهم
together, one giving وَإِذْ قَالُوا۟ ٱللَّهُمَّ (8:32, a residue site) as the
tafkhim example. R-003: reconfirmed from four independent angles — the
munfasil-hukmi doctrine (ha al-tanbih / ya al-nida written joined, ruled
separate) is stated by name across the literature with هؤلاء and هأنتم as the
standard examples, and the first madd of هؤلاء is explicitly "جائز منفصل
حكماً لا رسماً (أصلها ها أولاء)" with qasr to 2 counts available where
munfasil qasr is transmitted — impossible for a muttasil. R-004/R-005:
muttasil is definitionally madd + hamzah in one word; سوء-family words are
standard muttasil examples; nothing treats تبوأ/تنوأ/السوأى as munfasil.
R-007: Hafs reads طسم with full idgham (all readers except Hamzah and Abu
Ja'far); the fawatih ikhfa' sites likewise. No claim required revision.

State of the comparison (version 0.2.0, December 2026): **99.78 %** agreement reading on,
**99.80 %** stopping at each verse end, over the mapped rule categories; **67 places**,
**122 spans** that only one side has, across all 6,236 verses, the same in both readings.
A word whose rule the two sides name differently gives two spans.

| group | places | spans |
|---|---|---|
| R-001 | 4 | 4 |
| R-002 | 5 | 5 |
| R-003 | 51 | 102 |
| R-004 | 3 | 6 |
| R-005 | 1 | 2 |
| R-008 | 3 | 3 |
| total | 67 | 122 |

In every one of these groups the engine's label is the one the cited lines give. One
point is open: whether the first lām of ٱللَّهُمَّ may also be called a sun lām (R-002).
R-006 and R-009 record faults of the engine, since corrected, and R-007 is a difference
of scope. `npm run compare:rows` puts every difference in a group by a test on the
letters of its own word, including the differences of extent and the spans set aside as
differences of scope (the un-annotated basmalah prefix, verse boundaries, natural madd,
the opening letters), and fails on any that fits none. The result is in
`reports/differences.md`. Text below dated 2026-07 keeps its date; its counts have been
brought up to the present state.

**The one unifying oracle defect (R-003/R-004, 54 of the 67 places, 108 of the 122 spans) —
CONFIRMED from the oracle's own source (2026-07-11):** cpfair ships its
decision trees (`rule_trees/madd_muttasil.start.json`,
`madd_munfasil.start.json`), and they branch on the *character form of the
hamzah*, not on word identity: the attribute `1_has_initial_hamza` (hamzah
seated on alif, أ) routes to munfaṣil, while `1_base_is_isolated_hamza` (ء) and
`1_has_non_initial_hamza` (seats ؤ/ئ/ـٔ) route to muttaṣil. That reproduces its
correct outputs (يَٰٓأَيُّهَا، هَٰٓأَنتُمْ munfaṣil; جَآءَ muttaṣil) *and* all 54
errors in both directions (هَٰٓؤُلَآءِ، يَٰٓـَٔادَمُ wrongly muttaṣil; تَبُوٓأَ،
تَنُوٓأُ، ٱلسُّوٓأَىٰ wrongly munfaṣil).

Same inspection also shows the root split of both madd trees is
`0_has_maddah` — the printed maddah sign U+0653. cpfair's classifier *reads the
muṣḥaf's printed outcome hints* (the very thing this engine forbids itself);
it is a decoder of the printed annotations, not a deriver of the rules. This
is the clearest single illustration of the difference between the two
approaches.

**Second oracle (added 2026-07-11):** the Quran.com v4 tajweed edition
(KFGQPC-convention inline markup; disputed verses vendored at
`vendor/oracle2-disputed.json`) was consulted at every residue site. It merges
muttaṣil and munfaṣil into one length-group class (`madda_obligatory`), so it
is *neutral* on the 54 R-003/R-004 places; its findings on the other groups are
recorded per entry below. Notably it exhibits the same glyph-keyed behavior as
cpfair (17:7), consistent with both datasets descending from printed-color
conventions rather than rule derivation.

**The printed muṣḥaf: not used (24 December 2026).** Earlier versions of this file cited
photographs of a printed tajweed muṣḥaf. Those readings were made by an AI model from
scanned pages and no person has checked them against a printed copy, so they have been
removed and no verdict below rests on them. Checking the 67 places in a printed muṣḥaf is
still to be done.

---

## R-001 — Idghām mutajānisayn ṭāʾ→tāʾ (idghām nāqiṣ): 4 sites — **verified**

**Sites:** 5:28 بَسَطتَ، 12:80 فَرَّطتُمْ، 27:22 أَحَطتُ، 39:56 فَرَّطتُ
**Rules-as-written:** ط sākinah before ت — same makhraj, different ṣifāt →
idghām mutajānisayn (tuhfah:32–33), of the *nāqiṣ* kind: the ṭāʾ's iṭbāq and
istiʿlāʾ are retained ("نطبق المخرج على طاء ساكنة من غير قلقلة ثم ننفتح على
تاء").
**Literature check (2026-07-11):** confirmed by name in *al-Mīzān fī Aḥkām
Tajwīd al-Qurʾān* (Shamela ed., p. 141, bāb al-mutajānis al-ṣaghīr) and Ayman
Suwayd's tajweed lessons on al-idghām al-nāqiṣ — بسطت/أحطت/فرطت are the standard
examples.
**Oracle:** annotates nothing at these four sites. The rasm writes the ط
without sukūn and the ت without shaddah (the muṣḥaf convention for partial
idghām), which the oracle's tree evidently did not model.
**Oracle #2 (Quran.com/KFGQPC markup, checked 2026-07-11):** also nothing at
all four sites — although its `idgham_mutajanisayn` class exists and fires at
قَد تَّبَيَّنَ (2:256). Both datasets appear to key on the written shaddah of
complete idghām; the nāqiṣ sites carry no shaddah by rasm convention, so the
coloring omits them.
**Verdict:** engine correct, on tuhfah:32–33 and jazariyyah:45; both datasets are silent.

## R-002 — Lām of ٱللَّهُمَّ: 5 sites

> **Correction, 2026-10-06.** This entry listed six sites, the sixth being
> 62:11. That verse has ٱللَّهْوِ ("amusement"), not ٱللَّهُمَّ. The engine was
> wrongly applying the rule for the Name there (and at 77:31 ٱللَّهَبِ), and the
> reference was right to call both shamsiyyah. Fixed in `src/engine.ts`
> (`isJalalahLam`). The same day's review also found that the particle rule of
> R-003 missed six prefixed forms (أَهَٰٓؤُلَآءِ, وَهَٰٓؤُلَآءِ, وَيَٰٓـَٔادَمُ), now fixed,
> so R-003 has 51 sites.

**Sites:** 3:26, 5:114, 8:32, 10:10, 39:46 (all ٱللَّهُمَّ)
**Rules-as-written:** ٱللَّهُمَّ is lafẓ al-jalālah + suffixed mīm; its doubled
lām follows jazariyyah:43 (tafkhīm after fatḥ/ḍamm, tarqīq after kasr), same as
ٱللَّه. Not an ordinary shamsiyyah assimilation annotation.
**Oracle:** annotates the lām of ٱللَّهُمَّ as `lam_shamsiyyah`, while the
unsuffixed lafẓ al-jalālah gets no lām annotation anywhere.
**Oracle #2 (checked 2026-07-11):** Quran.com/KFGQPC **also** tags
ٱللَّهُمَّ's lām as `laam_shamsiyah` while giving the unsuffixed lafẓ al-jalālah no lām
annotation (3:26, 39:46 verified).
**Verdict:** the engine's label stands on jazariyyah:43. **Open:** whether the first lām
may also be called a sun lām. The cited lines do not settle it. Both datasets say so here
and not on the unsuffixed Name, which is inconsistent, but that does not show which of the
two is wrong.

## R-003 — al-munfaṣil al-ḥukmī sites the oracle calls muttaṣil: 51 sites — **verified**

**Sites:** يَٰٓـَٔادَمُ (2:33, 2:35, 20:117, 20:120), وَيَٰٓـَٔادَمُ (7:19), and the first madd of
هَٰٓؤُلَآءِ (46 occurrences, among them أَهَٰٓؤُلَآءِ at 5:53, 6:53, 7:49 and 34:40, and وَهَٰٓؤُلَآءِ
at 17:20).
**Rules-as-written:** the vocative يَا and deictic هَا are written joined to the
following hamzah-initial word but are separate words in ruling → **madd
munfaṣil ḥukmī** (tuhfah:44 "كُلٌّ بِكِلْمَةٍ").
**Literature check (2026-07-11):** the published tajweed literature states this
explicitly and by that name: "المد المنفصل يكون حكمياً في حالة (يا) النداء و(ها)
التنبيه وإن اتصلت في رسم المصحف" — and for هؤلاء specifically: "الأول (ها)
يتبعه الهمزة وهو مد جائز منفصل حكماً لا رسماً (أصلها ها أولاء)، والثاني (لاء)
مد واجب متصل" (*Ghāyat al-Murīd fī ʿIlm al-Tajwīd*, bāb al-madd al-munfaṣil;
IslamOnline/IslamWeb tajweed references). The qirāʾāt corroborate: readers who
shorten munfaṣil shorten these madds.
**Oracle:** `madd_muttasil` at exactly these — the seat-glyph defect (header).
It annotates يَٰٓأَيُّهَا and هَٰٓأَنتُمْ (hamzah on alif) correctly as munfaṣil.
**Verdict:** oracle bug; engine correct. (The engine originally matched the
oracle on هؤلاء citing a "one-word" reading; corrected 2026-07-11 to follow the
literature.)

## R-004 — تَبُوٓأَ / تَنُوٓأُ / ٱلسُّوٓأَىٰ: 3 sites — **verified**

**Sites:** 5:29 تَبُوٓأَ، 28:76 تَنُوٓأُ، 30:10 ٱلسُّوٓأَىٰ
**Rules-as-written:** madd letter and hamzah *inside one word* → muttaṣil
(tuhfah:43 "إِنْ جَاءَ هَمْزٌ بَعْدَ مَدْ فِي كِلْمَةٍ"). These are single words
(from بوأ، نوأ، سوأ) — no particle, no morpheme boundary at the madd; no source
treats them as munfaṣil.
**Oracle:** `madd_munfasil` at all three — the same seat-glyph defect (hamzah
on alif → "munfaṣil"), here firing in the opposite direction.
**Verdict:** oracle bug; engine correct.

## R-005 — 17:7 لِيَسُـۥٓـُٔوا۟: 1 site

**Rules-as-written:** the rasm-omitted small wāw (ۥ) in لِيَسُوءُوا۟ is a madd
letter followed by a voweled hamzah in the same word → muttaṣil by definition
(tuhfah:43). Not a ṣila (there is no hāʾ ḍamīr); the small wāw restores a
rasm-omitted letter of the word itself.
**Oracle:** `madd_2` on the small wāw — its tree apparently treats every small
wāw as a 2-count ṣila.
**Oracle #2 (checked 2026-07-11):** `madda_normal` (2 counts) — same
undercount. But oracle #2 is inconsistent with itself: at 30:10 it marks the
identical pattern وٓ + hamzah (ٱلسُّوٓأَ) as `madda_obligatory`; only the
small-wāw glyph differs. And the muṣḥaf itself prints the maddah sign on
ـۥٓ here — the printed hint says *long* madd, contradicting both datasets'
2-count classification.
**Verdict:** engine correct, on tuhfah:43; both datasets carry a glyph-keyed undercount.

## R-006 — 2:72 فَٱدَّٰرَٰٔتُمْ — **RESOLVED 2026-07-11 (our letter-model bug)**

**Original puzzle:** the engine read the second superscript alif of رَٰٔ as a
dagger-alif madd letter followed by a sākin hamzah, then had to invent a policy
for "madd before sākin hamzah" (former A-008).
**Resolution:** the tafsir/iʿrāb literature vocalizes the word فَادَّارَأْتُمْ —
*iddāraʾtum* (تدارأتم with the tāʾ assimilated into the dāl and hamzat waṣl
prefixed; e.g. al-Naḥḥās, *Iʿrāb al-Qurʾān*; al-Bayḍāwī ad loc.). The hamzah is
sākinah **directly after** رَ: there is no madd letter there at all. Tanzil's
ٰ+ٔ cluster is a hamzah *seated on a superscript alif*, parallel to the
tatweel-seated hamzah. Tokenizer fixed to treat the cluster as one hamzah
letter; the spurious madd disappears; the oracle's silence at this site was
correct. Residual count 27 → 26.

## R-007 — Assimilation across fawātiḥ letter names (classified `fawatih`, 6 sites)

**Sites:** 26:1 & 28:1 طسٓمٓ (nūn of سين + mīm → idghām bi-ghunnah); 19:1
كٓهيعٓصٓ (nūn of عين + ṣād → ikhfāʾ); 42:2 عٓسٓقٓ (nūn of عين + sīn → ikhfāʾ, and
nūn of سين + qāf → ikhfāʾ); 27:1 طسٓ + تِلْكَ (nūn of سين + tāʾ → ikhfāʾ across
the word boundary).
**Rules-as-written:** the letter *names* end in nūn sākinah; the NS family
applies across them — the received recitation of طسٓمٓ is with idghām, and of
كٓهيعٓصٓ with ikhfāʾ.
**Literature check (2026-07-11):** confirmed — "النون مع الميم من هجاء (طسم)
فاتحة الشعراء والقصص أدغمها كل القراء إلا حمزة وأبا جعفر" (Ḥafṣ reads it with
full idghām with ghunnah); the sources note it explicitly as the exception to
the same-word restriction on idghām.
**Oracle:** annotates only the madd of the letter names; no assimilation
annotations inside fawātiḥ. **Oracle #2 (checked 2026-07-11):** likewise —
`madda_necessary` on the letters only, nothing between طسٓ and مٓ or across
طسٓ تِلْكَ.
**Why the datasets are silent:** the assimilating nūn lives inside the letter NAME «سين»,
which has no glyph on the page. Annotation of written letters cannot express this rule.
**Verdict:** annotation-scope gap in both datasets (and unavoidably so); the
recitation (idghām in طسم by all readers except Ḥamzah and Abū Jaʿfar) is not
in dispute. Kept in the
`fawatih` classification bucket rather than as failures; recorded here because
the underlying phenomenon (rules applying to letter-*names*, not letters) is a
genuinely interesting formalization point.

## R-008 — The echo at the end of the name ṣād: 3 sites

**Sites:** 7:1 الٓمٓصٓ، 19:1 كٓهيعٓصٓ، 38:1 صٓ
**Rules-as-written:** the letter is recited by its name, صَادْ, which ends in a still
dāl, one of the five letters of qalqalah (jazariyyah:23, 38).
**Oracle:** marks the six-count madd of the name and nothing more, as with R-007: the
dāl is recited but not written.
**Verdict:** engine correct; a limit of marking written letters only.

## R-009 — The pronoun's long vowel at a stop — **RESOLVED 2026-12-24 (our bug)**

**Sites:** 28 verse ends such as أَهْلِهِۦ, and every such word inside a verse when a
reader stops on it.
**Original fault:** when the word is stopped on, the pronoun's hāʾ is still and its
lengthened vowel is not read. The engine kept a two-count madd there.
**Why the comparison did not show it:** the harness set these spans aside as natural
madd at a word end, outside the oracle's scope. The label was given by category. Tested
word by word, the 28 did not meet the definition of a natural madd at a stop.
**Resolution:** the madd is no longer given at a stop. The spans set aside are now
tested on every run in the same way as the disagreements.
