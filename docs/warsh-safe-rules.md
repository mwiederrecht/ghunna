# Displaying Warsh readings

Use `annotateVerse` with the KFGQPC Warsh v10 corpus and `WARSH_AZRAQ`. The examples below use that edition’s verse numbers. This guide covers the selected performance. A student should be able to distinguish the reading in use from other ways of reading the same word.

## Pick the performance first

1. Use `continue` for the usual connection to the next verse. The default sūrah boundary uses sakt, so the last word there takes its stop form. Use `stop` to stop at the end of the verse.
2. For a stop inside the verse, pass `stopAt` with the zero-based word index. The next word starts afresh. Use `startFresh: true` to begin on the first word without the preceding verse.
3. In `both`, pick a side before displaying anything. A shared rule may carry two complete readings under `contexts`. Two different rules on one letter may instead have different `appliesIn` values. Preserve duplicate occurrences.

```ts
function readingFor(a: Annotation, side: "wasl" | "waqf") {
  if (a.contexts) return a.contexts[side];
  if (a.appliesIn && a.appliesIn !== side) return undefined;
  return a;
}

const visible = result.annotations
  .map(a => readingFor(a, "waqf"))
  .filter(a => a?.confidence === "certain");
```

Use only the selected side’s ranges, counts, choice, confidence and citation. Ranges index Unicode code points in the returned text. A supplied basmalah and the following verse each have their own text and ranges.

## What the label establishes

| Field or rule | How to present it |
| --- | --- |
| `confidence` | Withhold a flagged analysis. Other annotations on the word may still be established. If a paired reading is flagged, withhold the whole combination as a recommendation. |
| `counts` | Display the number of ḥarakāt on the vowel governed by the label. A span may include a trigger consonant, a silent seat or the next word’s hamzah. Never give every character in the span that length. |
| `wajh.selected` | The reading used here. A single current option may be the result of a pairing. |
| `wajh.options` | Choices under the current settings. Use the [parameter table](riwayat/warsh.md#options) to change the appropriate input and annotate again. Some display strings combine a treatment with a length. |
| `transmittedReadings` and `tahrirat` | Show the source and conditions alongside alternatives. The source list may include readings requiring different settings. It can also be partial. |
| `taqlil`, `dhawat-al-ya`, `fath-ra`, `imala-kubra` | Describe vowel quality. Use the accompanying madd label for length. In *raʾā* the inclination also affects the rāʾ before the hamzah. |
| `silent` | Identify the omitted letter in the selected performance. An alif suppressed before hamzat al-waṣl may return at a stop. A written seat alone establishes no extra vowel. |
| `hamzat-wasl`, `hamzat-qat`, `naql` | Show the actual onset for the start or connection requested. A fresh start can restore a hamzah and remove the transfer. |
| `waqf-vowel` | Offer only the methods given at that stop. Rawm keeps part of a vowel audible. Ishmām indicates ḍammah with the lips. An absent option gives no permission to add it. |

## Cases an app should handle

- At 7:97 the wāw takes the transferred vowel. The hamzah is silent in connection. There is no long vowel on the conjunction (226, 692).
- At 2:282, `stopAt: 14` starts *uʾtumina* on word 15. The initial substitute has `madd-badal` fixed at two (174). In connection it has `madd-tabii` of two. Changing the general badal length leaves both counts alone.
- At 87:1, 87:11, 92:15 and 92:17 a full yāʾ carries the final alif. It drops before the next connecting hamzah. At a stop show taqlīl and two counts (168–170, 307, 315, 335–336).
- At the six *nuthur* endings in al-Qamar and *yasr* at 89:4, the stopped rāʾ has two weights with sukūn. Rawm requires the light reading. The default with sukūn is heavy in *nuthur* and light in *yasr*.
- At 10:51 and 10:91 take the first length from `hamzatayn-kalima` on the ibdāl reading. The later length comes from `madd-badal` in connection and `madd-arid-lissukun` at the stop. Consult [the disputed combinations](../RESIDUE-WARSH.md#choices-which-need-a-warning) before showing alternatives.
- A stop can release a pairing across the break. Keep the selected reading on earlier words. Recompute the options on both sides of the break.

## Program settings

The list covers the rule IDs emitted by the default verse performances. It applies after projection and the confidence check. Additional choices, fresh starts and internal stops can produce other labels. For these, check the specific reading and conditions in [the Warsh guide](riwayat/warsh.md). This is a display policy for the tested edition, with no guarantee of complete coverage for arbitrary text.

```json
{
  "modes": ["continue", "stop", "both"],
  "projectContextsFirst": true,
  "requireConfidence": "certain",
  "safe": [
    "izhar-halqi", "izhar-mutlaq", "idgham-bighunnah", "idgham-bila-ghunnah",
    "iqlab", "ikhfa-haqiqi", "ghunnah-mushaddadah", "ikhfa-shafawi",
    "idgham-shafawi", "izhar-shafawi", "idgham-mithlayn", "idgham-riwayah",
    "izhar-riwayah", "izhar-mutajanisayn", "lam-qamariyyah", "lam-shamsiyyah",
    "lam-jalalah-tafkhim", "lam-jalalah-tarqiq", "lam-taghliz", "lam-tarqiq",
    "tafkhim-istila", "ra-tafkhim", "ra-tarqiq", "qalqalah-sughra",
    "qalqalah-kubra", "madd-tabii", "madd-muttasil", "madd-munfasil",
    "madd-badal", "madd-lin-mahmuz", "madd-arid-lissukun", "madd-lin",
    "madd-iwad", "madd-lazim-kalimi-muthaqqal", "madd-lazim-kalimi-mukhaffaf",
    "madd-lazim-harfi-muthaqqal", "madd-lazim-harfi-mukhaffaf", "naql",
    "ibdal-hamzah", "hamzatayn-kalima", "hamzatayn-kalimatayn", "tashil-hamzah",
    "hadhf-hamzah", "taqlil", "dhawat-al-ya", "imala-kubra", "sila-mim-jam",
    "sila-ha-kinayah", "qasr-ha-kinayah", "hamzat-wasl", "ya-idafah",
    "ya-zaidah", "ishmam-vowel", "taamanna", "waqf-ta-marbuta", "waqf-vowel",
    "sakt", "surah-boundary", "silent"
  ]
}
```
