import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Annotation } from "../src/annotation.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";

// Select an actual reading, rather than treating its presence in wajh.options
// as proof that a caller can request it. Coupled settings are changed together.
function choices(a: Annotation, reading: string): Partial<RiwayahParams> {
  const n = Number(reading.match(/^(2|4|6) ḥarakāt$/)?.[1]);
  if (a.rule === "madd-badal" && n) return { maddBadal: n as 2 | 4 | 6,
    ...(a.citation.lines.includes(193) ? { alanBadal: "three-lengths" as const } : {}) };
  if (a.rule === "madd-arid-lissukun" && n) return { maddArid: n as 2 | 4 | 6 };
  if (a.rule === "madd-lin-mahmuz") return n ? { maddLinMahmuz: n as 4 | 6 } : { sawatLin: reading as "qasr" | "tawassut", maddBadal: 4 };
  if (a.rule === "madd-lin") return { maddLinStop: n ? n as 4 | 6 : "qasr" };
  if (a.rule === "madd-lazim-harfi-mukhaffaf" && n) return { fawatihAyn: n === 4 ? 4 : 6, openingMimNaql: n === 2 ? 2 : 6 };
  if (a.rule === "surah-boundary") return reading === "waqf" ? { beforeBaraa: "waqf" } : { surahBoundary: reading as "sakt" | "wasl" | "basmalah", beforeBaraa: reading === "wasl" ? "wasl" : "sakt" };
  // The parenthesized approach is explanatory text, not a stopVowel value.
  if (a.rule === "waqf-vowel") {
    if (!["sukun", "rawm", "rawm (allow-all)", "ishmam", "ishmam (allow-all)"].includes(reading))
      throw new Error(`No witness mapping for ${a.rule}: ${reading}`);
    return { stopVowel: reading.startsWith("rawm") ? "rawm" : reading.startsWith("ishmam") ? "ishmam" : "sukun", stopHaKinayah: "allow-all" };
  }
  if (a.rule === "dhawat-al-ya") return { dhawatAlYa: reading as "fath" | "taqlil" };
  if (a.rule === "taqlil" || a.rule === "ra-tarqiq" && ["fath", "taqlil"].includes(reading)) return { jarJabbar: reading as "fath" | "taqlil", arakahum: reading as "fath" | "taqlil" };
  if (a.rule === "ra-tarqiq" || a.rule === "ra-tafkhim") return { raTanwinFath: reading as "tafkhim" | "tarqiq", raHayran: reading as "tafkhim" | "tarqiq", raMisrStop: reading as "tafkhim" | "tarqiq", raQitrStop: reading as "tafkhim" | "tarqiq", raFirq: reading as "tafkhim" | "tarqiq", raZaidahStop: reading as "tafkhim" | "tarqiq" };
  if (a.rule === "lam-tarqiq" || a.rule === "lam-taghliz") return { lamAlifSeparated: reading as "taghliz" | "tarqiq", lamStop: reading as "taghliz" | "tarqiq", dhawatAlYa: reading === "taghliz" ? "fath" : "taqlil" };
  if (a.rule === "ya-idafah") return { mahyaya: reading as "sukun" | "fath" };
  if (a.rule === "taamanna") return { taamanna: reading as "ishmam" | "ikhtilas" };
  if (a.rule === "idgham-bighunnah") return { noonQalam: reading as "idgham" | "izhar" };
  if (a.rule === "idgham-riwayah") return { nakhluqkum: reading as "complete" | "partial" };
  if (a.rule === "izhar-riwayah" || a.rule === "naql") return reading === "sukun" ? { kitabiyahHa: "sukun", maliyahHa: "sakt" } : { kitabiyahHa: "naql", maliyahHa: "idgham" };
  if (a.rule === "sakt" || a.rule === "idgham-mithlayn") return reading === "sakt" ? { kitabiyahHa: "sukun", maliyahHa: "sakt" } : { kitabiyahHa: "naql", maliyahHa: "idgham" };
  if (a.rule === "madd-badal") return { ulaBadal: reading as "qasr-only" | "three-lengths" };
  if (reading.startsWith("tashil-") && a.citation.lines.includes(206)) return { jaaAlHamza: "tashil", maddBadal: Number(reading.slice(-1)) as 2 | 4 | 6 };
  if (reading.startsWith("tashil-")) return { allaiWasl: Number(reading.slice(-1)) as 2 | 6 };
  if (reading === "ibdal-2" || reading === "ibdal-6") return { jaaAlHamza: reading, bighaiIn: reading, sameHamzaMovingSakin: Number(reading.slice(-1)) as 2 | 6 };
  if (reading === "ibdal-ya") return { haulaiIn: "ibdal-ya", bighaiIn: "ibdal-ya" };
  if (reading === "tashil" || reading === "ibdal") return { doubleHamzaFath: reading, doubleHamzaWords: reading, haantum: reading, araayta: reading, interrogativeWasl: reading, haulaiIn: reading, jaaAlHamza: reading === "tashil" ? "tashil" : "ibdal-6", differentHamzaDammKasr: reading, bighaiIn: reading === "tashil" ? "tashil" : "ibdal-6" };
  if (reading === "ibdal-waw") return { differentHamzaDammKasr: "ibdal" };
  throw new Error(`No witness mapping for ${a.rule}: ${reading}`);
}

function sameFamily(a: Annotation, b: Annotation): boolean {
  if (a.rule === b.rule) return true;
  const pairs = [["ra-tarqiq", "ra-tafkhim"], ["lam-tarqiq", "lam-taghliz"], ["izhar-riwayah", "naql"],
    ["sakt", "idgham-mithlayn"], ["taqlil", "fath-ra"], ["idgham-bighunnah", "izhar-mutlaq"],
    ["madd-lazim-harfi-mukhaffaf", "madd-tabii"]];
  return pairs.some(pair => pair.includes(a.rule) && pair.includes(b.rule));
}

it.skipIf(!existsSync(path))("can select every named reading at its own corpus site", async () => {
  const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync(path, "utf8"));
  const corpus = loadRiwayahCorpus(rows), issues: string[] = [];
  let checked = 0;
  for (const [i, row] of rows.entries()) for (const mode of ["continue", "stop"] as const) {
    const base = { ...WARSH_AZRAQ, stricterTahrirat: false, alanIbdalLength: 6 as const };
    const get = (params: Partial<RiwayahParams>, openingMimAllah?: 2 | 6) => annotateVerse(row.sura_no, row.aya_no, { corpus, mode,
      ...(openingMimAllah ? { openingMimAllah } : {}), riwayah: { ...base, ...params } }).annotations;
    const annotations = get({}), cache = new Map<string, Annotation[]>();
    for (const a of annotations) for (const r of a.transmittedReadings ?? []) {
      // Composite āl-āna pairs are separately exercised, both in connection and
      // at stopAt, in warsh-alan-readings.test.ts and warsh-alan-options.test.ts.
      if (a.rule === "hamzatayn-kalima" && a.citation.lines.includes(193)) continue;
      checked++;
      let params: Partial<RiwayahParams>;
      try { params = choices(a, r.reading); } catch (e) { issues.push(`${row.sura_no}:${row.aya_no}:${mode} ${String(e)}`); continue; }
      const openingMimAllah = a.rule === "madd-lazim-harfi-mukhaffaf" && row.sura_no === 3 && row.aya_no === 1 ?
        Number(r.reading[0]) as 2 | 6 : undefined;
      const key = JSON.stringify([params, openingMimAllah]);
      let selected = cache.get(key);
      if (!selected) {
        try { selected = get(params, openingMimAllah); cache.set(key, selected); }
        catch (e) { issues.push(`${row.sura_no}:${row.aya_no}:${mode} ${a.rule} ${r.reading}: ${String(e)}`); continue; }
      }
      // An ibdāl-specific child disappears under tashīl; its parent two-hamzah
      // annotation witnesses that alternative on the same overlapping site.
      const found = selected.some(b => (sameFamily(a, b) && b.range[0] === a.range[0] && b.range[1] === a.range[1] ||
        (a.rule.startsWith("madd-") || a.rule === "ibdal-hamzah") &&
        ["hamzatayn-kalima", "hamzatayn-kalimatayn"].includes(b.rule) &&
        a.range[0] < b.range[1] && b.range[0] < a.range[1]) &&
        (b.wajh?.selected === r.reading || b.wajh?.selected?.startsWith(`${r.reading} (`) || b.wajh?.selected?.endsWith(`: ${r.reading}`) ||
          (r.reading.match(/^(2|4|6) ḥarakāt$/) && b.counts === Number(r.reading[0])) ||
          (r.reading === "rawm (allow-all)" && b.wajh?.selected === "rawm") ||
          (r.reading === "ishmam (allow-all)" && b.wajh?.selected === "ishmam")));
      if (!found) issues.push(`${row.sura_no}:${row.aya_no}:${mode} ${a.rule}@${a.range.join("-")} ${r.reading}`);
    }
    if (i % 100 === 99 && mode === "stop") await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(checked).toBeGreaterThan(20_000);
  const summary = new Map<string, { count: number; examples: string[] }>();
  for (const issue of issues) {
    const key = issue.replace(/^\d+:\d+:(?:continue|stop) /, "").replace(/@\d+-\d+/g, "");
    const group = summary.get(key) ?? { count: 0, examples: [] };
    group.count++; if (group.examples.length < 3) group.examples.push(issue);
    summary.set(key, group);
  }
  expect(Object.fromEntries(summary)).toEqual({});
}, 600_000);
