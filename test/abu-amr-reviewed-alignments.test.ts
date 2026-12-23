import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REVIEWED_ALIGNMENTS, REVIEWED_WEAK_ALIGNMENTS } from "../src/riwayat/abu-amr/reviewed-alignments.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { interrogativeBeforeArticleWasl, twoHamzasBetweenWords, twoHamzasInWord } from "../src/riwayat/abu-amr/two-hamzas.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
type Ref = { surah: number; ayah: number; index: number };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/[\u06e5\u06e6]/gu, "");

describe.skipIf(paths.some(path => !existsSync(path)))("reviewed source-backed alignment pairs", () => {
  it("anchors each source-named variant to its words and neighbors in all three editions", () => {
    const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
    const words = (edition: number, [surah, ayah]: readonly [number, number, number]) => {
      const row = editions[edition]!.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
      expect(row).toBeDefined();
      return row!.aya_text.trim().split(/\s+/u).filter(w => /[\u0621-\u064a]/u.test(w)).map(key);
    };
    expect(REVIEWED_ALIGNMENTS).toHaveLength(36);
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
        expect(d[di]).toBe("يقض");
        expect(h[hi]).toBe("يقص");
      } else if (site.analysis === "two-hamzas-omission") {
        expect(d[di]).toBe("جا");
        expect(h[hi]).toBe("جاء");
      } else if (site.analysis === "nunshir-vs-nunshiz") {
        expect(d[di]).toBe("ننشرها");
        expect(h[hi]).toBe("ننشزها");
      } else if (site.analysis === "anjaytana-vs-anjana") {
        expect(d[di]).toBe("انجيتنا");
        expect(h[hi]).toBe("انجينا");
      } else if (site.analysis === "feminine-vs-pronoun") {
        expect(d[di]!.slice(0, -1)).toBe(h[hi]!.slice(0, -1));
        expect(d[di]!.endsWith("ة")).toBe(true);
        expect(h[hi]!.endsWith("ه")).toBe(true);
      } else {
        const prefix = /^[فول]/u.test(d[di]!) ? 1 : 0;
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

  it("accounts for thirty-six pairs in the provisional unmatched ledger", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as {
      unresolved: { duriHafs: { duriOnly: Ref[]; hafsOnly: Ref[]; weak: unknown[] } };
    };
    const { duriOnly, hafsOnly, weak } = ledger.unresolved.duriHafs;
    const contains = (list: Ref[], [surah, ayah, index]: readonly [number, number, number]) => list.some(r => r.surah === surah && r.ayah === ayah && r.index === index);
    for (const site of REVIEWED_ALIGNMENTS) {
      expect(contains(duriOnly, site.duri)).toBe(true);
      expect(contains(hafsOnly, site.hafs)).toBe(true);
    }
    expect(duriOnly.filter(ref => !REVIEWED_ALIGNMENTS.some(site => contains([ref], site.duri)))).toHaveLength(147);
    expect(hafsOnly.filter(ref => !REVIEWED_ALIGNMENTS.some(site => contains([ref], site.hafs)))).toHaveLength(151);
    for (const surah of [2, 3, 6, 17]) {
      expect(duriOnly.filter(ref => ref.surah === surah).every(ref => REVIEWED_ALIGNMENTS.some(site => contains([ref], site.duri)))).toBe(true);
      expect(hafsOnly.filter(ref => ref.surah === surah).every(ref => REVIEWED_ALIGNMENTS.some(site => contains([ref], site.hafs)))).toBe(true);
    }
    expect(weak).toHaveLength(118);
  });
  it("checks six weak pairs against the source readings and corpus anchors", () => {
    const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
    const words = (edition: number, [surah, ayah]: readonly [number, number, number]) => {
      const row = editions[edition]!.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
      expect(row).toBeDefined();
      return row!.aya_text.trim().split(/\s+/u).filter(w => /[\u0621-\u064a]/u.test(w)).map(key);
    };
    const ledger = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as {
      unresolved: { duriHafs: { weak: { duri: Ref; hafs: Ref }[] } };
    };
    const matches = (ref: Ref, [surah, ayah, index]: readonly [number, number, number]) => ref.surah === surah && ref.ayah === ayah && ref.index === index;
    expect(REVIEWED_WEAK_ALIGNMENTS).toHaveLength(21);
    for (const site of REVIEWED_WEAK_ALIGNMENTS) {
      expect(SELECTED_FARSH.find(entry => entry.id === site.farshId)?.lines).toContain(site.lines[0]);
      expect(ledger.unresolved.duriHafs.weak.some(row => matches(row.duri, site.duri) && matches(row.hafs, site.hafs))).toBe(true);
      const d = words(0, site.duri), s = words(1, site.susi), h = words(2, site.hafs);
      const di = site.duri[2], si = site.susi[2], hi = site.hafs[2];
      expect(d[di]).toBe(s[si]);
      if (di > 0 && hi > 0) expect(d[di - 1]).toBe(h[hi - 1]);
      expect(d[di + 1]).toBe(h[hi + 1]);
      switch (site.analysis) {
        case "wasl-encoding": expect(d[di]).toBe(h[hi]); break;
        case "moving-hamza-retained": case "huzuwan-hamza": case "final-alif-wasl": expect(d[di]).toBe(h[hi]); break;
        case "rauf-short": expect(d[di]!.replace(/ء/gu, "")).toBe(h[hi]!.replace(/ء/gu, "")); break;
        case "interrogative-damma":
          expect(d[di]).toBe(h[hi]);
          expect(twoHamzasInWord({ secondVowel: "u", lexicalCase: "ordinary" })).toMatchObject({ second: "tashil", separatorLengths: [2, 0] });
          break;
        case "interrogative-tashil":
          expect(d[di]).toBe(h[hi]);
          expect(twoHamzasInWord({ secondVowel: "i", lexicalCase: "ordinary" })).toMatchObject({ second: "tashil", separatorLengths: [2] });
          break;
        case "zakariyya-hamza": expect(d[di]).toBe(h[hi]! + "ء"); break;
        case "risala-number": expect([d[di], h[hi]]).toEqual(["رسلته", "رسالته"]); break;
        case "article-interrogative":
          expect(d[di]).toBe(h[hi]);
          expect(interrogativeBeforeArticleWasl({ lexicalCase: "adh-dhakarayn" }).readings).toHaveLength(2);
          break;
        case "as-sihr-interrogative":
          expect(d[di]!.replace(/^ء/u, "")).toBe(h[hi]);
          expect(interrogativeBeforeArticleWasl({ lexicalCase: "as-sihr-yunus" }).readings).toHaveLength(2);
          break;
        case "two-hamzas-omission":
          expect(h[hi]).toBe(d[di]! + "ء");
          expect(twoHamzasBetweenWords({ transmitter: "susi", connected: true, firstVowel: "i", secondVowel: "i", firstHasPrecedingMadd: true, otherMunfasil: 2 })).toMatchObject({ kind: "same-vowel", first: "dropped" });
          break;
      }
    }
    const remaining = ledger.unresolved.duriHafs.weak.filter(row => !REVIEWED_WEAK_ALIGNMENTS.some(site => matches(row.duri, site.duri) && matches(row.hafs, site.hafs)));
    expect(remaining).toHaveLength(97);
    expect(remaining.filter(row => row.duri.surah === 6 || row.duri.surah === 17)).toHaveLength(0);
  });
});
