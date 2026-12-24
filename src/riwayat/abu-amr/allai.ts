import { changedHamzaMaddPairs } from "./madd.js";
import type { Transmitter } from "./great-idgham.js";

/** Al-Shāṭibiyyah 131 and 965–966 with al-Wāfī; al-Budūr al-Zāhirah vol. 1 pp. 253,
 * 322. The caller identifies al-lāʾī and whether the next sound is the yāʾ
 * of yaʾisna. The still yāʾ stands first: 965 gives it as the reading, 966
 * adds the softened hamza, and al-Taysīr has only the yāʾ (al-Nashr I 404,
 * Ghayth on al-Aḥzāb). */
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
    options: [...(disputedJunction ? [ya("izhar"), ya("idgham")] : [ya("none")]), ...lengths.map(tashil)],
    lines: [131, 168, 169, 170, 208, 965, 966],
    disagreements: disputedJunction ? [{ sources: ["al-Wafi on 131", "al-Budur al-Zahira vol. 1 p. 322"],
      detail: "Al-Wafi reports both junction readings as transmitted; al-Budur restricts the Shatibiyya route to izhar and attributes idgham to routes in al-Nashr." }] : [],
  };
}
