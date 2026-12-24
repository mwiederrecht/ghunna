# The recitations

ghunna reads Ḥafṣ by default. Since 1.0.0 it can read seven more transmitters,
all by the way of al-Shāṭibiyyah.

| Recitation | Export | Page | Text it needs (KFGQPC file) | Verses | Status |
| --- | --- | --- | --- | ---: | --- |
| Warsh ʿan Nāfiʿ, by al-Azraq | `WARSH_AZRAQ` | [warsh.md](warsh.md), [العربية](warsh.ar.md) | Warsh v10, `warshData_v10.json` | 6,214 | compared |
| Qālūn ʿan Nāfiʿ, by Abū Nashīṭ | `QALUN` | [qalun.md](qalun.md) | Qālūn v10, `QaloonData_v10.json` | 6,214 | compared |
| Shuʿbah ʿan ʿĀṣim | `SHUBAH` | [shubah.md](shubah.md) | Shuʿbah v08, `ShoubaData08.json` | 6,236 | compared |
| al-Bazzī ʿan Ibn Kathīr | `BAZZI` | [ibn-kathir.md](ibn-kathir.md) | al-Bazzī v07, `BazziData_v07.json` | 6,220 | compared |
| Qunbul ʿan Ibn Kathīr | `QUNBUL` | [ibn-kathir.md](ibn-kathir.md) | Qunbul v07, `QumbulData_v07.json` | 6,220 | compared |
| al-Dūrī ʿan Abī ʿAmr | `DURI_ABU_AMR` | [abu-amr.md](abu-amr.md) | al-Dūrī v09, `DooriData_v09.json` | 6,217 | compared |
| al-Sūsī ʿan Abī ʿAmr | `SUSI` | [abu-amr.md](abu-amr.md) | al-Sūsī v09, `SoosiData09.json` | 6,217 | compared |

<!-- The status of a recitation is stated here and nowhere else. Every other page links here. -->
## Status

**compared** means this. The output was compared with a separate derivation made
from the books: every verse joined to the next and stopped on at its end, and
every word stopped on and begun from. The differences that remained were
examined one by one. That derivation was also made by an AI, and it is not in
this repository.

No qualified reader has reviewed the output of any of the seven. Check it
with a qualified teacher before you teach from it.

`confidence: "certain"` on an entry says that the sources used here settle the
point. `flagged` says that they do not. Neither is a reader's approval.

## The text

The Qurʾān text of these recitations is not in the package. It is the work of
the King Fahd Glorious Qurʾān Printing Complex in Madinah (KFGQPC), and you
supply it.

- **Where to get it.** The Complex offered the files on its
  [page for developers](https://web.archive.org/web/20250907020432/https://qurancomplex.gov.sa/en/techquran/dev/).
  On 24 December 2026 that page and its downloads no longer answered; the link
  is an archived copy. The library was built on the copies in
  [thetruetruth/quran-data-kfgqpc](https://github.com/thetruetruth/quran-data-kfgqpc),
  a third party's repository.
- **Which version.** Take the versions in the table. Newer ones may not load. In
  the Complex's Warsh 2.1 the verse number is a single sign, and
  `loadRiwayahCorpus` refuses it: "Invalid verse-number suffix at 1:1".
- **On what terms.** We found no licence for the text files: none on the archived
  page, in the `read.me` inside the Warsh download, or in the third-party
  repository. The page itself says "all rights reserved". The font shipped beside
  the text has a licence of its own: it may be used, copied and distributed free
  of charge, and may not be sold or modified. If you want to publish the text, ask
  the Complex.

In a checkout of this repository, `npm run riwayat:fetch` downloads the eight
files into `vendor/riwayat/kfgqpc` and checks each against a pinned SHA-256. That
folder is ignored by git and is never published.

## Calling it

```ts
import { readFileSync } from "node:fs";
import { annotateVerse, loadRiwayahCorpus, WARSH_AZRAQ } from "ghunna";

const corpus = loadRiwayahCorpus(readFileSync("warshData_v10.json", "utf8"));
const { text, annotations } = annotateVerse(2, 3, { riwayah: WARSH_AZRAQ, corpus });

const letters = [...text];               // ranges count codepoints
for (const a of annotations) console.log(letters.slice(...a.range).join(""), a.rule, a.counts ?? "");
// 21 entries, among them:
// آ أُ  madd-munfasil 6
// لَا   naql
// لَا   madd-badal 4      (a.wajh.options: 4 or 6 with the other choices as they stand)
// رَ    ra-tarqiq
```

Where two ways are transmitted, pass the one you want:
`{ ...WARSH_AZRAQ, maddBadal: 2, dhawatAlYa: "fath", maddArid: 2 }`. The options of each
transmitter are on its page. A value he does not read throws a `RangeError`
with the reason.

## Limits that all seven share

- **Verse numbers are those of the edition**, not of Ḥafṣ. The verse Ḥafṣ calls
  2:2 is 2:1 for Warsh.
- **Load the whole file.** Each word is found by its place in the complete text, so
  `annotateVerse` throws a `TypeError` when verses are missing. `annotate(text)`
  has no place to go by: it throws for six of the seven, and for Warsh it answers
  with fewer certain entries.
- **Give each recitation its own text.** `annotateVerse` counts the verses and looks
  at three words that only this transmitter writes in this way. With the file of
  another transmitter it throws a `TypeError` that names him. It does not compare the
  whole text, so a changed word elsewhere is not noticed.
- **The library reads the letters of the edition.** Where the file has a slip, the page
  of the recitation says what is done about it.
- **The seven are in `ghunna`, not in `ghunna/core`**, which holds Ḥafṣ only.
- **`RULE_META` holds the 41 rules of Ḥafṣ.** The other labels carry their name and
  citation on the entry itself.

## Sources

The books below were consulted and are cited by line, page or place. Apart from
the poem lines in [docs/sources](../sources/shatibiyyah.md), no passage of them is
reproduced.

| Work | Author | Status |
| --- | --- | --- |
| *Ḥirz al-amānī* (al-Shāṭibiyyah) | al-Shāṭibī, d. 590 AH | Public domain. The lines used most are in [shatibiyyah.md](../sources/shatibiyyah.md), numbered as in al-Zuʿbī's edition. |
| *al-Durar al-lawāmiʿ* | Ibn Barrī, d. 730 AH | Public domain. Cited only. |
| *al-Taysīr*, *Jāmiʿ al-bayān*, *al-Bayān fī ʿadd āy al-Qurʾān* | al-Dānī, d. 444 AH | Public domain works, read in modern editions. Cited only. |
| *al-Nashr*, *al-Muqaddimah al-Jazariyyah* | Ibn al-Jazarī, d. 833 AH | As above. The Jazariyyah is in full in [jazariyyah.md](../sources/jazariyyah.md). |
| *Ibrāz al-maʿānī* | Abū Shāmah, d. 665 AH | As above. |
| *Ghayth al-nafʿ* | al-Ṣafāqusī, d. 1118 AH | As above. |
| *al-Wāfī*, *al-Budūr al-zāhirah* | ʿAbd al-Fattāḥ al-Qāḍī, d. 1403 AH | Modern books, taken to be in copyright. Cited only; no passage is quoted. |

## For developers

[architecture.md](architecture.md) (the shared core),
[alignment.md](alignment.md) (how a word is found),
[kfgqpc-encoding.md](kfgqpc-encoding.md) and [qalun-encoding.md](qalun-encoding.md)
(the signs in the files).
