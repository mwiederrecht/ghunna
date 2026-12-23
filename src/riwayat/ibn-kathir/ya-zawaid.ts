/** Added ya entries in Shatibiyyah 420–441 with al-Wafi. Phrases are
 * occurrence identifiers, not written-word keys. The stop alternatives are
 * independently ordered and are not a license to change the connected form. */
export type YaPresence = "retained" | "omitted";
export interface ZaidaSite {
  readonly surah: number;
  readonly phrase: string;
  readonly lines: readonly number[];
  readonly bazzi: { readonly connected: readonly YaPresence[]; readonly stop: readonly YaPresence[] };
  readonly qunbul: { readonly connected: readonly YaPresence[]; readonly stop: readonly YaPresence[] };
  readonly note?: string;
}
const retained = { connected: ["retained"], stop: ["retained"] } as const;
const omitted = { connected: ["omitted"], stop: ["omitted"] } as const;
const both = (surah: number, phrase: string, lines: readonly number[]): ZaidaSite => ({ surah, phrase, lines: [421, ...lines], bazzi: retained, qunbul: retained });
const bazziOnly = (surah: number, phrase: string, lines: readonly number[]): ZaidaSite => ({ surah, phrase, lines: [421, ...lines], bazzi: retained, qunbul: omitted });

export const YA_ZAWAID: readonly ZaidaSite[] = [
  both(13, "al-kabir al-mutaali", [796]),
  both(89, "wa-l-layli idha yasri", [423]),
  both(54, "muhtiin ila al-dai", [423]),
  both(42, "wa-min ayatihi al-jawari", [423]),
  both(50, "yawma yunadi al-munadi", [423]),
  both(18, "asa an yahdiyani rabbi", [423]),
  both(18, "asa rabbi an yutiyani khayran", [423]),
  both(18, "ala an tuallimani", [423]),
  both(17, "la-in akhkhartani ila yawm al-qiyama", [424]),
  both(20, "alla tattabiani", [424]),
  both(18, "dhalika ma kunna nabghi", [424, 425]),
  both(11, "yawma yati la takallamu nafs", [424, 425]),
  bazziOnly(14, "rabbana wa-taqabbal duai", [425]),
  both(40, "ittabiuni ahdikum", [425]),
  both(18, "in tarani ana aqalla", [426]),
  both(27, "atumiddunani bi-malin", [426]),
  bazziOnly(54, "yawma yadu al-dai", [426]),
  { surah: 89, phrase: "jabu al-sakhra bil-wadi", lines: [421, 427], bazzi: retained,
    qunbul: { connected: ["retained"], stop: ["retained", "omitted"] } },
  bazziOnly(89, "fa-yaqulu rabbi akramani", [428]),
  bazziOnly(89, "fa-yaqulu rabbi ahanani", [428]),
  { surah: 27, phrase: "fa-ma ataniya allahu khayr", lines: [429], bazzi: omitted, qunbul: omitted },
  both(34, "wa-jifanin kal-jawabi", [430]),
  both(22, "sawa al-akifu fihi wal-badi", [430]),
  { surah: 7, phrase: "fa-huwa al-muhtadi", lines: [430], bazzi: omitted, qunbul: omitted },
  { surah: 18, phrase: "fa-huwa al-muhtadi", lines: [430], bazzi: omitted, qunbul: omitted },
  { surah: 3, phrase: "wa-man ittaba-ani", lines: [431], bazzi: omitted, qunbul: omitted },
  both(12, "hatta tutuni mawthiqan", [432]),
  { surah: 12, phrase: "innahu man yattaqi wa-yasbir", lines: [434], bazzi: omitted, qunbul: retained },
  { surah: 12, phrase: "yarta wa-yalab", lines: [441], bazzi: omitted, qunbul: omitted,
    note: "The poem reports alternatives for Qunbul; al-Wafi says retention is outside the route of the poem and its source and selects omission in both modes." },
] as const;
