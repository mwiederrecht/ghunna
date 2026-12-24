import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
describe("nakhluqkum",()=>{
 it("exposes complete and partial merging of qāf with kāf",()=>{
  const text="نَخْلُقكُّم",base=annotate(text,{riwayah:WARSH_AZRAQ}).find(a=>a.rule==="idgham-riwayah")!;
  expect(base.idghamFamily).toBe("mutaqaribayn");expect(base.wajh).toEqual({selected:"complete",options:["complete","partial"]});
  const partial=annotate(text,{riwayah:{...WARSH_AZRAQ,nakhluqkum:"partial"}}).find(a=>a.rule==="idgham-riwayah")!;
  expect(partial.wajh?.selected).toBe("partial");expect(partial.derivation).toContain("istiʿlāʾ");
  expect(annotate("نَخْلُقُهُ",{riwayah:WARSH_AZRAQ}).some(a=>a.rule==="idgham-riwayah")).toBe(false); // no following kāf
  expect(()=>annotate(text,{riwayah:{...WARSH_AZRAQ,nakhluqkum:"bad" as "complete"}})).toThrow(RangeError);
 });
});
