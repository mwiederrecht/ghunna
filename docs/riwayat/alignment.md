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

No group establishes source vowels for another reading merely because its
words occur in the same position. Full letter projections at the split/join
boundaries remain to be established case by case, and stop forms remain with
the stop/start package.

The remaining *aligned-ibdāl* exclusions are individually identified in the
full evidence audit: 4:151@111 and 48:10@206 have a person-prefix farsh
change (611–612 and 1041); 9:37@19 has the separately stated *al-nasīʾ*
treatment (224); and 90:20@20 and 104:8@22 retain the disputed hamzah versus
wāw etymology (220, 1114). The compact report gives counts; omit `--summary`
to inspect each reason. Those exclusions do not license source vowels to be
copied into a different reading.
