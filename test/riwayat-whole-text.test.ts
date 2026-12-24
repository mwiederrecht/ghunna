import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { MEEM, NOON, REH } from "../src/chars.js";
import { BAZZI, DURI_ABU_AMR, QALUN, QUNBUL, SHUBAH, SUSI, type RiwayahParams } from "../src/riwayah.js";
import { PROFILES } from "../src/riwayat/abu-amr/engine.js";
import type { SharedProfile } from "../src/riwayat/common/core.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import type { Reading } from "../src/riwayat/common/phonology.js";
import { BAZZI_PROFILE, QUNBUL_PROFILE } from "../src/riwayat/ibn-kathir/engine.js";
import { QALUN_PROFILE } from "../src/riwayat/qalun/engine.js";
import { usesSharedCore } from "../src/riwayat/registry.js";
import { SHUBAH_OPTIONS, SHUBAH_PROFILE } from "../src/riwayat/shubah/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";

/** Every recitation that runs on the shared core. A new one belongs here. */
const RECITATIONS: readonly { params: RiwayahParams; profile: SharedProfile; file: string }[] = [
  { params: QALUN, profile: QALUN_PROFILE, file: "qaloon/QaloonData_v10" },
  { params: SHUBAH, profile: SHUBAH_PROFILE, file: "shouba/ShoubaData08" },
  { params: BAZZI, profile: BAZZI_PROFILE, file: "bazzi/BazziData_v07" },
  { params: QUNBUL, profile: QUNBUL_PROFILE, file: "qumbul/QumbulData_v07" },
  { params: DURI_ABU_AMR, profile: PROFILES.duri, file: "doori/DooriData_v09" },
  { params: SUSI, profile: PROFILES.susi, file: "soosi/SoosiData09" },
];
/** The last way of every choice at once, for a recitation with a list. */
const LAST_WAYS = { ...SHUBAH, ...Object.fromEntries(Object.entries(SHUBAH_OPTIONS).map(([key, ways]) => [key, ways!.at(-1)])) } as RiwayahParams;
const NASAL = new Set(["izhar-halqi", "idgham-bighunnah", "izhar-mutlaq", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi",
  "ikhfa-shafawi", "idgham-shafawi", "izhar-shafawi"]);

/** What each sound of a word needs, and what the word was given. */
function gaps(reading: Reading, annotations: readonly Annotation[], text: string): string[] {
  const out: string[] = [], words = tokenize(text, { profile: "kfgqpc" }).words, chars = [...text];
  for (const word of words) {
    const items = reading.items.filter((item) => "origin" in item && item.origin.word === word.index && !item.origin.source);
    const own = annotations.filter((a) => a.range[0] >= word.start && a.range[0] < word.end), miss = (what: string) =>
      out.push(`${word.index} ${chars.slice(word.start, word.end).join("")}: ${what}`);
    const on = (letter: { range: readonly [number, number] }, rule: RegExp) => own.filter((a) => rule.test(a.rule) && a.range[0] === letter.range[0]).length;
    // The Name and the relatives have no article of their own (architecture.md).
    const bare = chars.slice(word.start, word.end).join("").replace(/[^ء-غف-يے]/gu, ""), noArticle = /لل?ه(?:م)?$|لل?(?:ذ|ت|ء|ئ|[يىے])[ءئيىےان]*$/u.test(bare);
    if (!items.some((item) => item.kind === "consonant" || item.kind === "hamzah")) miss("no sound");
    if (items.some((item) => item.kind === "unresolved")) miss("no reading");
    items.forEach((item, i) => {
      if (!("origin" in item)) return;
      if (item.kind === "vowel" && item.length === "long") {
        const lengths = own.filter((a) => a.counts !== undefined && a.rule.startsWith("madd-") && a.range[0] <= item.origin.range[0] && a.range[1] >= item.origin.range[1]
          && (a.range[0] === item.origin.range[0] || a.rule === "madd-iwad"));
        if (lengths.length !== 1 && item.cause !== "hamza-fasl") miss(`long vowel with ${lengths.length} lengths`);
      }
      if (item.kind === "omitted" && item.reason === "sun-article-lam" && !noArticle && !on(item.origin, /^lam-shamsiyyah$/u)) miss("article before a sun letter");
      if (item.kind === "consonant" && item.article && item.sakin && !on(item.origin, /^lam-qamariyyah$/u)) miss("article before a moon letter");
      if (item.kind === "consonant" && item.base === REH && !item.mergedInto && !on(item.origin, /^ra-taf|^ra-tar/u)) miss("rāʾ");
      if ("opening" in item && item.opening) return;
      const last = !items.slice(i + 1).some((x) => x.kind !== "omitted");
      const pause = reading.items.some((x) => x.kind === "word-boundary" && x.afterWord === word.index && x.stop);
      const next = items[i + 1], still = item.kind === "consonant" && (item.base === NOON || item.base === MEEM) && !(next?.kind === "vowel" || next?.kind === "tanwin");
      if ((still && !(last && pause) || item.kind === "tanwin" && !item.linkingVowel) && !own.some((a) => NASAL.has(a.rule)) && !on(item.origin, /^(?:sila-mim-jam|idgham-mithlayn|idgham-riwayah)$/u)) miss("still nūn, mīm or tanwīn");
    });
  }
  return out;
}

it("knows every registered recitation of the core", () => {
  for (const { params } of RECITATIONS) expect(usesSharedCore(params.id)).toBe(true);
  expect(readFileSync("src/riwayat/registry.ts", "utf8").match(/^ {2}"[a-z-]+": annotate/gmu)).toHaveLength(RECITATIONS.length);
});
for (const { params, profile, file, name = params.id } of [...RECITATIONS, { params: LAST_WAYS, profile: SHUBAH_PROFILE, file: "shouba/ShoubaData08", name: "Shuʿbah, the last way of every choice" }] as (typeof RECITATIONS[number] & { name?: string })[]) {
  const path = `vendor/riwayat/kfgqpc/${file}.json`;
  describe.skipIf(!existsSync(path))(name, () => {
    it.each(["continue", "stop"] as const)("names the rule of every sound on its own word: %s", (mode) => {
      const rows = JSON.parse(readFileSync(path, "utf8")) as { sura_no: number; aya_no: number }[], corpus = loadRiwayahCorpus(rows);
      let reading: Reading | undefined;
      const passes = profile.passes as ((r: Reading) => never[])[], keep = (r: Reading) => { reading = r; return []; };
      passes.push(keep);
      try {
        const wrong = rows.flatMap(({ sura_no, aya_no }) => {
          const { annotations, text } = annotateVerse(sura_no, aya_no, { corpus, riwayah: params, mode });
          return gaps(reading!, annotations, text).map((gap) => `${sura_no}:${aya_no}:${gap}`);
        });
        expect(wrong).toEqual([]);
      } finally { passes.splice(passes.indexOf(keep), 1); }
    }, 60_000);
  });
}
