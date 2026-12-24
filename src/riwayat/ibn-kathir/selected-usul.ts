/** Source-checked selections, not an exhaustive Ibn Kathir profile.
 * These are descriptions of readings, not rules inferred from printed marks.
 * Each entry is from the cited Shatibiyyah lines and al-Wafi on those lines.
 * Alternatives are ordered as given by the cited exposition where it orders them.
 */
export interface SelectedReading {
  readonly id: string;
  readonly lines: readonly number[];
  readonly scope: string;
  readonly bazzi: readonly string[];
  readonly qunbul: readonly string[];
}

export const SELECTED_USUL: readonly SelectedReading[] = [
  { id: "basmala-between-surahs", lines: [100, 101, 107], scope: "Between surahs except before Bara'a: the permitted choices are paired junctions, not independent decisions.", bazzi: ["stop / basmala / stop", "stop / basmala / join", "join / basmala / join"], qunbul: ["stop / basmala / stop", "stop / basmala / join", "join / basmala / join"] },
  { id: "anfal-baraa", lines: [105, 107], scope: "From al-Anfal to Bara'a, without basmala; the source does not rank the three choices here.", bazzi: ["stop", "sakt", "join"], qunbul: ["stop", "sakt", "join"] },
  { id: "mim-jam-moving", lines: [111], scope: "Plural mim followed by a moving sound in connection, including a hamza; an attached pronoun has its own general rule.", bazzi: ["mim-damma-with-waw"], qunbul: ["mim-damma-with-waw"] },
  { id: "mim-jam-sakin", lines: [111, 113, 114, 115], scope: "Plural mim followed by a sakin in connection.", bazzi: ["mim-damma-without-waw"], qunbul: ["mim-damma-without-waw"] },
  { id: "mim-jam-stop", lines: [111, 112, 113, 114, 115], scope: "Stopping on plural mim, without an attached pronoun.", bazzi: ["mim-sukun"], qunbul: ["mim-sukun"] },
  { id: "ha-kinaya-before-sakin", lines: [158, 159], scope: "Pronominal ha before a sakin in connection, whatever precedes it.", bazzi: ["short-ha"], qunbul: ["short-ha"] },
  { id: "ha-kinaya-before-moving", lines: [158, 159], scope: "Pronominal ha before a moving sound in connection, whether preceded by a moving sound or a sakin; linking vowel is waw after damma and ya after kasra.", bazzi: ["ha-with-sila"], qunbul: ["ha-with-sila"] },
  { id: "ha-kinaya-stop", lines: [158, 159], scope: "Pronominal ha at a stop; the linking vowel is dropped.", bazzi: ["no-sila"], qunbul: ["no-sila"] },
  { id: "yuddihi-and-kindred", lines: [160, 161, 162, 163], scope: "Yuaddihi in both Al Imran passages; nuwallihi and nuslihi in al-Nisa; nutihi in Al Imran and al-Shura; fa-alqihi ilayhim in al-Naml; yatihi muminan in Ta Ha: connected ha is kasra with ya sila.", bazzi: ["ha-kasra-with-ya-sila"], qunbul: ["ha-kasra-with-ya-sila"] },
  { id: "yattaqihi", lines: [161, 162, 163], scope: "Wa-yattaqihi in al-Nur: qaf kasra and connected ha kasra with ya sila.", bazzi: ["qaf-kasra-ha-kasra-with-ya-sila"], qunbul: ["qaf-kasra-ha-kasra-with-ya-sila"] },
  { id: "yardahu", lines: [164, 165], scope: "Yardahu lakum in al-Zumar: connected ha damma with waw sila.", bazzi: ["ha-damma-with-waw-sila"], qunbul: ["ha-damma-with-waw-sila"] },
  { id: "yarahu", lines: [164, 165], scope: "Both yarahu forms in al-Zalzala: connected ha damma with waw sila and sakin ha at a stop.", bazzi: ["connected-sila-stop-sukun"], qunbul: ["connected-sila-stop-sukun"] },
  { id: "argih", lines: [166, 167], scope: "Arjih in al-Araf and al-Shuara in connection.", bazzi: ["sakin-hamza-ha-damma-with-sila"], qunbul: ["sakin-hamza-ha-damma-with-sila"] },
  { id: "munfasil", lines: [168, 169, 170], scope: "A long vowel before a hamza beginning the next word, including ha and mim sila; counts are vowel counts.", bazzi: ["2"], qunbul: ["2"] },
  { id: "muttasil", lines: [168, 169, 170], scope: "Long vowel before an established hamza in the same word, in connection; counts are vowel counts.", bazzi: ["4"], qunbul: ["4"] },
  { id: "badal", lines: [171, 172, 173, 174, 175], scope: "Long vowel after a hamza, without another cause of length; counts are vowel counts.", bazzi: ["2"], qunbul: ["2"] },
  { id: "joined-sakins-before-damma-wasl", lines: [495, 496, 497, 498], scope: "When a final sakin or tanwin joins a following word whose wasl hamza takes damma at a fresh start and whose third letter has inherent damma, give the first sakin damma. A merely incidental damma and a following article do not qualify.", bazzi: ["first-sakin-damma"], qunbul: ["first-sakin-damma"] },
  { id: "madd-lazim", lines: [176], scope: "Long vowel before a necessary sakin in the same word, including al-Bazzi's doubled ta; counts are vowel counts.", bazzi: ["6"], qunbul: ["6"] },
  { id: "fawatih-ayn", lines: [177, 178], scope: "The letter ayn in the openings of Maryam and al-Shura: the preceding lin sound has six or four counts, with six preferred by al-Wafi.", bazzi: ["6", "4"], qunbul: ["6", "4"] },
  { id: "fawatih-mim-allah", lines: [177, 178], scope: "Mim of Alif Lam Mim before Allah at the opening of Al Imran, when joined: retain the original six counts or shorten to two as the mim moves to meet Allah.", bazzi: ["6", "2"], qunbul: ["6", "2"] },
  { id: "madd-arid", lines: [176], scope: "Long vowel before a consonant made sakin by a stop; al-Wafi says 6 and 4 are more widely established, with 2 also permitted.", bazzi: ["6", "4", "2"], qunbul: ["6", "4", "2"] },
  { id: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], scope: "First hamza fath, second moving fath, kasr or damm: general rule; specific lexical and wasl-hamza exceptions require separate review.", bazzi: ["second-tashil-no-separating-alif"], qunbul: ["second-tashil-no-separating-alif"] },
  { id: "interrogative-article", lines: [192, 193, 194], scope: "The six interrogative al-dhakarayn, al-an and Allah sites: the article wasl hamza changes, without separating alif; al-Wafi prefers substitution.", bazzi: ["wasl-hamza-ibdal-6", "wasl-hamza-tashil"], qunbul: ["wasl-hamza-ibdal-6", "wasl-hamza-tashil"] },
  { id: "aamantum-taha", lines: [189, 190, 191], scope: "Amantum in Ta Ha: al-Bazzi retains the first interrogative hamza and softens the second; Qunbul drops the first. The originally sakin hamza is replaced by alif.", bazzi: ["first-realized-second-softened-third-alif"], qunbul: ["first-dropped-second-realized-third-alif"] },
  { id: "aamantum-araf-and-nushur-aamintum", lines: [189, 190, 191, 1076], scope: "Amantum after Firawn in al-Araf and a-amintum after al-nushur in al-Mulk: when joined, Qunbul replaces the first hamza by waw and softens the second; at a fresh start he realizes the first.", bazzi: ["first-realized-second-softened"], qunbul: ["joined-first-waw-second-softened; fresh-first-realized-second-softened"] },
  { id: "ha-antum", lines: [559, 560, 561, 562], scope: "Ha antum wherever it occurs: al-Bazzi keeps the long alif of the demonstrative particle and realizes the following hamza, with two counts when connected; Qunbul omits that alif and realizes the hamza. Al-Wafi interprets Qunbul's ha as substitution for the first interrogative hamza.", bazzi: ["ha-long-2-then-realized-hamza"], qunbul: ["ha-short-then-realized-hamza"] },
  { id: "aimma", lines: [199], scope: "The five occurrences of a'immatan/a'immata; pure ya substitution is not from the poem's route according to al-Wafi.", bazzi: ["second-tashil-no-separating-alif"], qunbul: ["second-tashil-no-separating-alif"] },
  { id: "two-hamzas-second-sakin", lines: [225], scope: "Two hamzas in one word with a naturally sakin second hamza: replace the second with a long vowel of the first's vowel quality.", bazzi: ["second-ibdal"], qunbul: ["second-ibdal"] },
  { id: "sirat", lines: [108, 109], scope: "Sirat in all its indefinite, definite and suffixed occurrences.", bazzi: ["sad"], qunbul: ["sin"] },
  { id: "maliki-yawm", lines: [108, 109], scope: "Maliki yawm al-din in al-Fatiha, without an alif after mim.", bazzi: ["maliki"], qunbul: ["maliki"] },
  { id: "firq-ra", lines: [350, 351], scope: "The ra of firqin in al-Shuara; al-Wafi records both tafkhim and tarqiq for every reader.", bazzi: ["tafkhim", "tarqiq"], qunbul: ["tafkhim", "tarqiq"] },
  { id: "qitr-ra-stop", lines: [355, 356, 357], scope: "The ra of ayn al-qitr at a stop: al-Wafi gives both and prefers tarqiq.", bazzi: ["tarqiq", "tafkhim"], qunbul: ["tarqiq", "tafkhim"] },
  { id: "misr-ra-stop", lines: [355, 356, 357], scope: "The ra of Misr at a stop: al-Wafi gives both and prefers tafkhim.", bazzi: ["tafkhim", "tarqiq"], qunbul: ["tafkhim", "tarqiq"] },
  { id: "divine-name-lam", lines: [363, 364], scope: "Lam of the divine name after kasra has tarqiq; after fath or damma it has tafkhim. Both interrogative Allah sites have tafkhim under either hamza treatment.", bazzi: ["according-to-preceding-vowel"], qunbul: ["according-to-preceding-vowel"] },
  { id: "hadin-walin-waqin-baqin-stop", lines: [794], scope: "Hadin, walin, waqin and ma inda Allahi baqin wherever they occur: tanwin in connection and a restored sakin ya on stopping. Al-Taysir 1:132 and Abu Shama on 794 confirm these four.", bazzi: ["connected-tanwin-stop-ya"], qunbul: ["connected-tanwin-stop-ya"] },
  { id: "feminine-open-ta-stop", lines: [378], scope: "Feminine ha written as open ta: stop with ha; lexical and script classification is still required.", bazzi: ["ha"], qunbul: ["ha"] },
  { id: "hayhat-stop", lines: [379], scope: "The two hayhat words in al-Muminun at a stop.", bazzi: ["ha"], qunbul: ["ta"] },
  { id: "interrogative-ma-stop", lines: [386], scope: "Interrogative fima, mimma, amma, lima and bima at a stop; al-Wafi reports the ha first.", bazzi: ["added-ha", "no-added-ha"], qunbul: ["no-added-ha"] },
  { id: "ya-abat-stop", lines: [380], scope: "Stopping on ya abat wherever it occurs.", bazzi: ["ha"], qunbul: ["ha"] },
  { id: "idh", lines: [259, 260, 261], scope: "Dhal of idh before the six letters of this chapter; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "qad", lines: [262, 263, 264, 265], scope: "Dal of qad before the eight letters of this chapter; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "feminine-ta", lines: [266, 267, 268, 269], scope: "Sakin feminine ta before the six letters of this chapter; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "hal-bal", lines: [270, 271, 272, 273], scope: "Lam of hal and bal before the letters of the chapter.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "agreed-small-mergers", lines: [274, 275, 276], scope: "In connection: idh before dhāl or ẓāʾ; qad before ta or dal; feminine ta before ta, dal or ta emphatic; and lam of qul, bal or hal before lam or ra. A first sakin identical consonant merges except for a long-vowel letter and the stated ha-sakt exception.", bazzi: ["idgham"], qunbul: ["idgham"] },
  { id: "jazm-ba-before-fa", lines: [277], scope: "The five named occurrences of a jussive ba before fa in al-Nisa, al-Rad, al-Isra, Ta Ha and al-Hujurat.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "yafal-dhalika-and-nakhsif-bihim", lines: [278], scope: "The jussive lam of yafal before dhalika and the fa of nakhsif before bihim.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "udhtu-nabadhtuha-urithtumuha", lines: [279], scope: "Dhal before ta in udhtu and nabadhtuha, and tha before ta in urithtumuha.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "jussive-ra-before-lam", lines: [280], scope: "A jussive ra before a lam in the following word.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "opening-nun-before-waw", lines: [281], scope: "Nun of Ya Sin before wal-Quran and nun of Nun before wal-qalam.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "sad-yurid-labithta", lines: [282], scope: "Dal before dhal in the opening Sad of Maryam, dal before tha in yurid thawaba, and tha before ta in labithta and its cited forms.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "ittakhadhtum-akadhtum", lines: [283], scope: "Dhal before ta in ittakhadhtum and akhadhtum and the cited singular and plural forms.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "nun-tanwin", lines: [286, 287, 288, 289, 290], scope: "Nun sakina and tanwin: idgham without ghunna before lam and ra, with ghunna before ya nun mim waw, except that nun before waw or ya in the same word is clear; izhar before the six throat letters, iqlab before ba and ikhfa before the remaining fifteen letters.", bazzi: ["common-nasal-rules"], qunbul: ["common-nasal-rules"] },
  { id: "irkab-maana", lines: [281, 282, 283, 284, 285], scope: "The ba of irkab before mim of maana in Hud; al-Wafi describes al-Bazzi's izhar first.", bazzi: ["izhar", "idgham"], qunbul: ["idgham"] },
  { id: "yalhath-dhalik", lines: [281, 282, 283, 284, 285], scope: "The tha of yalhath before dhal of dhalik in al-Araf.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "yuadhdhib-man-baqara", lines: [281, 282, 283, 284, 285], scope: "The sakin ba before mim in yuadhdhib man yasha in al-Baqara. Al-Wafi rejects the poem's alternative idgham for Ibn Kathir on this route.", bazzi: ["izhar"], qunbul: ["izhar"] },
] as const;
