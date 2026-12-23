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
