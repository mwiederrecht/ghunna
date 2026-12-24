import { changedHamzaMaddPairs } from "./madd.js";
import type { Transmitter } from "./great-idgham.js";

/** Al-Shāṭibiyyah 131 and 965–966 with al-Wāfī; al-Budūr al-Zāhirah vol. 1 pp. 253,
 * 322. The caller identifies al-lāʾī and whether the next sound is the yāʾ
 * of yaʾisna. Readings are ordered with the indicated madd first. */
export interface AllaiOption {
  hamza: "tashil" | "sakin-ya";
  precedingLength: 2 | 4 | 6;
  indication: "ordinary-continuation" | "rawm-at-stop" | "sukun-at-stop";
  junction: "none" | "izhar" | "idgham";
}
export function allaiReading(input: {
  connected: boolean;
  followedByYaisna: boolean;
  selection?: { transmitter: Transmitter; otherMunfasil: 2 | 4 };
}): {
  options: readonly AllaiOption[]; lines: readonly number[];
  disagreements: readonly { sources: readonly string[]; detail: string }[];
} {
  const tashil = (precedingLength: 4 | 2): AllaiOption => ({ hamza: "tashil", precedingLength,
    indication: input.connected ? "ordinary-continuation" : "rawm-at-stop", junction: "none" });
  const ya = (junction: AllaiOption["junction"]): AllaiOption => ({ hamza: "sakin-ya", precedingLength: 6,
    indication: input.connected ? "ordinary-continuation" : "sukun-at-stop", junction });
  const disputedJunction = input.connected && input.followedByYaisna;
  const {selection} = input;
  const lengths = selection
    ? changedHamzaMaddPairs({transmitter:selection.transmitter, treatment:"tashil"})
      .filter(pair=>pair.otherMunfasil===selection.otherMunfasil).map(pair=>pair.changedHamzaMadd)
    : [4,2] as const;
  if (!lengths.length) throw new RangeError("unavailable munfasil for this transmitter");
  return {
    options: [...lengths.map(tashil), ...(disputedJunction ? [ya("izhar"), ya("idgham")] : [ya("none")])],
    lines: [131, 168, 169, 170, 208, 965, 966],
    disagreements: disputedJunction ? [{ sources: ["al-Wafi on 131", "al-Budur al-Zahira vol. 1 p. 322"],
      detail: "Al-Wafi reports both junction readings as transmitted; al-Budur restricts the Shatibiyya route to izhar and attributes idgham to routes in al-Nashr." }] : [],
  };
}

/** Source-named phrase scopes and independently identified positions;
 * each tuple is [surah, edition-specific ayah, zero-based word index]. */
export const ALLAI_FOUR_OCCURRENCES = [
  { surah: 33, phrase: "allai-tuzahirun", reference: { duri: [33,4,11], susi: [33,4,11], hafs: [33,4,11] } },
  { surah: 58, phrase: "allai-waladnahum", reference: { duri: [58,2,11], susi: [58,2,11], hafs: [58,2,11] } },
  { surah: 65, phrase: "allai-yaisna", reference: { duri: [65,3,0], susi: [65,3,0], hafs: [65,4,0] } },
  { surah: 65, phrase: "allai-lam-yahidna", reference: { duri: [65,3,11], susi: [65,3,11], hafs: [65,4,11] } },
] as const;
