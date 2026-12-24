/** Selected yāʾāt zawāʾid. The named phrase and sūrah are part of the
 * identity; they are not a license to apply the rule to homographs elsewhere.
 * At a stop a retained yāʾ is sākin. General continuation/stop rule: al-Shāṭibiyyah 421–422, al-Wāfī there. */
export interface YaZaidaEntry {
  id: string;
  surah: number;
  line: number;
  transmitters: readonly ["duri", "susi"];
  continuation: readonly ("retain" | "retain-open" | "omit")[];
  stop: readonly ("retain" | "omit")[];
}
const normal = (id: string, surah: number, line: number): YaZaidaEntry => ({
  id, surah, line, transmitters: ["duri", "susi"], continuation: ["retain"], stop: ["omit"],
});
const optionalInContinuation = (id: string): YaZaidaEntry => ({
  id, surah: 89, line: 428, transmitters: ["duri", "susi"], continuation: ["omit", "retain"], stop: ["omit"],
});
export const SELECTED_YA_ZAIDA: readonly YaZaidaEntry[] = [
  normal("idha-yasri", 89, 423), normal("ila-al-dai", 54, 423),
  normal("wa-min-ayatihi-al-jawari", 42, 423), normal("al-munadi-min-makan", 50, 423),
  normal("asa-an-yahdiyani", 18, 423), normal("asa-rabbi-an-yutiyani", 18, 423),
  normal("ala-an-tuallimani", 18, 423), normal("lain-akhkhartani", 17, 424),
  normal("alla-tattabiani", 20, 424), normal("dhalika-kunna-nabghi", 18, 424),
  normal("yawma-yati-la-takallamu", 11, 424), normal("rabbana-wa-taqabbal-duai", 14, 425),
  normal("ittabiuni-ahdikum", 40, 425), normal("in-tarani-ana", 18, 426),
  normal("atumiddunani-bi-mal", 27, 426), normal("yawma-yadu-al-dai", 54, 426),
  optionalInContinuation("rabbi-akramani"), optionalInContinuation("rabbi-ahanani"),
  { id: "fa-ma-ataniya-allah", surah: 27, line: 429, transmitters: ["duri", "susi"], continuation: ["retain-open"], stop: ["retain", "omit"] },
  normal("jifanin-kal-jawabi", 34, 430), normal("al-akifu-fihi-wal-badi", 22, 430),
  normal("fahuwa-al-muhtadi-isra", 17, 430), normal("fahuwa-al-muhtadi-kahf", 18, 430),
  normal("wa-man-ittabaani", 3, 431), normal("thumma-kiduni", 7, 431),
  normal("hatta-tutuni-mawthiqan", 12, 432), normal("fa-la-tasalni", 11, 432),
  normal("wa-la-tukhzuni", 11, 433), normal("bima-ashraktumuni", 14, 433),
  normal("wa-qad-hadani", 6, 433), normal("wattaquni-ya-uli", 2, 433),
  normal("wakhshawni-wa-la-tashtaru", 5, 433), normal("wa-khafuni-in-kuntum", 3, 434),
  normal("dawata-al-dai", 2, 436), normal("idha-daani", 2, 436),
  normal("wattabiuni-hadha-siratun", 43, 439),
];

/** The poem and al-Wāfī's route-specific correction do not agree here.
 * Keep the competing attributions alongside the route chosen by addedYa. */
export const DISPUTED_YA_ZAIDA = {
  id: "fa-bashshir-ibadi",
  surah: 39,
  line: 439,
  transmitter: "susi",
  poem: { continuation: "retain-open", stop: "retain-sakin" },
  taysir: { continuation: "retain-open", stop: "retain-sakin", place: "vol. 1, pp. 66 and 188" },
  nashr: { continuation: ["retain-open", "omit"], stopAfterRetention: ["retain-sakin", "omit"], place: "vol. 2, pp. 188–189", routeNote: "Ibn al-Jazari attributes the retained reading to a route outside al-Taysir and calls both retention and omission sound transmissions." },
  wafi: { continuation: "omit", stop: "omit", basis: "route-specific correction citing al-Nashr" },
} as const;

/** The al-Wāfī transcription names al-Aʿrāf where the poem and other
 * commentaries identify al-Isrāʾ. The al-Aʿrāf form has a written yāʾ. */
export const MUHTADI_SOURCE_DISAGREEMENT = {
  line: 430,
  poem: { surahs: [17, 18], source: "al-Shatibiyyah 430" },
  wafi: { surahs: [7, 18], source: "al-Wafi on 430–434" },
  corroboration: ["Abu Shama vol. 1 pp. 309–310", "al-Nashr vol. 2 p. 183", "al-Taysir in al-Isra and al-Kahf"],
  note: "Abu Shama says the al-Araf form has a written ya agreed by all; this flags the differing al-Wafi transcription rather than treating it as a third omitted-ya site.",
} as const;

/** 421–422, 439. The connected and stopped forms belong to one
 * transmission. A route correction is not an extra independent choice
 * of stop. Al-Taysīr explicitly gives Abū Shuʿayb retention in both
 * states and quotes Abū Ḥamdūn separately at al-Zumar. */
export function addedYa(id: string, transmitter: "duri" | "susi") {
  if (id === DISPUTED_YA_ZAIDA.id) {
    const omission = { continuation: "omit", stop: "omit" } as const;
    return { lines: [421, 422, 439], readings: [omission],
      ...(transmitter === "susi" ? { disagreement: DISPUTED_YA_ZAIDA } : {}) };
  }
  const entry = SELECTED_YA_ZAIDA.find(x => x.id === id);
  if (!entry) throw new RangeError("unknown added ya");
  return { lines: [421, 422, entry.line], readings: entry.continuation.flatMap(continuation =>
    entry.stop.map(stop => ({ continuation, stop }))) };
}
