import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/[\u06e5\u06e6]/gu, "");

it.skipIf(paths.some(path => !existsSync(path)))("distinguishes the two adjacent source cases of amma yamalun", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  const last = (edition: number, ayah: number) => {
    const row = editions[edition]!.find(item => (item.sura_no ?? item.sora) === 2 && item.aya_no === ayah);
    expect(row).toBeDefined();
    return row!.aya_text.trim().split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word)).map(key).at(-1);
  };
  expect(SELECTED_FARSH.find(entry => entry.id === "amma-yamaluna-qibla")?.lines).toEqual([488]);
  expect([last(0, 143), last(1, 143), last(2, 144)]).toEqual(["يعملون", "يعملون", "يعملون"]);
  expect(SELECTED_FARSH.find(entry => entry.id === "amma-yamaluna-baqara")?.lines).toEqual([489]);
  expect([last(0, 148), last(1, 148), last(2, 149)]).toEqual(["يعملون", "يعملون", "تعملون"]);
});
