import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

const sPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const hPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
// These entries cite a change of person; the two passive forms also change
// the prefix vowel. The complementary readings are checked separately.
// Every other parsed letter feature must agree, including sukūn.
const personOnly = new Set([
  "liyunzira", "nahshuruhum", "naqulu", "takun-maytah", "yalamun", "tahsabanna",
  "tazighu", "nufassilu", "najaalu", "yamalun-final-hud", "tuqidun", "nunbitu", "tajhadun",
  "yastawi-zulumat", "taqulun", "yusabbihu", "yatihim", "tadun", "tuqad", "taraw",
  "yafalun", "taghli", "tuminun", "yutaqabbalu", "yutajawazu",
  "layabluwannakum", "yalama", "yabluwa", "yaqulu", "yamalun-munafiqun", "tumna",
  "yamalun-after-bighafil", "am-yaqulun", "nuwaffihim", "tabghuna", "turjauna", "tafaalu",
  "tukfaruhu", "tajmauna", "yakun", "nutihim", "yukhfun", "yulinun", "yurjaun",
  "yaqilun",
]);
it.skipIf(!existsSync(sPath) || !existsSync(hPath))(
  "accounts for the entire lexical difference at source-cited person-only contrasts", () => {
    const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(sPath, "utf8"));
    const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hPath, "utf8"));
    const sm = new Map(s.map((v) => [`${v.sura_no}:${v.aya_no}`, v.aya_text]));
    const hm = new Map(h.map((v) => [`${v.sora}:${v.aya_no}`, v.aya_text]));
    const failures: string[] = [];
    const word = (text: string, index: number) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[index]!;
    for (const entry of SHUBAH_FARSH.filter((e) => personOnly.has(e.word))) {
      const ref = `${entry.surah}:${entry.ayah}:${entry.wordIndex}:${entry.word}`;
      const a = word(sm.get(`${entry.surah}:${entry.ayah}`)!, entry.wordIndex);
      const b = word(hm.get(`${entry.surah}:${entry.ayah}`)!, entry.wordIndex);
      const signature = (w: typeof a) => w.letters.map((l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent]);
      const x = signature(a), y = signature(b);
      const differences = x.flatMap((letter, i) => letter.flatMap((field, j) => field !== y[i]?.[j] ? [[i, j]] : []));
      const passive = entry.word === "yutaqabbalu" || entry.word === "yutajawazu";
      const baseChange = differences.find(([_, field]) => field === 0);
      const expectedChanges = passive && baseChange
        ? [[baseChange[0], 0], [baseChange[0], 1]] : baseChange ? [[baseChange[0], 0]] : [];
      if (x.length !== y.length || JSON.stringify(differences) !== JSON.stringify(expectedChanges) || !baseChange ||
          (passive && (x[baseChange[0]!]?.[1] !== "damma" || y[baseChange[0]!]?.[1] !== "fatha"))) {
        failures.push(`${ref}: ${JSON.stringify(differences)}`);
      }
    }
    expect(failures).toEqual([]);
  }, 120_000,
);
