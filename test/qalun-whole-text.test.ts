import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { QALUN } from "../src/riwayah.js";
import { MEEM, NOON } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import type { Reading } from "../src/riwayat/common/phonology.js";
import { QALUN_PROFILE } from "../src/riwayat/qalun/engine.js";

const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/qaloon/QaloonData_v10.json", "utf8")) as {sura_no: number; aya_no: number}[];
const corpus = loadRiwayahCorpus(rows as never);
let reading: Reading;
(QALUN_PROFILE.passes as unknown as ((r: Reading) => never[])[]).push(r => { reading = r; return []; });
const NASAL = new Set(["izhar-halqi", "idgham-bighunnah", "izhar-mutlaq", "idgham-bila-ghunnah", "iqlab", "ikhfa-haqiqi",
  "ikhfa-shafawi", "idgham-shafawi", "izhar-shafawi"]);

describe("every still nūn, tanwīn and still mīm of the text", () => {
  for (const mode of ["continue", "stop"] as const) it(`has exactly one rule: ${mode}`, () => {
    const wrong: string[] = [], lost: string[] = [];
    rows.forEach((row, n) => {
      const { text, annotations } = annotateVerse(row.sura_no, row.aya_no, { corpus, riwayah: QALUN, mode });
      const chars = [...text], words = tokenize(text, { profile: "kfgqpc" }).words, last = words.length - 1;
      const pauses = mode === "stop" || rows[n + 1]?.sura_no !== row.sura_no;
      words.forEach((word, w) => {
        const where = `${row.sura_no}:${row.aya_no}:${w}`;
        const items = reading.items.filter(i => "origin" in i && i.origin.word === w && i.origin.source !== "following");
        if (items.some(i => "opening" in i && i.opening)) return;
        const printed = chars.slice(word.start, word.end).join("");
        // Outside evidence only: the print's own tanwīn, or its small mīm on a vowel.
        if (/[\u064b-\u064d\u0656\u0657\u065e]|[\u064e-\u0650]\u0627?\u06e2|\u0627\u064e\u06e2/u.test(printed) && !/\u0646\u06e2/u.test(printed) &&
          !items.some(i => i.kind === "tanwin") && !(w === last && pauses)) lost.push(where);
        let due = 0;
        items.forEach((item, i) => {
          const next = items[i + 1], final = w === last && pauses && !items.slice(i + 1).some(x => x.kind !== "omitted");
          if (item.kind === "tanwin" && !item.linkingVowel) due++;
          if (item.kind === "consonant" && (item.base === NOON || item.base === MEEM) && !final &&
            !(next && (next.kind === "vowel" || next.kind === "tanwin"))) due++;
        });
        const got = annotations.filter(a => NASAL.has(a.rule) && a.range[0] >= word.start && a.range[0] < word.end &&
          !(w === 0 && a.range[0] === word.start && a.rule.startsWith("idgham"))).length;
        if (due !== got) wrong.push(`${where} ${printed}: ${due} sounds, ${got} rules`);
      });
    });
    expect(lost.concat(wrong).join("\n")).toBe("");
  }, 60_000);
});
