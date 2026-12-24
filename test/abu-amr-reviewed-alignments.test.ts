import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { REVIEWED_ALIGNMENTS, REVIEWED_WEAK_ALIGNMENTS } from "../src/riwayat/abu-amr/reviewed-alignments.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";
import { interrogativeBeforeArticleWasl, twoHamzasBetweenWords, twoHamzasInWord } from "../src/riwayat/abu-amr/two-hamzas.js";
import { sakinHamza } from "../src/riwayat/abu-amr/sakin-hamza.js";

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
    expect(REVIEWED_ALIGNMENTS).toHaveLength(160);
    for (const site of REVIEWED_ALIGNMENTS) {
      expect(SELECTED_FARSH.find(entry => entry.id === site.farshId)?.lines).toContain(site.lines[0]);
      const d = words(0, site.duri), s = words(1, site.susi), h = words(2, site.hafs);
      const di = site.duri[2], si = site.susi[2], hi = site.hafs[2];
      expect(d[di]).toBe(s[si]);
      expect(d[di - (site.beforeOffset ?? 1)]).toBe(h[hi - (site.beforeOffset ?? 1)]);
      expect(d[di + (site.afterOffset ?? 1)]).toBe(h[hi + (site.afterOffset ?? 1)]);
      if (site.analysis === "interrogative-encoding") {
        expect(h[hi]).toBe(d[di]![0] + "ء" + d[di]!.slice(1));
      } else if (site.analysis === "hamza-carrier-encoding") {
        expect(d[di]).toBe(h[hi]);
        const classification = site.farshId === "hayyi-kahf" ? "imperative-final-sukun" : "jussive-final-sukun";
        expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: "i", classification, secondOfTwoHamzasInOneWord: false })).toMatchObject({ treatment: "retain" });
      } else if (site.analysis === "different-vowel-hamzas-encoding") {
        expect([d[di], h[hi]]).toEqual(["اية", "ءاية"]);
        expect(twoHamzasBetweenWords({ transmitter: "susi", connected: true, firstVowel: "i", secondVowel: "a", firstHasPrecedingMadd: true, otherMunfasil: 2 })).toMatchObject({ kind: "different-vowels", first: "pronounced", second: ["ya"], precedingMadd: [4] });
      } else if (site.analysis === "interrogative-shape-equal") {
        expect(d[di]).toBe(h[hi]);
        expect(twoHamzasInWord({ secondVowel: "i", lexicalCase: "ordinary" })).toMatchObject({ second: "tashil", separatorLengths: [2] });
      } else if (site.analysis === "yaqdi-vs-yaquss") {
        expect(d[di]).toBe("يقض");
        expect(h[hi]).toBe("يقص");
      } else if (site.analysis === "two-hamzas-omission") {
        expect(d[di]).toMatch(/^[وف]?[جش]ا$/u);
        expect(h[hi]).toBe(d[di] + "ء");
      } else if (site.analysis === "awliya-two-hamzas-omission") {
        expect([d[di], h[hi]]).toEqual(["اوليا", "اولياء"]);
      } else if (site.analysis === "fityat-vs-fityan") {
        expect([d[di], h[hi]]).toEqual(["لفتيته", "لفتينه"]);
      } else if (site.analysis === "infatir-vs-tafattar") {
        expect([d[di], h[hi]]).toEqual(["ينفطرن", "يتفطرن"]);
      } else if (site.analysis === "pronoun-ha-omission") {
        expect(h[hi]).toBe(d[di] + "ه");
      } else if (site.analysis === "khatayahum-vs-khatiatihim") {
        expect(d[di]).toBe("خطييهم");
        expect(h[hi]!.replace(/ـ/gu, "")).toBe("خطيتهم");
      } else if (site.analysis === "idha-vs-idh") {
        expect([d[di], h[hi], d[di + 1], h[hi + 1]]).toEqual(["اذا", "اذ", "دبر", "ادبر"]);
      } else if (site.analysis === "wara-two-hamzas-omission") {
        expect([d[di], h[hi]]).toEqual(["ورا", "وراء"]);
      } else if (site.analysis === "yuha-vs-nuhi") {
        expect([d[di], h[hi]]).toEqual(["يوحي", "نوحي"]);
      } else if (site.analysis === "nunshir-vs-nunshiz") {
        expect(d[di]).toBe("ننشرها");
        expect(h[hi]).toBe("ننشزها");
      } else if (site.analysis === "atbana-vs-ittabaat") {
        expect([d[di], h[hi]]).toEqual(["واتبعنهم", "واتبعتهم"]);
      } else if (site.analysis === "witaan-vs-watan") {
        expect(d[di]).toBe("وطاء");
        expect(h[hi]!.replace(/ـ/gu, "")).toBe("وطا");
      } else if (site.analysis === "zha-vs-dad") {
        // The Abu Amr print encodes the two letter shapes together here.
        // Al-Wafi on 1104 identifies the pronounced letter as zha.
        expect([d[di], h[hi]]).toEqual(["بضظنين", "بضنين"]);
      } else if (site.analysis === "tha-vs-ba") {
        expect([d[di], h[hi]]).toEqual(["كثيرا", "كبيرا"]);
      } else if (site.analysis === "anjaytana-vs-anjana") {
        expect(d[di]).toBe("انجيتنا");
        expect(h[hi]).toBe("انجينا");
      } else if (site.analysis === "nun-vs-ba") {
        expect([d[di], h[hi]]).toEqual(["نشرا", "بشرا"]);
      } else if (site.analysis === "khataya-vs-khatiatikum") {
        expect(d[di]).toBe("خطييكم");
        expect(h[hi]).toContain("تكم");
      } else if (site.analysis === "feminine-vs-pronoun") {
        expect(d[di]!.slice(0, -1)).toBe(h[hi]!.slice(0, -1));
        expect(d[di]!.endsWith("ة")).toBe(true);
        expect(h[hi]!.endsWith("ه")).toBe(true);
      } else {
        let prefix = 0;
        while (prefix < d[di]!.length && prefix < h[hi]!.length && d[di]![prefix] === h[hi]![prefix]) prefix++;
        expect(d[di]![prefix]).toBe(site.analysis === "nun-vs-ya" ? "ن" : site.analysis === "ya-vs-ta" || site.analysis === "ya-vs-nun" ? "ي" : "ت");
        expect(h[hi]![prefix]).toBe(site.analysis === "ya-vs-ta" ? "ت" : site.analysis === "ya-vs-nun" || site.analysis === "ta-vs-nun" ? "ن" : "ي");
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
      if (site.farshId === "fasawfa-yutihi" || site.farshId === "sawfa-nutihim") {
        expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: "u", classification: "ordinary", secondOfTwoHamzasInOneWord: false })).toMatchObject({ treatment: "replace", replacement: "waw" });
        expect(sakinHamza({ transmitter: "duri", hamzaIsSakin: true, precedingVowel: "u", classification: "ordinary", secondOfTwoHamzasInOneWord: false })).toMatchObject({ treatment: "not-applicable" });
      }
    }
  });

  it("accounts for source-reviewed pairs in the provisional unmatched ledger", () => {
    const ledger = JSON.parse(readFileSync("src/riwayat/abu-amr/alignment-residuals.json", "utf8")) as {
      unresolved: { duriHafs: { duriOnly: Ref[]; hafsOnly: Ref[]; weak: unknown[] } };
    };
    const { duriOnly, hafsOnly, weak } = ledger.unresolved.duriHafs;
    const contains = (list: Ref[], [surah, ayah, index]: readonly [number, number, number]) => list.some(r => r.surah === surah && r.ayah === ayah && r.index === index);
    for (const site of REVIEWED_ALIGNMENTS) {
      expect(contains(duriOnly, site.duri)).toBe(true);
      expect(contains(hafsOnly, site.hafs)).toBe(true);
    }
    expect(duriOnly.filter(ref => !REVIEWED_ALIGNMENTS.some(site => contains([ref], site.duri)))).toHaveLength(23);
    expect(hafsOnly.filter(ref => !REVIEWED_ALIGNMENTS.some(site => contains([ref], site.hafs)))).toHaveLength(27);
    for (const surah of [2, 3, 4, 5, 6, 7, 17]) {
      expect(duriOnly.filter(ref => ref.surah === surah).every(ref => REVIEWED_ALIGNMENTS.some(site => contains([ref], site.duri)))).toBe(true);
      expect(hafsOnly.filter(ref => ref.surah === surah).every(ref => REVIEWED_ALIGNMENTS.some(site => contains([ref], site.hafs)))).toBe(true);
    }
    expect(weak).toHaveLength(118);
  });
  it("checks weak pairs against the source readings and corpus anchors", () => {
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
    expect(REVIEWED_WEAK_ALIGNMENTS).toHaveLength(31);
    for (const site of REVIEWED_WEAK_ALIGNMENTS) {
      expect(SELECTED_FARSH.find(entry => entry.id === site.farshId)?.lines).toContain(site.lines[0]);
      expect(ledger.unresolved.duriHafs.weak.some(row => matches(row.duri, site.duri) && matches(row.hafs, site.hafs))).toBe(true);
      const d = words(0, site.duri), s = words(1, site.susi), h = words(2, site.hafs);
      const di = site.duri[2], si = site.susi[2], hi = site.hafs[2];
      if (site.analysis !== "sakin-hamza-ibdal") expect(d[di]).toBe(s[si]);
      if (di > 0 && hi > 0) expect(d[di - 1]).toBe(h[hi - 1]);
      expect(d[di + 1]).toBe(h[hi + 1]);
      switch (site.analysis) {
        case "wasl-encoding": expect(d[di]).toBe(h[hi]); break;
        case "moving-hamza-retained": case "huzuwan-hamza": expect(d[di]).toBe(h[hi]); break;
        case "tayf-vs-taif": expect(d[di]).toBe(h[hi]); break;
        case "final-alif-wasl": expect(d[di]!.replace(/ا/gu, "")).toBe(h[hi]!.replace(/ا/gu, "")); break;
        case "sakin-hamza-ibdal":
          expect(d[di]).toBe("فادرتم");
          expect(h[hi]).toBe("فادرءتم");
          expect(s[si]!.startsWith("فادر") && s[si]!.endsWith("تم")).toBe(true);
          expect(sakinHamza({ transmitter: "susi", hamzaIsSakin: true, precedingVowel: "a", classification: "ordinary", secondOfTwoHamzasInOneWord: false })).toMatchObject({ treatment: "replace", replacement: "alif" });
          break;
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
          { const vowel = ["sufahaa-amwalakum", "tilqaa-ashab"].includes(site.farshId) ? "a" : "i";
            expect(twoHamzasBetweenWords({ transmitter: "susi", connected: true, firstVowel: vowel, secondVowel: vowel, firstHasPrecedingMadd: true, otherMunfasil: 2 })).toMatchObject({ kind: "same-vowel", first: "dropped" }); }
          break;
      }
    }
    const remaining = ledger.unresolved.duriHafs.weak.filter(row => !REVIEWED_WEAK_ALIGNMENTS.some(site => matches(row.duri, site.duri) && matches(row.hafs, site.hafs)));
    expect(remaining).toHaveLength(87);
    expect(remaining.filter(row => [2, 3, 4, 5, 6, 7, 17].includes(row.duri.surah))).toHaveLength(0);
  });
});
