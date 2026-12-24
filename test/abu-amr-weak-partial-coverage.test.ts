import { readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";

type Ref = { surah: number; ayah: number; index: number };
type Pair = { duri: Ref; susi: Ref };
const path = "src/riwayat/abu-amr/";
const refKey = (r: Ref) => `${r.surah}:${r.ayah}:${r.index}`;
const pairKey = (p: Pair) => `${refKey(p.duri)}|${refKey(p.susi)}`;

it("accounts for at least one source-identified contribution to each weak pair without closing the pair", () => {
  const residual = JSON.parse(readFileSync(path + "reviewed-residuals.json", "utf8")) as { unresolved: { duriSusi: { weak: Pair[] } } };
  const files = ["weak-iman-hamza-audit.json", "weak-named-hamza-audit.json", "weak-additional-hamza-audit.json"] as const;
  const labels = ["iman", "named-hamza", "additional-hamza", "wasl-hamza", "interrogative-prefix"] as const;
  const sets = files.map(file => new Set((JSON.parse(readFileSync(path + file, "utf8")) as { sites: Pair[] }).sites.map(pairKey)));
  const wasl = JSON.parse(readFileSync(path + "wasl-hamza-context-audit.json", "utf8")) as { audit: { ref: [number, number, number] }[] };
  const waslRefs = new Set(wasl.audit.map(({ ref }) => ref.join(":")));
  const prefixes = JSON.parse(readFileSync(path + "interrogative-segmentation-audit.json", "utf8")) as { reviewed: { duri: Ref; susi: Ref[] }[] };
  const prefixPairs = new Set(prefixes.reviewed.flatMap(item => item.susi.map(susi => pairKey({ duri: item.duri, susi }))));
  const counts: Record<string, number> = Object.fromEntries(labels.map(label => [label, 0]));
  const unexplained: Pair[] = [];
  for (const pair of residual.unresolved.duriSusi.weak) {
    const key = pairKey(pair);
    const matches = [sets[0]!.has(key), sets[1]!.has(key), sets[2]!.has(key),
      waslRefs.has(refKey(pair.duri)) && refKey(pair.duri) === refKey(pair.susi), prefixPairs.has(key)];
    expect(matches.filter(Boolean).length, key).toBeLessThanOrEqual(1);
    const i = matches.indexOf(true);
    if (i < 0) unexplained.push(pair);
    else counts[labels[i]!]!++;
  }
  expect(residual.unresolved.duriSusi.weak).toHaveLength(648);
  expect(counts).toEqual({ iman: 405, "named-hamza": 143, "additional-hamza": 50, "wasl-hamza": 11, "interrogative-prefix": 39 });
  expect(unexplained).toEqual([]);
  if (process.env.ABU_AMR_WRITE_WEAK_PARTIAL_COVERAGE === "1") writeFileSync(path + "weak-partial-coverage.json", JSON.stringify({
    status: "Every weak pair has at least one source-identified contribution; no pair is removed and other sounds, context, and complete explanations remain unresolved.",
    counts, weakPairs: residual.unresolved.duriSusi.weak.length,
  }) + "\n");
});
