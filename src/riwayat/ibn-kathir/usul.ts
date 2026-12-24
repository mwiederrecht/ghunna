/** The chapters of principles (Shāṭibiyyah 95–444 and 1134 on, with al-Wāfī)
 * that need no function of their own: junctions of surahs, mergers and clear
 * readings, inclination, rāʾ and lām. Ways stand in order of preference where
 * the source ranks them. The other chapters have their own modules. */
export interface UsulRuling {
  readonly id: string;
  readonly poemLines: readonly number[];
  readonly note: string;
  readonly bazzi: readonly string[];
  readonly qunbul: readonly string[];
}

export const USUL: readonly UsulRuling[] = [
  { id: "istiadha", poemLines: [95, 96, 97, 98, 99], note: "Seek refuge before reading. The standard formula follows al-Nahl. Al-Wafi on 99 distinguishes public recitation and private reading.", bazzi: ["aloud", "quiet"], qunbul: ["aloud", "quiet"] },
  { id: "basmala-between-surahs", poemLines: [100, 101, 107], note: "Between surahs except before Bara'a: the permitted choices are paired junctions, not independent decisions.", bazzi: ["stop / basmala / stop", "stop / basmala / join", "join / basmala / join"], qunbul: ["stop / basmala / stop", "stop / basmala / join", "join / basmala / join"] },
  { id: "anfal-baraa", poemLines: [105, 107], note: "From al-Anfal to Bara'a, without basmala; the source does not rank the three choices here.", bazzi: ["stop", "sakt", "join"], qunbul: ["stop", "sakt", "join"] },
  { id: "basmala-start", poemLines: [105, 106], note: "Begin surahs with basmala except Bara'a. At an interior start either use or omit it.", bazzi: ["required-except-baraa"], qunbul: ["required-except-baraa"] },
  { id: "pronoun-him", poemLines: [110, 113, 114, 115], note: "Alayhim, ilayhim and ladayhim have ha kasra, also when mim moves before a sakin.", bazzi: ["kasra"], qunbul: ["kasra"] },
  { id: "attached-mim", poemLines: [111], note: "An attached second pronoun after mim, as in an ulzimukumuha, retains waw within the word.", bazzi: ["waw"], qunbul: ["waw"] },
  { id: "large-mergers", poemLines: [116, 117, 131, 132, 157], note: "No general merger of two moving consonants. The changed ya of al-lai is a separate case.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "single-hamza", poemLines: [214, 215, 216, 217, 218, 219, 220, 221, 222, 223, 224], note: "No general substitution of a single sakin hamza. Lexical substitutions including Yajuj belong to the farsh.", bazzi: ["realized"], qunbul: ["realized"] },
  { id: "naql", poemLines: [226, 229, 230, 231, 232, 233, 234], note: "Keep the hamza in Adan al-ula, with tanwin kasra and article lam sakin when joined. Restore wasl before lam at a fresh start. See 502 and 598 for lexical transfer.", bazzi: ["no-general-transfer"], qunbul: ["no-general-transfer"] },
  { id: "stop-on-hamza", poemLines: [235, 254], note: "No Hamza or Hisham stop substitutions.", bazzi: ["realize"], qunbul: ["realize"] },
  { id: "idh", poemLines: [259, 260, 261], note: "Dhal of idh before ت ز ص د س ج; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "qad", poemLines: [262, 263, 264, 265], note: "Dal of qad before س ذ ض ظ ز ج ص ش; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "feminine-ta", poemLines: [266, 267, 268, 269], note: "Sakin feminine ta before س ث ص ز ظ ج; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "hal-bal", poemLines: [270, 271, 272, 273], note: "Lam of hal before ن ت ث and of bal before ت ظ ز س ن ط ض. The agreed mergers in 275 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "agreed-small-mergers", poemLines: [274, 275, 276], note: "In connection: idh before dhāl or ẓāʾ; qad before ta or dal; feminine ta before ta, dal or ta emphatic; and lam of qul, bal or hal before lam or ra. A first sakin identical consonant merges except for a long-vowel letter and the stated ha-sakt exception.", bazzi: ["idgham"], qunbul: ["idgham"] },
  { id: "intrinsic-mim-before-ba", poemLines: [276, 1151], note: "Ghayth 1:54 at hum bi-muminin explicitly accepts both for all readers, preferring concealment. Al-Nashr 2:25–26 reports al-Dani's choice of concealment. Excludes a linked plural mim.", bazzi: ["ikhfa-with-ghunna", "izhar"], qunbul: ["ikhfa-with-ghunna", "izhar"] },
  // 69:28–29, for those who keep the hāʾ in connection. Al-Nashr 2:20–21 and
  // Ghayth al-Nafʿ 1:601: the light pause belongs with the clear hamzah in
  // kitābiyah innī, which is Ibn Kathīr's reading. Al-Wāfī accepts both.
  { id: "maliyah-halaka", poemLines: [276, 1079], note: "The hāʾ of the pause before halaka. Clear means a light pause without breath.", bazzi: ["sakt-izhar", "idgham"], qunbul: ["sakt-izhar", "idgham"] },
  { id: "jazm-ba-before-fa", poemLines: [277], note: "The five named occurrences of a jussive ba before fa in al-Nisa, al-Rad, al-Isra, Ta Ha and al-Hujurat.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "yafal-dhalika-and-nakhsif-bihim", poemLines: [278], note: "The jussive lam of yafal before dhalika and the fa of nakhsif before bihim.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "udhtu-nabadhtuha-urithtumuha", poemLines: [279], note: "Dhal before ta in udhtu and nabadhtuha, and tha before ta in urithtumuha.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "jussive-ra-before-lam", poemLines: [280], note: "A jussive ra before a lam in the following word.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "opening-nun-before-waw", poemLines: [281], note: "Nun of Ya Sin before wal-Quran and nun of Nun before wal-qalam.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "irkab-maana", poemLines: [281, 282, 283, 284, 285], note: "The ba of irkab before mim of maana in Hud; al-Wafi describes al-Bazzi's izhar first.", bazzi: ["izhar", "idgham"], qunbul: ["idgham"] },
  { id: "yalhath-dhalik", poemLines: [281, 282, 283, 284, 285], note: "The tha of yalhath before dhal of dhalik in al-Araf.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "yuadhdhib-man-baqara", poemLines: [281, 282, 283, 284, 285], note: "The sakin ba before mim in yuadhdhib man yasha in al-Baqara. Al-Wafi rejects the poem's alternative idgham for Ibn Kathir on this route.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "sad-yurid-labithta", poemLines: [282], note: "Dal before dhal in the opening Sad of Maryam, dal before tha in yurid thawaba, and tha before ta in labithta and its cited forms.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "ta-sin-mim", poemLines: [283], note: "Final nun of sin before mim in the openings of al-Shuara and al-Qasas. Only Hamza reads clearly.", bazzi: ["idgham-with-ghunna"], qunbul: ["idgham-with-ghunna"] },
  { id: "ittakhadhtum-akadhtum", poemLines: [283], note: "Dhal before ta in ittakhadhtum and akhadhtum and the cited singular and plural forms.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "nun-tanwin", poemLines: [286, 287, 288, 289, 290], note: "Nun sakina and tanwin: idgham without ghunna before lam and ra, with ghunna before ya nun mim waw, except that nun before waw or ya in the same word is clear; izhar before the six throat letters, iqlab before ba and ikhfa before the remaining fifteen letters.", bazzi: ["common-nasal-rules"], qunbul: ["common-nasal-rules"] },
  { id: "inclination", poemLines: [291, 311, 314, 327, 334, 339, 342, 546, 646, 647, 648, 649, 738, 739, 740, 741, 757], note: "No imala, taqlil or inclination at feminine ha anywhere, including al-tawrah, raʾā in every state, the opening letters, adra and majraha.", bazzi: ["fath"], qunbul: ["fath"] },
  { id: "ra-weight", poemLines: [349, 350, 351, 352, 353, 355, 356, 357, 358], note: "Thin a kasra ra or sakin ra after an original same-word kasra unless an emphatic consonant follows in the word. At a pure stop look through a neutral sakin to kasra or thin after sakin ya. Rawm follows the joined weight. Otherwise heavy. See firq, Misr and qitr.", bazzi: ["according-to-vowel-and-context"], qunbul: ["according-to-vowel-and-context"] },
  { id: "firq-ra", poemLines: [350, 351], note: "The ra of firqin in al-Shuara; al-Wafi records both tafkhim and tarqiq for every reader. Al-Nashr 2:103: the texts for tarqiq are many, and al-Dani calls it the accepted one.", bazzi: ["tarqiq", "tafkhim"], qunbul: ["tarqiq", "tafkhim"] },
  { id: "qitr-ra-stop", poemLines: [355, 356, 357], note: "The ra of ayn al-qitr at a stop: al-Wafi gives both and prefers tarqiq.", bazzi: ["tarqiq", "tafkhim"], qunbul: ["tarqiq", "tafkhim"] },
  { id: "misr-ra-stop", poemLines: [355, 356, 357], note: "The ra of Misr at a stop: al-Wafi gives both and prefers tafkhim.", bazzi: ["tafkhim", "tarqiq"], qunbul: ["tafkhim", "tarqiq"] },
  { id: "ordinary-lam", poemLines: [359, 360, 361, 362], note: "Apart from the divine name, no Warsh thickening.", bazzi: ["thin"], qunbul: ["thin"] },
  { id: "divine-name-lam", poemLines: [363, 364], note: "Lam of the divine name after kasra has tarqiq; after fath or damma it has tafkhim. Both interrogative Allah sites have tafkhim under either hamza treatment.", bazzi: ["according-to-preceding-vowel"], qunbul: ["according-to-preceding-vowel"] },
  { id: "articulation", poemLines: [1138, 1149, 1150, 1151, 1152, 1153, 1154, 1155, 1156, 1157, 1158, 1159], note: "Seven elevated letters, emphatic subset sad dad ta za, and qalqalah on sakin qaf ta ba jim dal. Use shared articulation and nasal rules.", bazzi: ["shared"], qunbul: ["shared"] },
] as const;
