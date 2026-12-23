import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { YA_IDAFA_BEFORE_OTHER_SOUND, yaIdafaReading } from "../src/riwayat/abu-amr/selected-ya-idafa.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("identifies the possessive ya in warai, not the preceding mawali", () => {
  const rule = YA_IDAFA_BEFORE_OTHER_SOUND.find(entry => entry.id === "min-warai-wa-kanat");
  expect(rule).toBeDefined();
  expect(yaIdafaReading({ kind: "named", entry: rule!, connected: true }).reading).toBe("sakin");
  expect(yaIdafaReading({ kind: "named", entry: rule!, connected: false }).reading).toBe("retained-sakin");
  const observations: { edition: Edition; reference: readonly number[]; priorWord: readonly number[]; printedFathaOnFinalYa: boolean }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const candidates: { ayah: number; index: number; word: string; words: string[] }[] = [];
    for (const row of rows) {
      if ((row.sura_no ?? row.sora) !== 19) continue;
      const words = row.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
      for (let index = 1; index + 1 < words.length; index++) {
        if (key(words[index - 1]!) === "من" && key(words[index + 1]!) === "وكانت" && /^ورا/u.test(key(words[index]!)))
          candidates.push({ ayah: row.aya_no, index, word: words[index]!, words });
      }
    }
    expect(candidates, edition).toHaveLength(1);
    const site = candidates[0]!;
    expect(key(site.words[site.index - 2]!)).toBe("المولي");
    const lastYa = [...site.word.normalize("NFD").matchAll(/[يى]([\p{M}]*)/gu)].at(-1);
    expect(lastYa, edition).toBeDefined();
    const printedFathaOnFinalYa = !!lastYa?.[1]?.includes("\u064e");
    expect(printedFathaOnFinalYa, edition).toBe(false);
    observations.push({ edition, reference: [19, site.ayah, site.index], priorWord: [19, site.ayah, site.index - 2], printedFathaOnFinalYa });
  }
  if (process.env.ABU_AMR_WRITE_WARAI_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/warai-ya-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 415 and 870 with al-Wafi", issue: "The possessive ya belongs to warai, not the neighboring al-mawali.", observations,
  }) + "\n");
});
