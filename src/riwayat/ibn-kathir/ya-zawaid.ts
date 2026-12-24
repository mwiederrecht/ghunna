/** Added ya entries in Shatibiyyah 420–441 with al-Wafi. Phrases are
 * occurrence identifiers, not written-word keys. The stop alternatives are
 * independently ordered and are not a license to change the connected form. */
export type YaPresence = "retained" | "omitted";
export interface ZaidaSite {
  readonly surah: number;
  readonly kufanVerse: number;
  readonly stem: string;
  readonly phrase: string;
  readonly poemLines: readonly number[];
  readonly bazzi: { readonly connected: readonly YaPresence[]; readonly stop: readonly YaPresence[] };
  readonly qunbul: { readonly connected: readonly YaPresence[]; readonly stop: readonly YaPresence[] };
  readonly note?: string;
}
const retained = { connected: ["retained"], stop: ["retained"] } as const;
const omitted = { connected: ["omitted"], stop: ["omitted"] } as const;
const both = (surah: number, kufanVerse: number, stem: string, phrase: string, poemLines: readonly number[]): ZaidaSite => ({ surah, kufanVerse, stem, phrase, poemLines: [421, ...poemLines], bazzi: retained, qunbul: retained });
const bazziOnly = (surah: number, kufanVerse: number, stem: string, phrase: string, poemLines: readonly number[]): ZaidaSite => ({ surah, kufanVerse, stem, phrase, poemLines: [421, ...poemLines], bazzi: retained, qunbul: omitted });

const neither = (surah: number, kufanVerse: number, stem: string, phrase: string, line: number): ZaidaSite => ({
  surah, kufanVerse, stem, phrase, poemLines: [line], bazzi: omitted, qunbul: omitted,
});

// 422 counts 62 loci for the seven readers, excluding 440. Abu Shama
// on 422 explains the difference from al-Taysir’s chapter count.
export const YA_ZAWAID: readonly ZaidaSite[] = [
  both(40, 15, "ٱلتلاق", "yawma al-talaqi", [435]),
  both(40, 32, "ٱلتناد", "yawma al-tanadi", [435]),
  both(13, 9, "ٱلمتعال", "al-kabir al-mutaali", [435]),
  both(89, 4, "يسر", "wa-l-layli idha yasri", [423]),
  both(54, 8, "ٱلداع", "muhtiin ila al-dai", [423]),
  both(42, 32, "ٱلجوار", "wa-min ayatihi al-jawari", [423]),
  both(50, 41, "ٱلمناد", "yawma yunadi al-munadi", [423]),
  both(18, 24, "يهدين", "asa an yahdiyani rabbi", [423]),
  both(18, 40, "يؤتين", "asa rabbi an yutiyani khayran", [423]),
  both(18, 66, "تعلمن", "ala an tuallimani", [423]),
  both(17, 62, "أخرتن", "la-in akhkhartani ila yawm al-qiyama", [424]),
  both(20, 93, "تتبعن", "alla tattabiani", [424]),
  both(18, 64, "نبغ", "dhalika ma kunna nabghi", [424, 425]),
  both(11, 105, "يأت", "yawma yati la takallamu nafs", [424, 425]),
  bazziOnly(14, 40, "دعاء", "rabbana wa-taqabbal duai", [425]),
  both(40, 38, "ٱتبعون", "ittabiuni ahdikum", [425]),
  both(18, 39, "ترن", "in tarani ana aqalla", [426]),
  both(27, 36, "أتمدونن", "atumiddunani bi-malin", [426]),
  bazziOnly(54, 6, "ٱلداع", "yawma yadu al-dai", [426]),
  // Al-Nashr 2:191: retention at the stop is the way of al-Taysīr for Qunbul,
  // omission that of the majority.
  { surah: 89, kufanVerse: 9, stem: "بٱلواد", phrase: "jabu al-sakhra bil-wadi", poemLines: [421, 427], bazzi: retained,
    qunbul: { connected: ["retained"], stop: ["retained", "omitted"] } },
  bazziOnly(89, 15, "أكرمن", "fa-yaqulu rabbi akramani", [428]),
  bazziOnly(89, 16, "أهنن", "fa-yaqulu rabbi ahanani", [428]),
  { surah: 27, kufanVerse: 36, stem: "ءاتىن", phrase: "fa-ma ataniya allahu khayr", poemLines: [429], bazzi: omitted, qunbul: omitted },
  both(34, 13, "كٱلجواب", "wa-jifanin kal-jawabi", [430]),
  both(22, 25, "وٱلباد", "sawa al-akifu fihi wal-badi", [430]),
  { surah: 17, kufanVerse: 97, stem: "ٱلمهتد", phrase: "fa-huwa al-muhtadi", poemLines: [430], bazzi: omitted, qunbul: omitted },
  { surah: 18, kufanVerse: 17, stem: "ٱلمهتد", phrase: "fa-huwa al-muhtadi", poemLines: [430], bazzi: omitted, qunbul: omitted },
  { surah: 3, kufanVerse: 20, stem: "ٱتبعن", phrase: "wa-man ittaba-ani", poemLines: [431], bazzi: omitted, qunbul: omitted },
  both(12, 66, "تؤتون", "hatta tutuni mawthiqan", [432]),
  { surah: 12, kufanVerse: 90, stem: "يتق", phrase: "innahu man yattaqi wa-yasbir", poemLines: [421, 434], bazzi: omitted, qunbul: retained },
  { surah: 12, kufanVerse: 12, stem: "يرتع", phrase: "nartai wa-nalab", poemLines: [441], bazzi: omitted, qunbul: omitted,
    note: "The poem reports alternatives for Qunbul; al-Wafi says retention is outside the route of the poem and its source and selects omission in both modes." },
  neither(7, 195, "كيدون", "thumma kiduni", 431),
  neither(11, 46, "تسءلن", "fala tasalni ma laysa", 432),
  neither(11, 78, "تخزون", "wa-la tukhzuni", 433),
  neither(14, 22, "أشركتمون", "ashraktumuni", 433),
  neither(6, 80, "هدىن", "wa-qad hadani", 433),
  neither(2, 197, "وٱتقون", "wattaquni ya uli", 433),
  neither(5, 44, "وٱخشون", "wakhshawni wa-la tashtaru", 433),
  neither(3, 175, "وخافون", "wakhafuni", 434),
  neither(2, 186, "ٱلداع", "dawata al-dai", 436),
  neither(2, 186, "دعان", "idha daani", 436),
  neither(67, 17, "نذير", "kayfa nadhiri", 437),
  neither(37, 56, "لتردين", "laturdini", 437),
  neither(44, 20, "ترجمون", "an tarjumuni", 437),
  neither(44, 21, "فٱعتزلون", "fa-itaziluni", 437),
  ...[16, 18, 21, 30, 37, 39].map(verse => neither(54, verse, "ونذر", `nudhuri (Kufan verse ${verse})`, 437)),
  neither(14, 14, "وعيد", "khafa waidi", 438),
  neither(50, 14, "وعيد", "fa-haqqa waidi", 438),
  neither(50, 45, "وعيد", "man yakhafu waidi", 438),
  neither(36, 23, "ينقذون", "wa-la yunqidhuni", 438),
  neither(28, 34, "يكذبون", "an yukadhdhibuni", 438),
  ...([[22,44], [34,45], [35,26], [67,18]] as const).map(([s,v]) => neither(s, v, "نكير", "nakiri", 438)),
  neither(39, 17, "عباد", "fabashshir ibadi", 439),
  neither(43, 61, "وٱتبعون", "wattabiuni hadha", 439),

] as const;

// Abu Shama on 440 explicitly excludes both written yas from the count.
export const KAHF_WRITTEN_YA = both(18, 70, "تسءلني", "fala tasalni an shay", [440]);
export const AGREED_YA = both(28, 22, "يهديني", "an yahdiyani sawa al-sabil", [441]);
