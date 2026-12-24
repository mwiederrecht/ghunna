import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
describe.skipIf(!corpus)("aligned first-radical hamzah", () => {
  it("recognizes prefixed forms and a written dagger alif", () => {
    for (const [s,a,index] of [[2,187,9],[4,6,26],[4,101,10],[7,32,7],[7,80,1],[12,36,22]] as const) {
      const v = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const w = tokenize(v.text,{profile:"kfgqpc"}).words[index]!;
      expect(v.annotations.some(x=>x.rule==="ibdal-hamzah" && x.range[0]>=w.start && x.range[1]<=w.end)).toBe(true);
    }
  });
  it("does not change the first-radical hamzah of maʾwā", () => {
    const v=annotateVerse(3,151,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const w=tokenize(v.text,{profile:"kfgqpc"}).words.find(x=>[...v.text].slice(x.start,x.end).join("").includes("مَأْو"));
    expect(w).toBeDefined();
    expect(v.annotations.some(x=>x.rule==="ibdal-hamzah" && x.range[0]>=w!.start && x.range[1]<=w!.end)).toBe(false);
  });
  it("covers wāw replacement after ḍammah with pronoun and article prefixes", () => {
    for (const [s,a,index] of [[3,72,12],[4,151,11],[4,161,16],[4,161,23],[9,59,10]] as const) {
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const w=tokenize(v.text,{profile:"kfgqpc"}).words[index]!;
      expect(v.annotations.some(x=>x.rule==="ibdal-hamzah" && x.range[0]>=w.start && x.range[1]<=w.end)).toBe(true);
    }
  });
  it("recognizes imperative, participle and suffixed verb spellings across aligned yāʾ shapes", () => {
    for (const [s,a,index] of [[12,66,9],[15,24,6],[20,46,0],[27,21,6],[39,61,3]] as const) {
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const w=tokenize(v.text,{profile:"kfgqpc"}).words[index]!;
      expect(v.annotations.some(x=>x.rule==="ibdal-hamzah" && x.range[0]>=w.start && x.range[1]<=w.end),`${s}:${a}`).toBe(true);
    }
    // The open hamzah of li-ahaba is not a sākin first radical.
    const v=annotateVerse(19,18,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const w=tokenize(v.text,{profile:"kfgqpc"}).words[5]!;
    expect(v.annotations.some(x=>x.rule==="ibdal-hamzah" && x.range[0]>=w.start && x.range[1]<=w.end && x.citation.lines.includes(214))).toBe(false);
    expect(v.annotations.some(x=>x.rule==="ibdal-hamzah" && x.range[0]>=w.start && x.range[1]<=w.end && x.citation.lines.includes(862))).toBe(true);
  });
  it("identifies the separately transmitted minsaʾatah and sāla readings",()=>{
    for (const [s,a,line] of [[34,14,977],[70,1,1081]] as const) {
      const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      expect(v.annotations.some(x=>x.rule==="ibdal-hamzah"&&x.citation.lines.includes(line))).toBe(true);
    }
    // Li-ahaba has its own farsh reading; it is not either of these two.
    const near=annotateVerse(19,18,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    expect(near.annotations.some(x=>x.rule==="ibdal-hamzah"&&x.citation.lines.some(n=>n===977||n===1081))).toBe(false);
  });
});
