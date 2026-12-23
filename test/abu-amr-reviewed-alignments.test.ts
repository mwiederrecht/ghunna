import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REVIEWED_ALIGNMENTS } from "../src/riwayat/abu-amr/reviewed-alignments.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/\u06e5/gu, "");

describe.skipIf(paths.some(path => !existsSync(path)))("reviewed source-backed alignment pairs", () => {
  it("anchors each source-named variant to its words and neighbors in all three editions", () => {
    const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
    const words = (edition: number, [surah, ayah]: readonly [number, number, number]) => {
      const row = editions[edition]!.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
      expect(row).toBeDefined();
      return row!.aya_text.trim().split(/\s+/u).filter(w => /[\u0621-\u064a]/u.test(w)).map(key);
    };
    expect(REVIEWED_ALIGNMENTS).toHaveLength(17);
    for (const site of REVIEWED_ALIGNMENTS) {
      expect(SELECTED_FARSH.find(entry => entry.id === site.farshId)?.lines).toContain(site.lines[0]);
      const d = words(0, site.duri), s = words(1, site.susi), h = words(2, site.hafs);
      const di = site.duri[2], si = site.susi[2], hi = site.hafs[2];
      expect(d[di]).toBe(s[si]);
      expect(d[di - (site.beforeOffset ?? 1)]).toBe(h[hi - (site.beforeOffset ?? 1)]);
      expect(d[di + (site.afterOffset ?? 1)]).toBe(h[hi + (site.afterOffset ?? 1)]);
      if (site.analysis === "interrogative-encoding") {
        expect(h[hi]).toBe(d[di]![0] + "ء" + d[di]!.slice(1));
      } else if (site.analysis === "yaqdi-vs-yaquss") {
        expect(d[di]).toBe("يقضي");
        expect(h[hi]).toBe("يقص");
      } else if (site.analysis === "anjaytana-vs-anjana") {
        expect(d[di]).toBe("انجيتنا");
        expect(h[hi]).toBe("انجينا");
      } else if (site.analysis === "feminine-vs-pronoun") {
        expect(d[di]!.slice(0, -1)).toBe(h[hi]!.slice(0, -1));
        expect(d[di]!.endsWith("ة")).toBe(true);
        expect(h[hi]!.endsWith("ه")).toBe(true);
      } else {
        const prefix = /^[فو]/u.test(d[di]!) ? 1 : 0;
        expect(d[di]![prefix]).toBe(site.analysis === "nun-vs-ya" ? "ن" : site.analysis === "ya-vs-ta" ? "ي" : "ت");
        expect(h[hi]![prefix]).toBe(site.analysis === "ya-vs-ta" ? "ت" : "ي");
        expect(d[di]!.slice(0, prefix)).toBe(h[hi]!.slice(0, prefix));
        expect(d[di]!.slice(prefix + 1)).toBe(h[hi]!.slice(prefix + 1));
      }
      const qaratis: Record<string, readonly [string, string]> = {
        "yajalunahu-qaratis": ["يجعلونه", "تجعلونه"],
        "yubdunaha-qaratis": ["يبدونها", "تبدونها"],
        "wa-yukhfuna-kathiran": ["ويخفون", "وتخفون"],
      };
      if (qaratis[site.farshId]) {
        expect(d[di]).toBe(qaratis[site.farshId]![0]);
        expect(h[hi]).toBe(qaratis[site.farshId]![1]);
      }
    }
  });

  it("accounts for seventeen pairs in the provisional unmatched ledger", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as {
      unresolved: { duriHafs: { duriOnly: Ref[]; hafsOnly: Ref[]; weak: unknown[] } };
    };
    const { duriOnly, hafsOnly, weak } = ledger.unresolved.duriHafs;
    const contains = (list: Ref[], [surah, ayah, index]: readonly [number, number, number]) => list.some(r => r.surah === surah && r.ayah === ayah && r.index === index);
    for (const site of REVIEWED_ALIGNMENTS) {
      expect(contains(duriOnly, site.duri)).toBe(true);
      expect(contains(hafsOnly, site.hafs)).toBe(true);
    }
    expect(duriOnly.filter(ref => !REVIEWED_ALIGNMENTS.some(site => contains([ref], site.duri)))).toHaveLength(166);
    expect(hafsOnly.filter(ref => !REVIEWED_ALIGNMENTS.some(site => contains([ref], site.hafs)))).toHaveLength(170);
    expect(duriOnly.filter(ref => ref.surah === 17).every(ref => REVIEWED_ALIGNMENTS.some(site => contains([ref], site.duri)))).toBe(true);
    expect(hafsOnly.filter(ref => ref.surah === 17).every(ref => REVIEWED_ALIGNMENTS.some(site => contains([ref], site.hafs)))).toBe(true);
    expect(weak).toHaveLength(118);
  });
});
