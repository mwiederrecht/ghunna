import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BASE_LETTERS } from "../src/chars.js";
import { greatIdgham } from "../src/riwayat/abu-amr/great-idgham.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json" };
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Letter = { base: string; marks: string };
type Word = { surah: number; ayah: number; index: number; letters: Letter[] };
type Junction = { first: [number, number, number]; second: [number, number, number]; firstHasVowel: boolean; secondHasShadda: boolean };
function letters(word: string): Letter[] {
  const out: Letter[] = [];
  for (const c of word) {
    if (BASE_LETTERS.has(c.codePointAt(0)!)) out.push({ base: c, marks: "" });
    else if (out.length) out[out.length - 1]!.marks += c;
  }
  return out;
}
function census(rows: Row[]): Junction[] {
  const all: Word[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    const words = row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length);
    words.forEach((word, index) => all.push({ surah, ayah: row.aya_no, index, letters: word }));
  }
  const result: Junction[] = [];
  for (let i = 0; i + 1 < all.length; i++) {
    const first = all[i]!, second = all[i + 1]!;
    if (first.surah !== second.surah) continue;
    const key = first.letters.map(letter => letter.base).join("");
    // Lexical spelling identifies the independent pronoun or the pronoun
    // with interrogative hamza. wa/fa/lam-prefixed forms have sakin ha and
    // are inventoried separately; no merger sign is used to select a site.
    if (!["هو", "أهو", "اهو", "ءهو"].includes(key) || second.letters[0]?.base !== "و") continue;
    const ha = first.letters.find(letter => letter.base === "ه")!;
    expect(ha.marks.includes("\u064f"), `moving ha at ${first.surah}:${first.ayah}:${first.index}`).toBe(true);
    const waw = first.letters.at(-1)!, next = second.letters[0]!;
    result.push({ first: [first.surah, first.ayah, first.index], second: [second.surah, second.ayah, second.index],
      firstHasVowel: /[\u064e\u064f\u0650]/u.test(waw.marks), secondHasShadda: next.marks.includes("\u0651") });
  }
  return result;
}
/** Discovery only: retain other written words with the same final letters
 * and the relevant Duri vowels for later lexical analysis. Such candidates
 * are not themselves asserted to be the pronoun or an idgham site. */
function otherMovingHaCandidates(rows: Row[]): [number, number, number][] {
  const all: Word[] = [];
  for (const row of rows) {
    const surah = row.sura_no ?? row.sora!;
    row.aya_text.split(/[\s\u00a0]+/u).map(letters).filter(word => word.length).forEach((word, index) =>
      all.push({ surah, ayah: row.aya_no, index, letters: word }));
  }
  const result: [number, number, number][] = [];
  for (let i = 0; i + 1 < all.length; i++) {
    const first = all[i]!, next = all[i + 1]!;
    const key = first.letters.map(letter => letter.base).join("");
    if (first.surah !== next.surah || next.letters[0]?.base !== "و" || !key.endsWith("هو") || ["هو", "أهو", "اهو", "ءهو"].includes(key)) continue;
    const ha = first.letters.at(-2)!, waw = first.letters.at(-1)!;
    if (ha.marks.includes("\u064f") && waw.marks.includes("\u064e")) result.push([first.surah, first.ayah, first.index]);
  }
  return result;
}

describe("moving-ha huwa before waw", () => {
  it("gives Susi the merger on the Shatibiyyah route", () => {
    expect(greatIdgham({ transmitter: "susi", boundary: "between-words", connected: true, first: "و", second: "و", firstVowel: "a", secondVowel: "a", before: "moving", firstHasTanwin: false, firstHasShaddah: false, firstIsPersonalTa: false, lexicalCase: "ordinary" })).toMatchObject({ kind: "reading", readings: ["idgham"] });
  });
  it.skipIf(Object.values(paths).some(path => !existsSync(path)))("enumerates the lexical family across verse boundaries and compares Susi printing", () => {
    const rows = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<keyof typeof paths, Row[]>;
    const found = { duri: census(rows.duri), susi: census(rows.susi) };
    const additionalCandidates = otherMovingHaCandidates(rows.duri);
    expect(found.duri.length).toBeGreaterThan(0);
    expect(found.susi).toHaveLength(found.duri.length);
    expect(found.susi.map(site => site.first.slice(0, 2))).toEqual(found.duri.map(site => site.first.slice(0, 2)));
    expect(found.duri.every(site => site.firstHasVowel && !site.secondHasShadda)).toBe(true);
    expect(found.susi.every(site => !site.firstHasVowel && site.secondHasShadda)).toBe(true);
    if (process.env.ABU_AMR_WRITE_HUWA_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/huwa-moving-print-audit.json", JSON.stringify({
      status: "Moving-ha lexical family only; Susi printed merger is external evidence, not a rule input.",
      source: "al-Shatibiyyah 129–130 with al-Wafi", countsByFirstLetter: { "و": found.duri.length }, additionalCandidates, editions: found,
    }) + "\n");
  });
});
