import { expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { HEH, QAF, SMALL_WAW, SMALL_YEH } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_HA_KINAYAH, shubahHaSila } from "../src/riwayat/shubah/ha-kinayah.js";

it("applies the general ṣilah rule with explicit phonological context", () => {
  const moving = { previous: "moving", next: "moving", haVowel: "damma", stop: false } as const;
  expect(shubahHaSila(moving)).toEqual({ line: 158, readings: ["waw"] });
  expect(shubahHaSila({ ...moving, haVowel: "kasra" })).toEqual({ line: 158, readings: ["ya"] });
  expect(shubahHaSila({ ...moving, previous: "sakin" })).toEqual({ line: 159, readings: ["none"] });
  expect(shubahHaSila({ ...moving, next: "sakin" })).toEqual({ line: 158, readings: ["none"] });
  expect(shubahHaSila({ ...moving, stop: true })).toEqual({ line: 158, readings: ["none"] });
  expect(shubahHaSila({ ...moving, previous: "unknown" })).toBeUndefined();
  expect(shubahHaSila({ ...moving, next: "unknown" })).toBeUndefined();
  expect(shubahHaSila({ ...moving, haVowel: null })).toBeUndefined();
});

const paths = ["vendor/riwayat/kfgqpc/shouba/ShoubaData08.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(paths.some((path) => !existsSync(path)))("checks the written hāʾ cases in both editions", () => {
  type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
  const maps = paths.map((path) => new Map((JSON.parse(readFileSync(path, "utf8")) as Row[])
    .map((r) => [`${r.sura_no ?? r.sora}:${r.aya_no}`, r.aya_text])));
  const failures: string[] = [];
  for (const entry of SHUBAH_HA_KINAYAH) for (const loc of entry.locations) for (const index of loc.wordIndices) {
    const ref = `${loc.surah}:${loc.ayah}:${index}`;
    try {
      const words = maps.map((map) => tokenizeKfgqpcUthmani(map.get(`${loc.surah}:${loc.ayah}`)!
        .replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[index]!);
      const ha = words.map((word) => word.letters.find((l) => l.base === HEH));
      if (["yuaddihi", "nuwallihi", "nuslihi", "nutihi-minha"].includes(entry.word)) {
        expect(ha[0]?.sukun, ref).toBe(true); expect(ha[1]?.vowel, ref).toBe("kasra");
        expect(words[1]?.letters.some((l) => l.base === SMALL_YEH), ref).toBe(true);
      } else if (entry.word === "yattaqhi") {
        expect(words[0]?.letters.find((l) => l.base === QAF)?.vowel, ref).toBe("kasra");
        expect(words[1]?.letters.find((l) => l.base === QAF)?.sukun, ref).toBe(true);
        expect(ha[0]?.sukun, ref).toBe(true); expect(ha[1]?.vowel, ref).toBe("kasra");
      } else if (entry.word === "fihi-muhanan") {
        expect(ha[0]?.vowel, ref).toBe("kasra"); expect(ha[1]?.vowel, ref).toBe("kasra");
        expect(words[0]?.letters.some((l) => l.base === SMALL_YEH), ref).toBe(false);
        expect(words[1]?.letters.some((l) => l.base === SMALL_YEH), ref).toBe(true);
      } else if (entry.word === "yardahu" || entry.word === "yarahu") {
        for (let i = 0; i < 2; i++) {
          expect(ha[i]?.vowel, ref).toBe("damma");
          expect(words[i]?.letters.some((l) => l.base === SMALL_WAW), ref).toBe(entry.word === "yarahu");
        }
      } else {
        expect(ha[0]?.sukun, ref).toBe(true); expect(ha[1]?.sukun, ref).toBe(true);
      }
    } catch (error) { failures.push(`${ref}:${entry.word}: ${String(error)}`); }
  }
  expect(failures).toEqual([]);
});
