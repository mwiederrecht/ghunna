/**
 * Compare the engine with the cpfair quran-tajweed annotation set (the
 * reference) over all 6,236 verses. This is the script behind the comparison
 * section of the paper.
 *
 * The reference's indices refer to a 2017 Tanzil text; they are carried onto
 * the bundled text by reference-map.ts. Within a verse and reference
 * category, spans from the two sides are matched greedily by overlap:
 *
 *   exact           identical [start, end)
 *   overlap         same place, different extent
 *   engine-only     no reference span at the place
 *   reference-only  no engine span at the place
 *
 * Four kinds of unmatched span are set aside as differences of annotation
 * scope and reported separately (basmalah, verse-boundary, plain-tabii,
 * fawatih). The report gives agreement both with and without them.
 *
 * Usage: npx tsx tools/compare/compare.ts [--stop] [--verse S:A]
 *   --stop   run the engine as the reference assumes: a stop at each verse
 *            end and a fresh start at each beginning
 * Needs:  node tools/compare/fetch-reference.mjs
 * Writes: reports/compare-continuation.md or reports/compare-stop.md
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { match, SET_ASIDE, VERDICTS, type Verdict } from "./match.ts";

const args = process.argv.slice(2);
const argOf = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const stopMode = args.includes("--stop");
const { rows, verses } = match(stopMode, argOf("--verse"));

interface Unmatched { key: string; cat: string; side: "engine" | "reference"; start: number; end: number; context: string }
const stats = new Map<string, Record<Verdict, number>>();
const unmatched: Unmatched[] = [];
for (const r of rows) {
  const s = stats.get(r.cat) ?? (Object.fromEntries(VERDICTS.map((x) => [x, 0])) as Record<Verdict, number>);
  s[r.verdict]++;
  stats.set(r.cat, s);
  if (r.verdict !== "engine-only" && r.verdict !== "reference-only") continue;
  const span = (r.engine ?? r.reference)!;
  const context = [...verses.get(r.key)!.text].slice(Math.max(0, span.start - 3), span.end + 3).join("");
  unmatched.push({ key: r.key, cat: r.cat, side: r.engine ? "engine" : "reference", ...span, context });
}

// ---- report ----
const sum = (v: Verdict) => [...stats.values()].reduce((n, s) => n + s[v], 0);
const exact = sum("exact"), overlap = sum("overlap");
const diff = sum("engine-only") + sum("reference-only");
const compared = exact + overlap + diff;
const setAside = SET_ASIDE.reduce((n, v) => n + sum(v), 0);
const pct = (a: number, b: number) => (b === 0 ? "n/a" : ((a / b) * 100).toFixed(2) + "%");

// a place = one verse and one stretch of text; spans from the two sides that
// overlap there (in different categories) are one place counted twice
const places: Unmatched[][] = [];
for (const u of unmatched) {
  const home = places.find((p) => p[0]!.key === u.key && p.some((x) => x.start < u.end && u.start < x.end));
  if (home) home.push(u); else places.push([u]);
}

const lines: string[] = [];
lines.push(`# ghunna and the cpfair annotation set: ${stopMode ? "stop at each verse end, fresh start at each beginning" : "continuation"}`);
lines.push("");
lines.push(`| category | ${VERDICTS.join(" | ")} | agreement |`);
lines.push(`|---|${VERDICTS.map(() => "---").join("|")}|---|`);
for (const [cat, s] of [...stats].sort()) {
  const n = s.exact + s.overlap + s["engine-only"] + s["reference-only"];
  lines.push(`| ${cat} | ${VERDICTS.map((v) => s[v]).join(" | ")} | ${pct(s.exact + s.overlap, n)} |`);
}
lines.push("");
lines.push(`- Spans compared: ${compared}`);
lines.push(`- Matched exactly: ${exact} (${pct(exact, compared)})`);
lines.push(`- Matched with a different extent: ${overlap} (${pct(overlap, compared)})`);
lines.push(`- Unmatched: ${diff}, at ${places.length} places`);
lines.push(`- Agreement, exact or overlapping: ${pct(exact + overlap, compared)}`);
lines.push(`- Set aside as differences of scope: ${setAside} (${SET_ASIDE.map((v) => `${v} ${sum(v)}`).join(", ")})`);
lines.push(`- Agreement if every set-aside span is counted as a disagreement: ${pct(exact + overlap, compared + setAside)}`);
lines.push(`- Categories with no unmatched span: ${[...stats.values()].filter((s) => s["engine-only"] + s["reference-only"] === 0).length} of ${stats.size}`);
lines.push("");
lines.push(`## Every unmatched span, by place`);
lines.push("");
for (const p of places) {
  lines.push(`- ${p[0]!.key} "${p[0]!.context}": ` + p.map((u) => `${u.side} ${u.cat} [${u.start},${u.end})`).join("; "));
}
mkdirSync("reports", { recursive: true });
const outPath = stopMode ? "reports/compare-stop.md" : "reports/compare-continuation.md";
writeFileSync(outPath, lines.join("\n") + "\n");
console.log(lines.slice(0, 34).join("\n"));
console.log(`\nFull report: ${outPath}`);
