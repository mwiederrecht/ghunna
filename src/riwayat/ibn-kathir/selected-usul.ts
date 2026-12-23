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
  { id: "argih", lines: [166, 167], scope: "Arjih in al-Araf and al-Shuara in connection.", bazzi: ["sakin-hamza-ha-damma-with-sila"], qunbul: ["sakin-hamza-ha-damma-with-sila"] },
  { id: "munfasil", lines: [168, 169, 170], scope: "A long vowel before a hamza beginning the next word, including ha and mim sila; counts are vowel counts.", bazzi: ["2"], qunbul: ["2"] },
  { id: "muttasil", lines: [168, 169, 170], scope: "Long vowel before an established hamza in the same word, in connection; counts are vowel counts.", bazzi: ["4"], qunbul: ["4"] },
  { id: "badal", lines: [171, 172, 173, 174, 175], scope: "Long vowel after a hamza, without another cause of length; counts are vowel counts.", bazzi: ["2"], qunbul: ["2"] },
  { id: "madd-lazim", lines: [176], scope: "Long vowel before a necessary sakin in the same word, including al-Bazzi's doubled ta; counts are vowel counts.", bazzi: ["6"], qunbul: ["6"] },
  { id: "madd-arid", lines: [176], scope: "Long vowel before a consonant made sakin by a stop; al-Wafi says 6 and 4 are more widely established, with 2 also permitted.", bazzi: ["6", "4", "2"], qunbul: ["6", "4", "2"] },
  { id: "two-hamzas-one-word", lines: [183, 184, 195, 196, 197, 198, 200, 201], scope: "First hamza fath, second moving fath, kasr or damm: general rule; specific lexical and wasl-hamza exceptions require separate review.", bazzi: ["second-tashil-no-separating-alif"], qunbul: ["second-tashil-no-separating-alif"] },
  { id: "interrogative-article", lines: [192, 193, 194], scope: "The six interrogative al-dhakarayn, al-an and Allah sites: the article wasl hamza changes, without separating alif; al-Wafi prefers substitution.", bazzi: ["wasl-hamza-ibdal-6", "wasl-hamza-tashil"], qunbul: ["wasl-hamza-ibdal-6", "wasl-hamza-tashil"] },
  { id: "aamantum-taha", lines: [189, 190, 191], scope: "Amantum in Ta Ha: al-Bazzi retains the first interrogative hamza and softens the second; Qunbul drops the first. The originally sakin hamza is replaced by alif.", bazzi: ["first-realized-second-softened-third-alif"], qunbul: ["first-dropped-second-realized-third-alif"] },
  { id: "aamantum-araf-and-nushur-aamintum", lines: [189, 190, 191], scope: "Amantum after Firawn in al-Araf and a-amintum after al-nushur in al-Mulk: when joined, Qunbul replaces the first hamza by waw and softens the second; at a fresh start he realizes the first.", bazzi: ["first-realized-second-softened"], qunbul: ["joined-first-waw-second-softened; fresh-first-realized-second-softened"] },
  { id: "aimma", lines: [199], scope: "The five occurrences of a'immatan/a'immata; pure ya substitution is not from the poem's route according to al-Wafi.", bazzi: ["second-tashil-no-separating-alif"], qunbul: ["second-tashil-no-separating-alif"] },
  { id: "two-hamzas-second-sakin", lines: [225], scope: "Two hamzas in one word with a naturally sakin second hamza: replace the second with a long vowel of the first's vowel quality.", bazzi: ["second-ibdal"], qunbul: ["second-ibdal"] },
  { id: "sirat", lines: [108, 109], scope: "Sirat in all its indefinite, definite and suffixed occurrences.", bazzi: ["sad"], qunbul: ["sin"] },
  { id: "maliki-yawm", lines: [108, 109], scope: "Maliki yawm al-din in al-Fatiha, without an alif after mim.", bazzi: ["maliki"], qunbul: ["maliki"] },
  { id: "feminine-open-ta-stop", lines: [378], scope: "Feminine ha written as open ta: stop with ha; lexical and script classification is still required.", bazzi: ["ha"], qunbul: ["ha"] },
  { id: "hayhat-stop", lines: [379], scope: "The two hayhat words in al-Muminun at a stop.", bazzi: ["ha"], qunbul: ["ta"] },
  { id: "interrogative-ma-stop", lines: [386], scope: "Interrogative fima, mimma, amma, lima and bima at a stop; al-Wafi reports the ha first.", bazzi: ["added-ha", "no-added-ha"], qunbul: ["no-added-ha"] },
  { id: "ya-abat-stop", lines: [380], scope: "Stopping on ya abat wherever it occurs.", bazzi: ["ha"], qunbul: ["ha"] },
  { id: "idh", lines: [259, 260, 261], scope: "Dhal of idh before the six letters of this chapter; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "qad", lines: [262, 263, 264, 265], scope: "Dal of qad before the eight letters of this chapter; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "feminine-ta", lines: [266, 267, 268, 269], scope: "Sakin feminine ta before the six letters of this chapter; the agreed mergers in lines 274–276 are separate.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "hal-bal", lines: [270, 271, 272, 273], scope: "Lam of hal and bal before the letters of the chapter.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "irkab-maana", lines: [281, 282, 283, 284, 285], scope: "The ba of irkab before mim of maana in Hud; al-Wafi describes al-Bazzi's izhar first.", bazzi: ["izhar", "idgham"], qunbul: ["idgham"] },
  { id: "yalhath-dhalik", lines: [281, 282, 283, 284, 285], scope: "The tha of yalhath before dhal of dhalik in al-Araf.", bazzi: ["izhar"], qunbul: ["izhar"] },
  { id: "yuadhdhib-man-baqara", lines: [281, 282, 283, 284, 285], scope: "The sakin ba before mim in yuadhdhib man yasha in al-Baqara. Al-Wafi rejects the poem's alternative idgham for Ibn Kathir on this route.", bazzi: ["izhar"], qunbul: ["izhar"] },
] as const;
