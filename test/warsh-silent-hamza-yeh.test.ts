import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("labels the written yāʾ seat after the still-sounding kasrah hamzah",()=>{
  // Al-Nashr I:451 explicitly describes the four spellings and the hamzah
  // on a yāʾ seat after an alif; it does not describe a second yāʾ sound.
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
  for(const [surah,ayah,index] of [[10,15,23],[16,90,5],[20,128,13],[42,48,10]] as const){
    const text=corpus.get(surah,ayah)!,word=tokenize(text,{profile:"kfgqpc"}).words[index]!;
    const ya=word.letters.at(-1)!,hamza=word.letters.at(-2)!;
    expect([hamza.base,hamza.vowel,ya.base,ya.sukun]).toEqual([0x621,"kasra",0x64a,true]);
    for(const mode of ["continue","stop","both","word-stop"] as const){
      const annotations=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ,
        ...(mode==="word-stop"?{stopAt:index}:{mode})}).annotations;
      const silent=annotations.filter(a=>a.rule==="silent"&&a.range[0]===ya.start);
      expect(silent,`${surah}:${ayah}:${mode}`).toHaveLength(1);
      expect(silent[0]!.derivation).toContain("al-Nashr");
      expect(annotations.some(a=>a.rule==="silent"&&a.range[0]===hamza.start)).toBe(false);
      expect(annotations.some(a=>a.rule.startsWith("madd-")&&a.range[0]===ya.start)).toBe(false);
    }
  }
});
