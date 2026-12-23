import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { tanzilReading, type TanzilForm } from "../src/riwayat/abu-amr/tanzil.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number; zayShadda: boolean };
const examples: readonly { id: string; surah: number; next: string; form: TanzilForm; exception?: boolean }[] = [
  { id: "hijr-malaika", surah: 15, next: "المل", form: "damma-initial-imperfect" },
  { id: "hijr-illa", surah: 15, next: "الا", form: "damma-initial-imperfect" },
  { id: "isra-min", surah: 17, next: "من", form: "damma-initial-imperfect" },
  { id: "isra-alayna", surah: 17, next: "علينا", form: "damma-initial-imperfect" },
  { id: "anam-aya", surah: 6, next: "اية", form: "damma-initial-imperfect", exception: true },
  { id: "maida-munazziluha", surah: 5, next: "عليكم", form: "munazziluha-maida" },
  { id: "luqman-ghayth", surah: 31, next: "الغيث", form: "yunazzilu-al-ghayth-shura-or-luqman" },
  { id: "shura-ghayth", surah: 42, next: "الغيث", form: "yunazzilu-al-ghayth-shura-or-luqman" },
];
function letters(word: string): { base: string; marks: string }[] {
  const out: { base: string; marks: string }[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function occurrences(rows: Row[], surah: number, next: string): Ref[] {
  const out: Ref[] = [];
  for (const row of rows) {
    if ((row.sura_no ?? row.sora) !== surah) continue;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    const key = (i: number) => words[i]?.map(letter => letter.base).join("").replace(/ٱ/gu, "ا") ?? "";
    for (let i = 0; i + 1 < words.length; i++) {
      if (!key(i).includes("نزل") || !key(i + 1).replace(/^ء/u, "").startsWith(next)) continue;
      const zay = words[i]!.find(letter => letter.base === "ز")!;
      out.push({ surah, ayah: row.aya_no, index: i, zayShadda: zay.marks.includes("\u0651") });
    }
  }
  return out;
}

describe("source-named n-z-l exceptions and examples", () => {
  it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates all eight examples and checks the external printed zay", () => {
    const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
    const result = examples.map(example => {
      const reading = tanzilReading({ form: example.form, surah: example.surah, anamAlaAnYunazzilaAya: !!example.exception });
      expect(reading.kind).toBe("reading");
      if (reading.kind !== "reading") throw new Error("source-named form absent");
      const refs = Object.fromEntries((Object.keys(paths) as (keyof typeof paths)[]).map(edition => {
        const found = occurrences(editions[edition], example.surah, example.next);
        expect(found, `${example.id}/${edition}`).toHaveLength(1);
        expect(found[0]!.zayShadda, `${example.id}/${edition}`).toBe(reading[edition][0] === "nun-fatha-zay-shaddah");
        return [edition, found[0]];
      }));
      return { id: example.id, refs };
    });
    if (process.env.ABU_AMR_WRITE_TANZIL_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/tanzil-print-audit.json", JSON.stringify({
      status: "Source-named forms with printed comparison evidence; not a census of the general rule.", source: "al-Shatibiyyah 468–470 with al-Wafi", examples: result,
    }) + "\n");
  });
});
