import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks both source-named descendants forms in al-Tur", () => {
  const observations: { edition: Edition; occurrence: number; reference: readonly number[]; printedVowel: string; printedLongAlif: boolean }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const ayah = edition === "hafs" ? 21 : 19;
    const row = rows.find(item => (item.sura_no ?? item.sora) === 52 && item.aya_no === ayah);
    expect(row, edition).toBeDefined();
    const words = row!.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
    const sites = words.map((word, index) => ({ word, index })).filter(site => /^ذري(?:ا)?تهم$/u.test(key(site.word)));
    expect(sites, edition).toHaveLength(2);
    sites.forEach((site, index) => {
      const ta = /ت([\p{M}]*)/u.exec(site.word.normalize("NFD"));
      expect(ta, `${edition}/${index}`).toBeTruthy();
      const vowel = ta![1]!.includes("\u0650") ? "kasra" : ta![1]!.includes("\u064f") ? "damma" : ta![1]!.includes("\u064e") ? "fatha" : "not-printed";
      const printedLongAlif = site.word.includes("\u0670") || key(site.word).includes("ات");
      expect(vowel, `${edition}/${index}`).toBe(edition === "hafs" ? (index === 0 ? "damma" : "fatha") : "kasra");
      expect(printedLongAlif, `${edition}/${index}`).toBe(edition !== "hafs");
      observations.push({ edition, occurrence: index + 1, reference: [52, ayah, site.index], printedVowel: vowel, printedLongAlif });
    });
  }
  if (process.env.ABU_AMR_WRITE_TUR_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/tur-dhurriyya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 706–707 and 1047 with al-Wafi", observations,
  }) + "\n");
});
