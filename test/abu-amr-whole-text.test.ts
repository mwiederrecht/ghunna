import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { ABU_AMR_OPTIONS } from "../src/riwayat/abu-amr/engine.js";
import { soundedWords } from "../src/riwayat/abu-amr/stream.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { corpora, corpusPresent, PARAMS, readingOf, verses } from "./abu-amr-harness.js";

/** What must hold in every verse in every state. A stop on a word is also a
 * fresh start on the next. The run takes every twentieth verse; set
 * ABU_AMR_WHOLE_TEXT=1 for all of them. */
const STEP = process.env.ABU_AMR_WHOLE_TEXT ? 1 : 20;

/** What a stop leaves of a word: no short vowel, no tanwin but an alif for
 * fathatan, no link of the pronoun, ha for the ta of the feminine (365, 378). */
function stopsOf(word: string): readonly string[] {
  if (!/[aiueæ]n?$/u.test(word) || /^(?:min|man|ʾin|ʾan|lan|ʿan)$/u.test(word)) return [word, word.replace(/[aiu]$/u, "")];
  const bare = word.replace(/an$/u, "ā").replace(/[iu]n$/u, "").replace(/([^aiuāīū])\1[aiu]$/u, "$1$1").replace(/[aiu]$/u, "");
  return [bare, word, bare.replace(/at$/u, "ah"), word.replace(/at(?:an|in|un|[aiu])$/u, "ah").replace(/([āē])t(?:an|in|un|[aiu])$/u, "$1h"), word.replace(/iya$/u, "ī"), word.replace(/an$/u, "ǣ"), word.replace(/an$/u, "ē"), bare.replace(/ā$/u, "ā")];
}
/** Stops with a test of their own (abu-amr-stops). */
const BY_SCRIPT = /kaʾayyin$|ʾayyuha$|māli$|^ḥāšā$|^(?:wa|fa)?ʾana$|^lākinna$|^salāsil|^qawārīr/u;

describe.skipIf(!corpusPresent)("every word, stopped on and started from", () => {
  it.each(["duri", "susi"] as const)("%s", { timeout: 1_200_000 }, async (who) => {
    const wrong: string[] = [];
    for (const [i, { sura_no: s, aya_no: a }] of verses[who].entries()) {
      if (i % STEP) continue;
      await new Promise((next) => setImmediate(next)); // lets the runner breathe
      const text = corpora![who].get(s, a)!, words = tokenize(text, { profile: "kfgqpc" }).words.length;
      for (let stopAt = -1; stopAt < words; stopAt++) {
        const state = stopAt < 0 ? {} : { stopAt }, reading = readingOf(who, s, a, {}, state), { items } = reading;
        if (stopAt >= 0) {
          const full = soundedWords(reading)[stopAt]!.text, sound = soundedWords(reading, { heard: true })[stopAt]!.text;
          if (!stopsOf(full).includes(sound) && !BY_SCRIPT.test(full)) wrong.push(`${s}:${a}:${stopAt} ${full} stopped as ${sound}`);
        }
        const entries = annotateVerse(s, a, { corpus: corpora![who], riwayah: PARAMS[who], ...state }).annotations, at = `${s}:${a}@${stopAt}`;
        const sounded = new Set<number>();
        for (const item of items) {
          if (!("origin" in item)) continue;
          if (item.kind === "unresolved") wrong.push(`${at} no reading`);
          if (item.kind !== "omitted" && !((item.kind === "wasl" || item.kind === "hamzah") && item.state === "omitted")) sounded.add(item.origin.range[0]);
          if (item.kind !== "vowel" || item.length !== "long" || item.opening) continue;
          const start = (item.governingOrigin ?? item.origin).range[0];
          const lengths = entries.filter((x) => x.counts !== undefined && (item.cause === "hamza-fasl" ? x.rule === "hamzatayn-kalima" && x.range[0] <= start && start < x.range[1] : x.rule.startsWith("madd-") && x.range[0] === start));
          if (lengths.length !== 1) wrong.push(`${at} ${lengths.length} lengths`);
        }
        for (const x of entries) {
          if (x.rule === "silent" && sounded.has(x.range[0])) wrong.push(`${at} silent and sounded`);
          if (x.wajh && !x.wajh.options.includes(x.wajh.selected)) wrong.push(`${at} ${x.rule}`);
          if (!x.citation.lines.length || !x.derivation) wrong.push(`${at} ${x.rule} without a source`);
        }
      }
      for (const mode of ["stop", "both"] as const) annotateVerse(s, a, { corpus: corpora![who], riwayah: PARAMS[who], mode, startFresh: true });
    }
    expect(wrong).toEqual([]);
  });
});

describe("the page in docs", () => {
  it("has a row for every option, and the engine refuses any other", () => {
    const table = readFileSync("docs/riwayat/abu-amr.md", "utf8").split("## Options")[1]!.split("Combinations that")[0]!;
    for (const group of Object.values(ABU_AMR_OPTIONS)) for (const [key, values] of Object.entries(group)) {
      const row = table.split("\n").find((line) => line.includes(`\`${key}\``));
      expect(row, key).toBeDefined();
      for (const value of values) if (typeof value === "string") expect(row, `${key} ${value}`).toContain(value);
    }
  });
  it.skipIf(!corpusPresent)("a value outside the table is refused", () => {
    const run = (change: object) => () => annotateVerse(1, 1, { corpus: corpora!.duri, riwayah: { ...PARAMS.duri, ...change } });
    expect(run({ barikum: "ishmam" })).toThrow(/barikum must be sukun or ikhtilas/u);
    expect(run({ bashshirIbad: "fath" })).toThrow(/no option bashshirIbad/u);
    expect(run({ dhawatAlYa: "fath" })).toThrow(/no option dhawatAlYa/u);
    expect(run({ surahBoundary: "wasl" })).not.toThrow();
  });
});
