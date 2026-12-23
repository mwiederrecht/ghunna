import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { hashaLillah, laTamanna, yaBushraya } from "../src/riwayat/abu-amr/yusuf-farsh.js";

const paths = { duri: "vendor/riwayat/kfgqpc/doori/DooriData_v09.json", susi: "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", hafs: "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json" };
type Edition = keyof typeof paths;
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const key = (word: string) => word.normalize("NFD").replace(/ۧ(?=[\u064e\u064f\u0650\u0651])/gu, "ي")
  .replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/ۥ/gu, "و").replace(/ۦ/gu, "ي");
it.skipIf(Object.values(paths).some(path => !existsSync(path)))("anchors the source-named Yusuf readings in all three editions", () => {
  const editions = Object.fromEntries(Object.entries(paths).map(([id, path]) => [id, JSON.parse(readFileSync(path, "utf8")) as Row[]])) as Record<Edition, Row[]>;
  const find = (edition: Edition, ayah: number, predicate: (word: string, index: number, words: string[]) => boolean): { ref: Ref; spelling: string } => {
    const row = editions[edition].find(item => (item.sura_no ?? item.sora) === 12 && item.aya_no === ayah);
    expect(row).toBeDefined();
    const words = row!.aya_text.split(/\s+/u).filter(word => /[\u0621-\u064a]/u.test(word));
    const found = words.map((spelling, index) => ({ spelling, index })).filter(item => predicate(item.spelling, item.index, words));
    expect(found, `${edition}/12:${ayah}`).toHaveLength(1);
    return { ref: { surah: 12, ayah, index: found[0]!.index }, spelling: found[0]!.spelling };
  };
  const result: Record<string, Record<Edition, Ref>> = {};
  for (const edition of Object.keys(paths) as Edition[]) {
    const tamanna = find(edition, 11, (word, index, words) => key(word).includes("تامنا") && key(words[index - 1] ?? "") === "لا");
    const bushra = find(edition, 19, word => key(word).includes("بشر"));
    const nartaa = find(edition, 12, (word, index, words) => ["نرتع", "يرتع"].includes(key(word)) && ["ونلعب", "ويلعب"].includes(key(words[index + 1] ?? "")));
    const hashaFirst = find(edition, 31, word => key(word).startsWith("حش"));
    const hashaSecond = find(edition, 51, word => key(word).startsWith("حش"));
    if (edition === "susi") {
      expect(/[ء\u0654]/u.test(tamanna.spelling.normalize("NFD"))).toBe(false);
      expect(laTamanna("susi").hamza).toBe("replace-with-alif");
    } else expect(/[ء\u0654]/u.test(tamanna.spelling.normalize("NFD"))).toBe(true);
    expect(key(nartaa.spelling)).toBe(edition === "hafs" ? "يرتع" : "نرتع");
    expect(bushra.spelling, `${edition}: bushra ending`).toMatch(edition === "hafs" ? /ى\p{M}*$/u : /ي\p{M}*$/u);
    expect(yaBushraya(true).finalYa).toBe("fatha");
    expect(hashaLillah(true).duri).toBe("final-alif");
    expect(hashaLillah(false).susi).toBe("no-final-alif");
    (result.tamanna ??= {} as Record<Edition, Ref>)[edition] = tamanna.ref;
    (result.bushraya ??= {} as Record<Edition, Ref>)[edition] = bushra.ref;
    (result.nartaa ??= {} as Record<Edition, Ref>)[edition] = nartaa.ref;
    (result.hashaFirst ??= {} as Record<Edition, Ref>)[edition] = hashaFirst.ref;
    (result.hashaSecond ??= {} as Record<Edition, Ref>)[edition] = hashaSecond.ref;
  }
  if (process.env.ABU_AMR_WRITE_YUSUF_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/yusuf-farsh-audit.json", JSON.stringify({
    status: "Source-named Yusuf readings with edition references; printed marks are comparison evidence only.",
    source: "al-Shatibiyyah 216–217 and 773–779 with al-Wafi", readings: result,
  }) + "\n");
});
