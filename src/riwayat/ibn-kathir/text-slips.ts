import type { TextSlip } from "../common/text-slips.js";
import type { Transmitter } from "./lexical.js";

/** Words that the two KFGQPC prints write against the reading, in the Meccan
 * count and by code point. The other differences of print-slips.ts are ways
 * of writing. A test compares every printed vowel and letter with its sound. */
const zanin: TextSlip = { surah: 81, ayah: 24, printed: "\u0628\u0650\u0636\u0638\u064e\u0646\u0650\u064a\u0646\u0656", mended: "\u0628\u0650\u0638\u064e\u0646\u0650\u064a\u0646\u0656",
  source: "Bi-ẓanīnin has ẓāʾ (1104 with al-Wāfī). The print has ḍād and ẓāʾ together." };
export const TEXT_SLIPS: Readonly<Record<Transmitter, readonly TextSlip[]>> = {
  bazzi: [zanin],
  qunbul: [zanin,
    { surah: 4, ayah: 135, printed: "\u0623\u064f\u0646\u0650\u0632\u064e\u0644\u064e", mended: "\u0623\u064f\u0646\u0632\u0650\u0644\u064e",
      source: "Unzila is passive, with kasrah on the zāy (610 with al-Wāfī). The print has kasrah on the still nūn and fatḥah on the zāy." },
    { surah: 10, ayah: 16, printed: "\u0648\u064e\u0644\u064e\u0627", mended: "\u0648\u064e\u0644\u064e\u0627\u0652",
      source: "Wa-la-adrākum has no alif for Qunbul (744 with al-Wāfī). The print marks the same silent alif at 75:1 and forgets it here." },
    { surah: 20, ayah: 70, printed: "\u0621\u064e\u0627\u06ec\u0670\u0645\u064e\u0646\u062a\u064f\u0645\u064f\u06e5", mended: "\u0621\u064e\u0627\u0645\u064e\u0646\u062a\u064f\u0645\u064f\u06e5",
      source: "Āmantum is a statement with one hamzah for Qunbul here (190 with al-Wāfī). The print has al-Bazzī's softened second hamzah." },
  ],
};
