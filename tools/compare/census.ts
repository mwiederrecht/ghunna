/**
 * Count rule applications over all 6,236 verses under each stopping pattern.
 * This is the script behind the census table of the paper.
 *
 * Usage: npx tsx tools/compare/census.ts
 * Writes: reports/census.md
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { loadTanzilText } from "./corpus.ts";
import { annotateVerse } from "../../src/verse.ts";
import { RULE_META } from "../../src/rules/meta.ts";
import type { RuleId } from "../../src/annotation.ts";

const PATTERNS = {
  continuation: { mode: "continue" },
  stop: { mode: "stop" },
  "stop, fresh start": { mode: "stop", startFresh: true },
} as const;
type Pattern = keyof typeof PATTERNS;
const names = Object.keys(PATTERNS) as Pattern[];

const counts = new Map<RuleId, Record<Pattern, number>>();
for (const rule of [...Object.keys(RULE_META), "imala-kubra", "tashil-hamzah"] as RuleId[])
  counts.set(rule, Object.fromEntries(names.map((n) => [n, 0])) as Record<Pattern, number>);
const totals = Object.fromEntries(names.map((n) => [n, 0])) as Record<Pattern, number>;
const flagged = Object.fromEntries(names.map((n) => [n, 0])) as Record<Pattern, number>;
let onlyContinuation = 0, onlyStop = 0;

const corpus = loadTanzilText("vendor/quran-uthmani-current.txt");
for (const key of corpus.keys()) {
  const [surah, ayah] = key.split(":").map(Number) as [number, number];
  for (const n of names) {
    for (const a of annotateVerse(surah, ayah, PATTERNS[n]).annotations) {
      counts.get(a.rule)![n]++;
      totals[n]++;
      if (a.confidence === "flagged") flagged[n]++;
    }
  }
  for (const a of annotateVerse(surah, ayah, { mode: "both" }).annotations) {
    if (a.appliesIn === "wasl") onlyContinuation++;
    if (a.appliesIn === "waqf") onlyStop++;
  }
}

const lines = [
  "# Rule applications over 6,236 verses",
  "",
  `| rule | ${names.join(" | ")} |`,
  `|---|${names.map(() => "---").join("|")}|`,
  ...[...counts].map(([rule, c]) => `| ${rule} | ${names.map((n) => c[n]).join(" | ")} |`),
  `| **total** | ${names.map((n) => totals[n]).join(" | ")} |`,
  `| flagged confidence | ${names.map((n) => flagged[n]).join(" | ")} |`,
  "",
  `Combined mode (continuation and stop, no fresh start): ${onlyContinuation} annotations hold only in continuation, ${onlyStop} only with the stop.`,
];
mkdirSync("reports", { recursive: true });
writeFileSync("reports/census.md", lines.join("\n") + "\n");
console.log(lines.join("\n"));
