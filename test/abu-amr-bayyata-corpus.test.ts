import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { BAYYATA_TAIFATUN } from "../src/riwayat/abu-amr/great-idgham-sites.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word.normalize("NFD")) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the bayyata taifatun exception for both transmitters", () => {
  const observations: { edition: Edition; first: { surah: number; ayah: number; index: number }; second: { surah: number; ayah: number; index: number }; print: string }[] = [];
  for (const edition of Object.keys(paths) as Edition[]) {
    const [surah, ayah] = BAYYATA_TAIFATUN.reference[edition];
    const rows = JSON.parse(readFileSync(paths[edition], "utf8")) as Row[];
    const row = rows.find(item => (item.sura_no ?? item.sora) === surah && item.aya_no === ayah);
    expect(row).toBeDefined();
    const words = row!.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا");
    const positions = words.map((word, index) => ({ word, index })).filter(({ word }) => /بيت$/u.test(key(word)));
    expect(positions).toHaveLength(1);
    const { word, index } = positions[0]!, next = words[index + 1]!;
    expect(key(next)).toMatch(/^طايفة/u);
    const first = word.at(-1)!, second = next[0]!;
    const print = !/[\u064e\u064f\u0650]/u.test(first.marks) && second.marks.includes("\u0651") ? "printed-merge" : /[\u064e\u064f\u0650]/u.test(first.marks) && !second.marks.includes("\u0651") ? "printed-distinct" : "ambiguous";
    observations.push({ edition, first: { surah, ayah, index }, second: { surah, ayah, index: index + 1 }, print });
  }
  if (process.env.ABU_AMR_WRITE_BAYYATA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/bayyata-print-audit.json", JSON.stringify({
    status: "The source determines the reading; the printed merger is a separate observation.", source: "al-Shatibiyyah 602 with al-Wafi", observations,
  }) + "\n");
});
