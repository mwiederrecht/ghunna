import { expect,it } from "vitest";
import { annotate } from "../src/engine.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateWarshVerse } from "../src/riwayat/warsh/verse.js";
import type { RiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it("reuses only the current Warsh verse while preserving all mode results",()=>{
  const previous=String.fromCodePoint(0x628,0x650,0x20,0x62a,0x64e);
  const first=String.fromCodePoint(0x645,0x650,0x646,0x652,0x20,0x628,0x64e);
  const second=String.fromCodePoint(0x645,0x650,0x646,0x652,0x20,0x62a,0x64e);
  let current=first, prior=previous;
  const corpus:RiwayahCorpus={size:2,get:(s,a)=>s===1&&a===1?prior:s===1&&a===2?current:undefined};
  const modes=[{mode:"continue" as const},{mode:"stop" as const},{mode:"both" as const},{stopAt:0},{startFresh:true}];
  const check=()=>{for(const mode of modes){
    const v=annotateWarshVerse(1,2,current,WARSH_AZRAQ,{corpus,...mode},new Map());
    expect(v.text).toBe(current);
    expect(v.annotations).toEqual(annotate(current,{riwayah:WARSH_AZRAQ,verseRef:{surah:1,ayah:2},precedingText:prior,saktAfterWord:[],...mode}));
  }};
  check();
  current=second; // A caller-provided corpus may change its text.
  check();
  prior=first; // Its preceding context can change independently.
  check();
});
