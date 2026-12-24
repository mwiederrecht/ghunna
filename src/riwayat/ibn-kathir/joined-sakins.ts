/** Shāṭibiyyah 495–498 with al-Wāfī. When a final sākin or tanwīn meets a
 * word that begins with hamzat al-waṣl and whose third letter has an inherent
 * ḍammah, Ibn Kathīr joins them with ḍammah, where Ḥafṣ has kasrah. Both
 * arguments are lexical forms, the first in its joined shape: qul is given
 * as quli, with its helping kasrah.
 *
 * The first sākin is lām, tāʾ, nūn, wāw or dāl (Abū Shāmah on 495–497). In
 * these words the final kasrah is only a help. The kasrah of a case ending or
 * of a dropped yāʾ, as in yā qawmi, is not. */
const HELPED = /^(?:[\u0648\u0641]\u064e)?(?:مَن|أَن|أَو|قُل|قَالَت|لَقَد|لَٰكِن)\u0650$/u;
const TANWIN = /[\u064b-\u064d\u0656\u0657\u065e][\u0627\u0649]?$/u;
// The article is no verb. In these stems the ḍammah on the third letter is
// incidental: imshū, iqḍū, ibnū, iʾtū, and the nouns ibn, ism and imruʾ.
const INCIDENTAL = /^\u0671(?:\u0644\u0644?[\u0621-\u064a]|\u0645\u0634|\u0642\u0636|\u0628\u0646|\u0626\u062a|\u0633\u0645|\u0645\u0631)/u;

export function joinsWithDamma(word: string, next: string): boolean {
  if (!HELPED.test(word) && !TANWIN.test(word)) return false;
  // A doubled second letter is itself the third letter: ittaqū has fatḥah.
  return /^\u0671[\u0621-\u064a][\u0621-\u064a]\u064f/u.test(next) && !INCIDENTAL.test(next);
}
