import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { HAMZA, NOON, SMALL_YEH, YEH } from "../src/chars.js";
import { tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const profile = { profile: "kfgqpc" } as const;

describe("KFGQPC tokenizer profile", () => {
  it("normalizes the yāʾ seat and reads the three variant tanwīn shapes", () => {
    const words = tokenize("فِے غِشَٰوَةٞ ظُلُمَٰتٖ هُدىٗ", profile).words;
    expect(words[0]!.letters.at(-1)!.base).toBe(YEH);
    expect(words[1]!.letters.at(-1)!.tanwin).toBe("damm");
    expect(words[2]!.letters.at(-1)!.tanwin).toBe("kasr");
    expect(words[3]!.letters.at(-1)!.tanwin).toBe("fath");
  });

  it("keeps vowel attachment when the stop sign interrupts a cluster", () => {
    const text = "ضُونَۖ";
    const t = tokenize(text, profile);
    expect(t.words).toHaveLength(1);
    expect(t.words[0]!.letters.at(-1)!.vowel).toBe("fatha");
    expect(t.signs[0]!.afterWord).toBe(0);
    expect([...text].slice(t.words[0]!.letters.at(-1)!.start, t.words[0]!.letters.at(-1)!.end).join("")).toBe("نَۖ");
  });

  it("parses carrier hamzah, small yāʾ and small nūn as positions", () => {
    expect(tokenize("أَنۢبِـُٔونِے", profile).words[0]!.letters.some((l) => l.base === HAMZA)).toBe(true);
    expect(tokenize("لِّنُحْـِۧيَ", profile).words[0]!.letters.some((l) => l.base === SMALL_YEH)).toBe(true);
    expect(tokenize("فَنُۨجِے", profile).words[0]!.letters.filter((l) => l.base === NOON)).toHaveLength(2);
  });

  it("keeps outcome marks outside rule-readable orthography", () => {
    const word = tokenize("مُوس۪ىٰٓ", profile).words[0]!;
    expect(word.letters.flatMap((l) => l.ortho)).toEqual([]);
    expect(word.letters.flatMap((l) => l.hints)).toContain(0x06ea);
    expect(word.letters.flatMap((l) => l.hints)).toContain(0x0653);
  });

  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
    "tokenizes every locally supplied Warsh verse with valid letter ranges", () => {
      const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
      const corpus = loadRiwayahCorpus(rows);
      expect(corpus.size).toBe(6214);
      const invalid: string[] = [];
      for (const row of rows) {
        const text = corpus.get(row.sura_no, row.aya_no)!;
        const t = tokenize(text, profile);
        const length = [...text].length;
        for (const word of t.words) for (const letter of word.letters) {
          if (letter.start < 0 || letter.end <= letter.start || letter.end > length) invalid.push(`${row.sura_no}:${row.aya_no}`);
        }
      }
      expect(invalid).toEqual([]);
    }, 60_000
  );

  it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
    "keeps token identity and vocalization when outcome hints are removed", () => {
      const rows = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
      const corpus = loadRiwayahCorpus(rows);
      const marks = new Set([0x0653, 0x06e2, 0x06ea, 0x06ec, 0x06df]);
      const signature = (text: string) => tokenize(text, profile).words.map((word) => word.letters.map(
        (l) => [l.base, l.vowel, l.tanwin, l.shadda, l.sukun, l.silent, l.ortho]
      ));
      const mismatches: string[] = [];
      for (const row of rows) {
        const text = corpus.get(row.sura_no, row.aya_no)!;
        const stripped = [...text].filter((ch) => !marks.has(ch.codePointAt(0)!)).join("");
        if (JSON.stringify(signature(text)) !== JSON.stringify(signature(stripped))) mismatches.push(`${row.sura_no}:${row.aya_no}`);
      }
      expect(mismatches).toEqual([]);
    }, 60_000
  );
});
