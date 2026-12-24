# Alignment groups

`alignedTanzilWords` returns a source word only for a supported one-to-one
correspondence. `alignedTanzilGroups` in `src/riwayat/common/verse-alignment.ts`
returns the separate anchored groups touching a target verse. Each group
contains ordered target and source entries with their own verse number, word
index, and tokenized word. A `division` group has differing word boundaries;
`reading-and-division` additionally has a cited reading difference; an
`orthographic` group records a cited spelling gap. A group is not itself a
letter alignment or a proof that source vowels apply to the target.

The shared matcher recognizes a split or join only between exact outer
anchors, with matching concatenated skeletons and compatible written vowel
and doubling features. A recitation's `AlignmentPolicy.wordGroups` may name
other source-backed cases; the references must be consecutive and retain
exact outer anchors. A consumer must establish the particular letter
correspondence it uses, and source offsets never index target text. When a
word belongs to a group, the one-word API deliberately returns `undefined`
for it. Recitation rules receive the groups separately as
`alignedSourceGroups`; Warsh removes source outcome hints before use.

At the alignment merge, the exact weak-source count was 1,297, not 1,293:
the two *āl-āna* words at 10:51:6 and 10:91:0 each add a connected and a
stopped row. The later explicit natural-length labels change the count to
1,291: five word differences disappear in both modes (2:27:5, 2:257:9,
4:46:17, 5:23:11 and 9:76:5), while two weak rows become differences in
both modes (2:241:16 with mīm ṣilah and 6:125:7 with hamzah substitution).
The remaining word-level differences do not by themselves prove a letter
correspondence. The alif lengths follow al-Wāfī on 168–170 and 291–294;
the other two treatments are described on 112 and 214–215 respectively.

## Warsh gaps and their evidence

The following are edition word positions, not verse-text offsets. A group
establishes the position of the words; it does not transfer a pronunciation
from one edition to the other.

- **15:7:0:** joined *law-mā* corresponds to two source words. The written
  letters and vowels concatenate between exact neighbors.
- **37:17:0–1:** the conjunction and *ābāʾunā* are separate in the target
  and joined in the source. Al-Wāfī on 995–996 distinguishes the transmitted
  vowels of the conjunction.
- **40:26:12:** target *wa-an* corresponds to source *aw an*. This is a
  reading difference as well as a division; al-Wāfī on 1010–1011 gives the
  conjunction and vowel for each reader. Source vowels must not be borrowed.
- **41:50:5:** joined *naʾā bi-jānibihī* corresponds to two source words at
  41:51:5–6. The joined spelling does not make their internal boundary a
  one-word source match.
- **72:16:0–1:** target *wa-an law* corresponds to the joined source form;
  the source writes the nūn assimilated into lām. Al-Wāfī on 286 explains
  the nūn–lām assimilation.
- **7:136:12:** the final tāʾ spelling differs from the source at 7:137:12;
  a word-position match alone does not decide a stopping form.
- **33:53:29:** target *yūdhī* has wāw for the source's sākin hamzah. The
  group supplies its position; the ibdāl rule separately verifies its
  letters and vowel (214–215; al-Wāfī on those lines).
- **39:66:6:** source *jīʾa* at 39:69:6 has an additional written alif;
  al-Nashr I:452 discusses that spelling. It is not a second long vowel.

Each group can expose `letterPairs`, ordered pairs of group-relative word and
letter indices. Pairs establish written positions, not equal vowels, sounds,
or stop forms. When concatenated base letters are identical, every position
is paired automatically. Different sequences require an explicit, cited
policy and exact base-letter shapes on both sides; if either shape changes,
the projection is withheld. An unpaired letter has no asserted counterpart. The eight Warsh
groups have been checked as follows:

| Target | Letter correspondence and its limit |
| --- | --- |
| 15:7 | All four letters of *law-mā* pair in order across the source's two words. |
| 37:17 | All nine letters pair across the two target words and the one source word. Al-Wāfī on 995–996 decides the conjunction's reading, not its position. |
| 40:26 | Only the two letters of *an* pair. Target *wa-* and source *aw* are different conjunction readings (1010–1011), so their letters are unpaired. |
| 41:50 | All eleven written positions, including the small final yāʾ, pair across the source word break. A paired hamzah does not transfer its source vowel. |
| 72:16 | The wāw and hamzah of *wa-an* and the two letters of *law* pair in order. The target nūn is unpaired: the source writes the nūn–lām assimilation without it (286). |
| 7:136 | The four positions of *kalimat* pair, including the differently written final tāʾ; its stopping treatment is a separate rule. |
| 33:53 | The four positions pair, including Warsh's wāw with the source's sākin hamzah (214–215). The ibdāl consumer requires that pair as well as the surrounding-letter and vowel checks. |
| 39:66 | Four positions pair; the extra source alif in *jīʾa* is unpaired (al-Nashr I:452). |

These are positional correspondences only. In particular, no group lends
source vowels to another reading, and the separately sourced stop/start rules
decide how a paired letter is pronounced at a stop.

## Qālūn and split words

The Qālūn audit uses `QALOON_ALIGNMENT_POLICY`. Of 118 target words without a one-word match, 106 have a separate reading, ten belong to six divided or joined phrases and two have different spellings (7:136 and 39:66). The ten comprise four phrases with a reading difference (7:97, 37:17, 40:26 and 56:51) plus two changes of division alone (15:32 and 72:16). The policy preserves Qālūn’s sākin wāw at 7:97, 37:17 and 56:51 (al-Wāfī on 692 and 995–996). Each of those three groups has two target words and one source word. Source vowels remain unavailable to the one-word API. This policy is for alignment only.

## Exclusions from positional comparison

The five *aligned-ibdāl* exclusions are decisions, not five unanswered
reading questions. At 4:151@111 and 48:10@206, al-Wāfī gives Nāfiʿ's nūn
against Ḥafṣ's yāʾ (611–612 and 1041), and the separate substitution rule
applies (214–215). At 9:37@19 he explicitly gives replacement and assimilation
in *al-nasīʾ* (224). These three readings are established; the positional
matrix still says “uncompared” because the different word shapes do not meet
its equal-length predicate. Treating them as equal-length comparisons would
misstate what that matrix proves.

At 90:20@20 and 104:8@22, al-Wāfī on 220 reports Abū ʿAmr's hamzated root
*āṣada* and the other derivation *awṣada* with original wāw; on 1114 he gives
Nāfiʿ's pronounced wāw. The sound is established, but that linguistic
disagreement does not establish an original hamzah for an aligned-ibdāl
claim. The compact report gives counts; omit `--summary` to inspect each
reason. These exclusions do not license source vowels to be copied into a
different reading.
