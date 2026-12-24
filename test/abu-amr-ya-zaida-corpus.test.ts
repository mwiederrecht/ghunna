import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { SELECTED_YA_ZAIDA } from "../src/riwayat/abu-amr/selected-ya-zaida.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Word = { letters: Letter[]; ref: readonly [number, number, number] };
const specs = [
  { id: "idha-yasri", surah: 89, prefix: "يسر", previous: "اذا" },
  { id: "ila-al-dai", surah: 54, prefix: "الداع", previous: "الي" },
  { id: "wa-min-ayatihi-al-jawari", surah: 42, prefix: "الجوار", next: "في" },
  { id: "al-munadi-min-makan", surah: 50, prefix: "المناد", next: "من" },
  { id: "asa-an-yahdiyani", surah: 18, prefix: "يهدين", previous: "ان", next: "ربي" },
  { id: "asa-rabbi-an-yutiyani", surah: 18, prefix: "يوتين", previous: "ان", next: "خيرا" },
  { id: "ala-an-tuallimani", surah: 18, prefix: "تعلمن", previous: "ان", next: "مما" },
  { id: "lain-akhkhartani", surah: 17, prefix: "اخرتن", previous: "لين", next: "الي" },
  { id: "alla-tattabiani", surah: 20, prefix: "تتبعن", next: "افعصيت" },
  { id: "dhalika-kunna-nabghi", surah: 18, prefix: "نبغ", previous: "كنا" },
  { id: "yawma-yati-la-takallamu", surah: 11, prefix: "يات", previous: "يوم", next: "لا" },
  { id: "rabbana-wa-taqabbal-duai", surah: 14, prefix: "دعا", previous: "وتقبل" },
  { id: "ittabiuni-ahdikum", surah: 40, prefix: "اتبعون", next: "اهدكم" },
  { id: "in-tarani-ana", surah: 18, prefix: "ترن", previous: "ان", next: "انا" },
  { id: "atumiddunani-bi-mal", surah: 27, prefix: "اتمدون", next: "بمال" },
  { id: "yawma-yadu-al-dai", surah: 54, prefix: "الداع", previous: "يدع", next: "الي" },
  { id: "rabbi-akramani", surah: 89, prefix: "اكرمن", previous: "ربي" },
  { id: "rabbi-ahanani", surah: 89, prefix: "اهنن", previous: "ربي" },
  { id: "fa-ma-ataniya-allah", surah: 27, prefix: "ءات", next: "الله" },
  { id: "jifanin-kal-jawabi", surah: 34, prefix: "كالجواب", next: "وقدور" },
  { id: "al-akifu-fihi-wal-badi", surah: 22, prefix: "والباد", previous: "فيه" },
  { id: "fahuwa-al-muhtadi-isra", surah: 17, prefix: "المهتد", previous: "فهو" },
  { id: "fahuwa-al-muhtadi-kahf", surah: 18, prefix: "المهتد", previous: "فهو" },
  { id: "wa-man-ittabaani", surah: 3, prefix: "اتبعن", previous: "ومن" },
  { id: "thumma-kiduni", surah: 7, prefix: "كيدون", previous: "ثم", next: "فلا" },
  { id: "hatta-tutuni-mawthiqan", surah: 12, prefix: "توتون", previous: "حتي", next: "موثقا" },
  { id: "fa-la-tasalni", surah: 11, prefix: "تس", previous: "فلا" },
  { id: "wa-la-tukhzuni", surah: 11, prefix: "تخزون", previous: "ولا", next: "في" },
  { id: "bima-ashraktumuni", surah: 14, prefix: "اشركتمون", previous: "بما", next: "من" },
  { id: "wa-qad-hadani", surah: 6, prefix: "هد", previous: "وقد", next: "ولا" },
  { id: "wattaquni-ya-uli", surah: 2, prefix: "واتقون", next: "ياولي" },
  { id: "wakhshawni-wa-la-tashtaru", surah: 5, prefix: "واخشون", next: "ولا" },
  { id: "wa-khafuni-in-kuntum", surah: 3, prefix: "وخافون", next: "ان" },
  { id: "dawata-al-dai", surah: 2, prefix: "الداع", previous: "دعوة", next: "اذا" },
  { id: "idha-daani", surah: 2, prefix: "دعان", previous: "اذا" },
  { id: "wattabiuni-hadha-siratun", surah: 43, prefix: "واتبعون", next: "هذا" },
] as const;
function letters(word: string): Letter[] {
  const result: Letter[] = [];
  for (const char of word.normalize("NFD")) {
    if (BASE_LETTERS.has(char.codePointAt(0)!)) result.push({ base: char, marks: "" });
    else if (result.length) result[result.length - 1]!.marks += char;
  }
  return result;
}
const key = (word: Word) => word.letters.map(letter => letter.base).join("").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates each source-named added-ya phrase in all three editions", () => {
  expect(specs).toHaveLength(SELECTED_YA_ZAIDA.length);
  const observations: { id: string; edition: Edition; reference: readonly number[]; printedYa: boolean; sourceLine: number }[] = [];
  const errors: string[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    for (const spec of specs) {
      const source = SELECTED_YA_ZAIDA.find(item => item.id === spec.id && item.surah === spec.surah);
      expect(source, spec.id).toBeDefined();
      const words: Word[] = rows.filter(row => (row.sura_no ?? row.sora) === spec.surah).flatMap(row => row.aya_text.split(/\s+/u).map(letters).filter(word => word.length).map((word, index) => ({ letters: word, ref: [spec.surah, row.aya_no, index] as const })));
      const matches = words.flatMap((word, index) => key(word).startsWith(spec.prefix) && (!("previous" in spec) || (index > 0 && key(words[index - 1]!) === spec.previous)) && (!("next" in spec) || (words[index + 1] && key(words[index + 1]!) === spec.next)) ? [{ word, index }] : []);
      if (matches.length !== 1) {
        const nearby = words.flatMap((word, index) => key(word).startsWith(spec.prefix) ? [`${index > 0 ? key(words[index - 1]!) : "-"}>${key(word)}>${words[index + 1] ? key(words[index + 1]!) : "-"}`] : []).slice(0, 8);
        errors.push(`${spec.id}/${edition}: ${matches.length} matches; ${nearby.join(",")}`);
        continue;
      }
      const { word } = matches[0]!;
      const printedYa = word.letters.at(-1)!.base === "ي" || word.letters.some(letter => letter.marks.includes("\u06e6"));
      observations.push({ id: spec.id, edition, reference: word.ref, printedYa, sourceLine: source!.line });
    }
  }
  expect(errors).toEqual([]);
  for (const source of SELECTED_YA_ZAIDA) {
    const table = SELECTED_FARSH.find(entry => entry.id === `zaida-${source.id}`);
    expect(table, source.id).toBeDefined();
    expect(table!.lines).toContain(source.line);
    const expected = [...source.continuation.map(value => `continuation-${value}`), ...source.stop.map(value => value === "retain" ? "stop-retain-sakin" : "stop-omit")];
    expect(table!.reading.duri).toEqual(expected);
    expect(table!.reading.susi).toEqual(expected);
    for (const edition of ["duri", "susi", "hafs"] as const) {
      const observation = observations.find(item => item.id === source.id && item.edition === edition);
      expect(observation, `${source.id}/${edition}`).toBeDefined();
      expect(table!.reference[edition]).toEqual(observation!.reference.slice(0, 2));
    }
  }
  if (process.env.ABU_AMR_WRITE_YA_ZAIDA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/ya-zaida-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 421–439 with al-Wafi", status: "Source-selected locations and printed-ya observations. A printed form alone does not select among source alternatives or decide the stopping reading.", observations,
  }) + "\n");
});
