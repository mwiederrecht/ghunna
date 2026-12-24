import { existsSync,readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";
const path="vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus=existsSync(path)?loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))):undefined;
it.skipIf(!corpus)("confirms article naql only when the aligned source has a matching transferred vowel",()=>{
  for(const [s,a,offset] of [[2,3,78],[2,7,69],[2,10,44],[2,24,107]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const ann=v.annotations.find(x=>x.rule==="naql"&&x.range[0]===offset);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toContain(226);
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=offset&&offset<w.end)!;
    if(word.index>0){
      const fresh=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:word.index-1});
      const next=fresh.annotations.find(x=>x.rule==="naql"&&x.range[0]===offset);
      expect(next?.confidence).toBe("certain");
      // A prefixed article is not itself the next word's fresh start.
      if(word.letters[0]?.start===offset-3)expect(next?.wajh?.options).toEqual(["hamzat-wasl","lam"]);
    }
  }
  const ordinary=annotateVerse(1,1,{riwayah:WARSH_AZRAQ,corpus:corpus!});
  expect(ordinary.annotations.some(x=>x.rule==="naql"&&x.range[0]===3)).toBe(false); // no following source hamzah
  const raw=annotate("اِ۬لَارْضِ",{riwayah:WARSH_AZRAQ});
  expect(raw.find(x=>x.rule==="naql")?.confidence).toBe("flagged"); // no aligned source was supplied
});
it.skipIf(!corpus)("uses the explicitly named al-ākhirah reading even without an aligned source",()=>{
  for(const [s,a] of [[3,145],[6,93],[6,114],[16,22]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.letters.map(l=>String.fromCodePoint(l.base)).join("").endsWith("الاخرة"))!;
    expect(word).toBeDefined();
    const lam=word.letters.find((l,i)=>l.base===0x644&&word.letters[i+1]?.base===0x627)!;
    const ann=v.annotations.find(x=>x.rule==="naql"&&x.range[0]===lam.start);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    expect(ann?.citation.lines).toEqual([226,233]);
  }
  const named=annotate("اَ۬لَاخِرَةِ",{riwayah:WARSH_AZRAQ});
  expect(named.find(x=>x.rule==="naql")?.confidence).toBe("certain");
  const near=annotate("اُ۬لَايَٰتِ",{riwayah:WARSH_AZRAQ});
  expect(near.find(x=>x.rule==="naql")?.confidence).toBe("flagged"); // another lexeme, not the named form
});
it.skipIf(!corpus)("uses either source alignment or the named nufaṣṣilu al-āyāt fallback",()=>{
  const source = new Map<string,string>();
  for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
    const [s,a,text] = line.split("|"); if (s && a && text) source.set(`${s}|${a}`,text);
  }
  for(const [s,a] of [[6,56],[7,30],[7,174],[10,5],[10,24],[30,27]] as const){
    const v=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const words=tokenize(v.text,{profile:"kfgqpc"}).words;
    const word=words.find((w,i)=>i>0&&words[i-1]!.letters.map(l=>String.fromCodePoint(l.base)).join("")==="نفصل"&&
      w.letters.filter(l=>l.base!==0x670).map(l=>String.fromCodePoint(l.base)).join("")==="الايت")!;
    expect(word).toBeDefined();
    const lam=word.letters[1]!;
    const ann=v.annotations.find(x=>x.rule==="naql"&&x.range[0]===lam.start);
    expect(ann?.confidence,`${s}:${a}`).toBe("certain");
    if(s===10&&a===5) {
      // The merged alignment now finds the source noun here. Its original
      // article lām is sākin and its following qaṭʿ hamzah has fatḥah;
      // Shāṭibiyyah 226 directly establishes the connected transfer.
      const aligned=alignedTanzilWords(corpus!,source,s,a,NAFI_ALIGNMENT_POLICY)![word.index]!;
      expect(aligned.letters.slice(0,3).map(l=>[l.base,l.vowel,!!l.sukun])).toEqual([
        [0x0671,null,false],[0x0644,null,true],[0x0621,"fatha",false],
      ]);
      expect(lam.vowel).toBe("fatha");
      expect(ann?.citation.lines).toEqual([226]);
    }
    const fresh=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!,stopAt:word.index-1});
    expect(fresh.annotations.find(x=>x.rule==="naql"&&x.range[0]===lam.start)?.wajh?.options).toEqual(["hamzat-wasl","lam"]);
  }
  const named=annotate("نُفَصِّلُ اُ۬لَايَٰتِ",{riwayah:WARSH_AZRAQ});
  expect(named.find(x=>x.rule==="naql")?.confidence).toBe("certain");
  expect(named.find(x=>x.rule==="naql")?.citation.lines).toEqual([226,233,742]);
  const near=annotate("اُ۬لَايَٰتِ",{riwayah:WARSH_AZRAQ});
  expect(near.find(x=>x.rule==="naql")?.confidence).toBe("flagged"); // missing the cited preceding verb
});
