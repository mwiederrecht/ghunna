import { describe, expect, it } from "vitest";
import { annotate } from "../src/engine.js";
import { tokenize } from "../src/tokenizer.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
const opts = { riwayah: WARSH_AZRAQ };
function silentFirstWaw(text: string) {
  const word = tokenize(text,{profile:"kfgqpc"}).words[0]!;
  const waw = word.letters.find(l => l.base === 0x0648 && l.sukun)!;
  return annotate(text,opts).some(a=>a.rule==="silent"&&a.range[0]===waw.start);
}
describe("the orthographic wāw of ulū and related words", () => {
  it("marks the first wāw as silent in the transmitted forms", () => {
    for (const text of ["أُوْلُواْ", "أُوْلِے", "أُوْلَٰتُ", "أُوْلَٰٓئِكَ"]) expect(silentFirstWaw(text)).toBe(true);
  });
  it("keeps the original long wāw of al-ūlā", () => {
    expect(silentFirstWaw("اَ۬لُّاول۪ىٰ")).toBe(false); // al-ūlā is a different lexical form
    expect(silentFirstWaw("أَوْلِيَآئِكُم")).toBe(false); // awliyāʾ begins with pronounced līn wāw
  });
});

it("recognizes the extra alif in standalone aḏbaḥ while retaining a normal hamzah",()=>{
  const text="لَأَاْذْبَحَنَّهُۥ";
  const word=tokenize(text,{profile:"kfgqpc"}).words[0]!;
  const alif=word.letters.find((l,i)=>i>0&&l.base===0x0627&&word.letters[i-1]?.base===0x0623)!;
  expect(annotate(text,opts).find(a=>a.rule==="silent"&&a.range[0]===alif.start)?.confidence).toBe("certain");
  expect(annotate("لَأَذْبَحَنَّهُۥ",opts).some(a=>a.rule==="silent")).toBe(false); // no additional alif
});
