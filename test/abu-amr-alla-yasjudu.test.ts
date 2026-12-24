import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { scriptStop } from "../src/riwayat/abu-amr/script-stop.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("locates the joined alla and yasjudu stopping positions", () => {
  expect(scriptStop({ case: "alla-yasjudu-naml", atStop: true })).toMatchObject({ readings: ["alla", "yasjudu"], lines: [934, 935, 936] });
  const observations: { edition: Edition; alla: readonly number[]; yasjudu: readonly number[] }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const found: { ayah: number; index: number }[] = [];
    for (const row of rows) {
      if ((row.sura_no ?? row.sora) !== 27) continue;
      const words = row.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
      for (let index = 0; index + 1 < words.length; index++)
        if (key(words[index]!) === "الا" && key(words[index + 1]!) === "يسجدوا") found.push({ ayah: row.aya_no, index });
    }
    expect(found, edition).toHaveLength(1);
    observations.push({ edition, alla: [27, found[0]!.ayah, found[0]!.index], yasjudu: [27, found[0]!.ayah, found[0]!.index + 1] });
  }
  if (process.env.ABU_AMR_WRITE_ALLA_YASJUDU_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/alla-yasjudu-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 934–936 with al-Wafi", status: "The word positions are source-selected; no print sign chooses a stop.", observations,
  }) + "\n");
});
