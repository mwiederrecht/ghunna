import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { ALLAI_FOUR_OCCURRENCES, allaiReading } from "../src/riwayat/abu-amr/allai.js";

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
const key = (word: Letter[]) => word.map(letter => letter.base).join("").replace(/ٱ/gu, "ا");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks all four al-lai occurrence anchors and the Susi print", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<Edition, Row[]>;
  const expectedFollowing = [/ظهرون/u, /^ولدنهم/u, /^ييسن/u, /^لم$/u];
  const observations: { phrase: string; edition: Edition; reference: readonly number[]; printedForm: string; yaisnaJunction?: string }[] = [];
  ALLAI_FOUR_OCCURRENCES.forEach((site, siteIndex) => {
    const reading = allaiReading({ connected: true, followedByYaisna: site.phrase === "allai-yaisna" });
    expect(reading.options.slice(0, 2).map(option => option.precedingLength)).toEqual([4, 2]);
    expect(reading.options.some(option => option.hamza === "sakin-ya" && option.precedingLength === 6)).toBe(true);
    for (const edition of Object.keys(paths) as Edition[]) {
      const [surah, ayah, index] = site.reference[edition];
      const row = editions[edition].find(value => (value.sura_no ?? value.sora) === surah && value.aya_no === ayah);
      expect(row).toBeDefined();
      const raw = row!.aya_text.split(/[\s\u00a0]+/u).filter(word => letters(word).length);
      const word = letters(raw[index]!), next = letters(raw[index + 1]!);
      expect(key(word)).toMatch(/الي$/u);
      expect(key(next)).toMatch(expectedFollowing[siteIndex]!);
      const hamzaPrinted = /[ء\u0654\u0655]/u.test(raw[index]!.normalize("NFD"));
      const finalYa = word.at(-1)!;
      const printedForm = hamzaPrinted ? "hamza-with-ya" : finalYa.base === "ي" && /[\u0652\u06e1]/u.test(finalYa.marks) ? "sakin-ya" : "unresolved";
      expect(printedForm, `${site.phrase}/${edition}`).toBe(edition === "hafs" ? "hamza-with-ya" : "sakin-ya");
      const yaisnaJunction = site.phrase === "allai-yaisna" ? (next[0]!.marks.includes("\u0651") ? "printed-merge" : "printed-distinct") : undefined;
      observations.push({ phrase: site.phrase, edition, reference: site.reference[edition], printedForm, ...(yaisnaJunction ? { yaisnaJunction } : {}) });
    }
  });
  if (process.env.ABU_AMR_WRITE_ALLAI_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/allai-print-audit.json", JSON.stringify({
    status: "Source-selected readings with printed-form observations; the printed variant does not eliminate other transmitted options.",
    source: "al-Shatibiyyah 131 and 965–966 with al-Wafi", observations,
  }) + "\n");
});
