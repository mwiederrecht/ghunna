import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import { REVIEWED_SPANS, type SpanRef } from "../src/riwayat/abu-amr/reviewed-spans.js";
import { SELECTED_FARSH } from "../src/riwayat/abu-amr/selected-farsh.js";

const paths = ["vendor/riwayat/kfgqpc/doori/DooriData_v09.json", "vendor/riwayat/kfgqpc/soosi/SoosiData09.json", "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
type Row = { sura_no?: number; sora?: number; aya_no: number; aya_text: string };
const key = (word: string) => word.normalize("NFD").replace(/\p{M}/gu, "").replace(/ٱ/gu, "ا").replace(/ى/gu, "ي").replace(/[ـ\u06e5\u06e6]/gu, "");

it.skipIf(paths.some(path => !existsSync(path)))("checks source-reviewed one-to-many spans in all three editions", () => {
  const editions = paths.map(path => JSON.parse(readFileSync(path, "utf8")) as Row[]);
  function joined(edition: number, refs: readonly SpanRef[]): string {
    return refs.map(([surah, ayah, index]) => {
      const row = editions[edition]!.find(r => (r.sura_no ?? r.sora) === surah && r.aya_no === ayah);
      expect(row).toBeDefined();
      const words = row!.aya_text.trim().split(/\s+/u).filter(w => /[\u0621-\u064a]/u.test(w));
      expect(words[index]).toBeDefined();
      return key(words[index]!);
    }).join("");
  }
  expect(REVIEWED_SPANS).toHaveLength(6);
  for (const site of REVIEWED_SPANS) {
    const entry = SELECTED_FARSH.find(item => item.id === site.farshId);
    expect(entry, site.id).toBeDefined();
    expect(entry!.lines).toContain(site.lines[0]);
    const d = joined(0, site.duri), s = joined(1, site.susi), h = joined(2, site.hafs);
    expect(s, site.id).toBe(d);
    if (site.analysis === "same-joined-spelling") expect(d, site.id).toBe(h);
    else if (site.analysis === "nun-lam") expect(d.replace(/نل/gu, "ل"), site.id).toBe(h.replace(/نل/gu, "ل"));
    else expect([d, h], site.id).toEqual(["وان", "اوان"]);
  }
  if (process.env.ABU_AMR_WRITE_SPANS_AUDIT === "1") writeFileSync("src/riwayat/abu-amr/reviewed-spans-audit.json", JSON.stringify({
    status: "Source-selected spans with edition-specific word indices; a checked correspondence does not establish a complete word-by-word reading analysis.",
    spans: REVIEWED_SPANS,
  }) + "\n");
});
