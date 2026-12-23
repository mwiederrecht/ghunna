import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("checks the nominative thalathu awrat in the supplied editions", () => {
  const observations: { edition: Edition; reference: readonly number[]; printedVowel: string }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const found: { ayah: number; index: number; word: string }[] = [];
    for (const row of rows) {
      if ((row.sura_no ?? row.sora) !== 24) continue;
      const words = row.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
      for (let index = 0; index + 1 < words.length; index++)
        if (key(words[index]!) === "ثلث" && key(words[index + 1]!) === "عورت") found.push({ ayah: row.aya_no, index, word: words[index]! });
    }
    expect(found, edition).toHaveLength(1);
    const lastTha = [...found[0]!.word.normalize("NFD").matchAll(/ث([\p{M}]*)/gu)].at(-1);
    expect(lastTha, edition).toBeDefined();
    expect(lastTha![1]).toContain("\u064f");
    observations.push({ edition, reference: [24, found[0]!.ayah, found[0]!.index], printedVowel: "damma" });
  }
  if (process.env.ABU_AMR_WRITE_AWRAT_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/thalathu-awrat-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 919; al-Budur on al-Nur; Ghayth al-Nafl on al-Nur",
    issue: "The available al-Wafi transcription repeats accusative for both reader groups; the poem and its subsequent explanation say nominative for Abu Amr and Hafs.", observations,
  }) + "\n");
});
