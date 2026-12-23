import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي");

it.skipIf(Object.values(paths).some(path => !existsSync(path)))("compares the poem's qawmi Nuh group with all three prints", () => {
  const observations: { edition: Edition; reference: readonly number[]; printedVowel: string }[] = [];
  for (const [edition, path] of Object.entries(paths) as [Edition, string][]) {
    const rows = JSON.parse(readFileSync(path, "utf8")) as Row[];
    const found: { ayah: number; index: number; word: string }[] = [];
    for (const row of rows) {
      if ((row.sura_no ?? row.sora) !== 51) continue;
      const words = row.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
      for (let index = 0; index + 1 < words.length; index++)
        if (key(words[index]!) === "وقوم" && key(words[index + 1]!) === "نوح") found.push({ ayah: row.aya_no, index, word: words[index]! });
    }
    expect(found, edition).toHaveLength(1);
    const match = /م([\p{M}]*)/u.exec(found[0]!.word.normalize("NFD"));
    expect(match, edition).toBeTruthy();
    const marks = match![1]!;
    const printedVowel = marks.includes("\u0650") ? "kasra" : marks.includes("\u064e") ? "fatha" : "not-printed";
    expect(printedVowel, edition).toBe(edition === "hafs" ? "fatha" : "kasra");
    observations.push({ edition, reference: [51, found[0]!.ayah, found[0]!.index], printedVowel });
  }
  if (process.env.ABU_AMR_WRITE_QAWMI_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/qawmi-nuh-audit.json", JSON.stringify({
    source: "al-Shatibiyyah 1046; al-Taysir on al-Dhariyat; Ghayth al-Nafl vol. 1 p. 556",
    issue: "The available al-Wafi transcription names only Hamza and al-Kisai for the genitive, omitting Abu Amr.", observations,
  }) + "\n");
});
