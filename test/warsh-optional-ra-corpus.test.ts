import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const tanwin = ["2:199@104", "18:69@94", "18:70@134", "18:82@82", "18:87@140", "20:97@98", "20:98@68",
  "20:110@132", "21:48@71", "25:22@94", "25:53@122", "25:54@73", "33:41@62", "37:3@20", "37:168@24", "65:10@152", "77:5@21"];

type Row = { key: keyof RiwayahParams; value: string; refs: string[]; rules: string[]; selectedRule: string; source: number; expected: number; options: string[] };
const cases: Row[] = [
  { key: "raTanwinFath", value: "tarqiq", refs: tanwin.map(x => x.split("@")[0]!), rules: ["ra-tafkhim", "ra-tarqiq", "madd-badal"], selectedRule: "ra-tarqiq", source: 346, expected: 17, options: ["tafkhim", "tarqiq"] },
  { key: "raHayran", value: "tarqiq", refs: ["6:71"], rules: ["ra-tafkhim", "ra-tarqiq"], selectedRule: "ra-tarqiq", source: 347, expected: 1, options: ["tafkhim", "tarqiq"] },
  { key: "raFirq", value: "tafkhim", refs: ["26:63"], rules: ["ra-tafkhim", "ra-tarqiq"], selectedRule: "ra-tafkhim", source: 351, expected: 1, options: ["tafkhim", "tarqiq"] },
  { key: "jarJabbar", value: "fath", refs: ["4:36", "5:24", "26:130"], rules: ["taqlil", "fath-ra"], selectedRule: "fath-ra", source: 325, expected: 4, options: ["fath", "taqlil"] },
  { key: "arakahum", value: "fath", refs: ["8:44"], rules: ["taqlil", "fath-ra", "ra-tafkhim", "ra-tarqiq"], selectedRule: "fath-ra", source: 314, expected: 1, options: ["fath", "taqlil"] },
];
function keyed(annotations: readonly Annotation[]): Map<string, string> {
  return new Map(annotations.map(a => [`${a.rule}:${a.range[0]}:${a.range[1]}`, JSON.stringify(a)]));
}

it.skipIf(!existsSync(path))("limits each sourced optional rāʾ choice to its listed corpus places", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), issues: string[] = [];
  const found = new Map(cases.map(c => [c.key, new Set<string>()]));
  for (const [index, row] of rows.entries()) {
    const ref = `${row.sura_no}:${row.aya_no}`;
    const baseline = keyed(annotateVerse(row.sura_no, row.aya_no, { riwayah: { ...WARSH_AZRAQ, maddBadal: 6 }, corpus }).annotations);
    for (const c of cases) {
      const riwayah = { ...WARSH_AZRAQ, maddBadal: 6 as const, [c.key]: c.value };
      const annotations = annotateVerse(row.sura_no, row.aya_no, { riwayah, corpus }).annotations;
      const next = keyed(annotations);
      for (const k of new Set([...baseline.keys(), ...next.keys()])) {
        if (baseline.get(k) === next.get(k)) continue;
        const [rule, start] = k.split(":");
        if (!c.refs.includes(ref) || !c.rules.includes(rule!)) issues.push(`${c.key}: unexpected ${ref}@${start} ${rule}`);
        if (c.key === "raTanwinFath" && rule !== "madd-badal" && !tanwin.includes(`${ref}@${start}`)) issues.push(`${c.key}: unexpected location ${ref}@${start}`);
      }
      if (!c.refs.includes(ref)) continue;
      for (const a of annotations.filter(x => x.rule === c.selectedRule && x.citation.lines.includes(c.source) && x.wajh?.selected === c.value)) {
        found.get(c.key)!.add(`${ref}@${a.range[0]}`);
        if (JSON.stringify([...(a.wajh?.options ?? [])].sort()) !== JSON.stringify([...c.options].sort())) issues.push(`${c.key}: options ${ref}@${a.range[0]}`);
      }
    }
    if (index % 100 === 99) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(issues).toEqual([]);
  for (const c of cases) expect(found.get(c.key)?.size, c.key).toBe(c.expected);
  expect([...found.get("raTanwinFath")!].sort()).toEqual([...tanwin].sort());
}, 180_000);
