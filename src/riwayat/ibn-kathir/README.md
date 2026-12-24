# Ibn Kathīr through al-Bazzī and Qunbul

These tables describe the Shāṭibiyyah route. The line numbers refer to the
numbered poem and al-Wāfī on those lines. The scope of a row is part of the
reading. When the source ranks alternatives the preferred one comes first.
When it gives an order without a preference the row follows that order.

## Using the tables

- `selected-usul.ts` and `selected-farsh.ts` give the shared and lexical
  rulings. One line may govern several clauses. A reading can agree with Ḥafṣ.
  The yāʾ recapitulations in the farsh point back to the yāʾ chapters.
- Apply lexical changes before boundary rules. `pronouns.ts` recognizes a
  vocalized lexical suffix without looking for a small wāw or yāʾ. Supply
  the next pronounced sound or an explicit stop to `linkAtBoundary`.
  Classify al-Bazzī's doubled tāʾ before assimilation. In ʿanhu talahhā
  the link survives the doubling and takes six counts. A fresh start
  at the actual tāʾ differs from starting on its attached fāʾ or lām.
- `in-word-hamzas.ts`, `cross-hamzas.ts`, `repeated-interrogation.ts`
  and `allai.ts` describe different contexts. In two words, choose a whole
  way. A count before a changed first hamza and a count for the replacement
  of a second hamza belong to their respective vowels. Splitting the words
  removes the pairing and restores the ordinary stop and start rules.
- `ya-idafa.ts` uses Kūfan verse, stem and occurrence within that verse.
  For example, the two occurrences of maʿī in 9:83 take different vowels.
  `ya-zawaid.ts` gives separate connected and stopped forms. Its 62 disputed
  sites exclude the written yāʾs discussed in 440–441.
- `stops.ts` takes the underlying indefinite noun, even where a printed
  small yāʾ suggests the stop. Use the common feminine open-tāʾ classifier
  on the selected reading. `takbir.ts` is a session choice at the close
  of recitation. It supplies no verse annotations.

## Audit

`alignment.ts` consumes whole surahs in order. Keys for the six spans
refer to Ḥafṣ. The doubled-tāʾ coordinates and the print observations use
the Meccan editions' verse counts. All word indices start at zero.
`print-slips.ts` distinguishes reading discrepancies from encoding differences.

The corpus test reconstructs the three streams from the aligned columns,
including insertions and fused words. It tests the links and neighboring
signs separately from lexical changes. The witness file holds test-only
reference edits and short spelling checks, keyed to table entries. These
fixtures are evidence for the location and form of a difference. The
authority for the ruling remains the cited passage. Unwritten alternatives,
stops and starts need the source and the separate state tests.

Al-Wāfī gives six and four for the two doubled dual nūns with līn.
Al-Budūr and Ghayth also report two. For al-Bazzī's substituted yāʾ in
al-lāʾī before yaʾisna, al-Wāfī accepts both performances. Al-Budūr
restricts this route to iẓhār. The tables preserve both disagreements.

Part 2 needs the common sound stream, including a cross-verse neighbour,
an explicit stop and fresh start, and source origins spanning split or
combined words. Keep the printed evidence outside the reading policy.
