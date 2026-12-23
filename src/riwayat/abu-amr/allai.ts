/** Al-Shāṭibiyyah 131 with al-Wāfī; al-Budūr al-Zāhirah vol. 1 pp. 253,
 * 322. The caller identifies al-lāʾī and whether the next sound is the yāʾ
 * of yaʾisna. Readings are ordered with the indicated madd first. */
export interface AllaiOption {
  hamza: "tashil" | "sakin-ya";
  precedingLength: 2 | 4 | 6;
  indication: "ordinary-continuation" | "rawm-at-stop" | "sukun-at-stop";
  junction: "none" | "izhar" | "idgham";
}
export function allaiReading(input: { connected: boolean; followedByYaisna: boolean }): {
  options: readonly AllaiOption[]; lines: readonly number[];
  disagreements: readonly { sources: readonly string[]; detail: string }[];
} {
  const tashil = (precedingLength: 4 | 2): AllaiOption => ({ hamza: "tashil", precedingLength,
    indication: input.connected ? "ordinary-continuation" : "rawm-at-stop", junction: "none" });
  const ya = (junction: AllaiOption["junction"]): AllaiOption => ({ hamza: "sakin-ya", precedingLength: 6,
    indication: input.connected ? "ordinary-continuation" : "sukun-at-stop", junction });
  const disputedJunction = input.connected && input.followedByYaisna;
  return {
    options: [tashil(4), tashil(2), ...(disputedJunction ? [ya("izhar"), ya("idgham")] : [ya("none")])],
    lines: [131, 168, 169, 170],
    disagreements: disputedJunction ? [{ sources: ["al-Wafi on 131", "al-Budur al-Zahira vol. 1 p. 322"],
      detail: "Al-Wafi reports both junction readings as transmitted; al-Budur restricts the Shatibiyya route to izhar and attributes idgham to routes in al-Nashr." }] : [],
  };
}
