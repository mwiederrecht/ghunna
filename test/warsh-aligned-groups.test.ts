import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { annotate } from "../src/engine.js";
import { alignedTanzilGroups, alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";
import { alignedSakinIbdal } from "../src/riwayat/warsh/aligned-ibdal.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("uses the spelling group to recover the original hamzah in yuʾdhī", () => {
  // Al-Wāfī on 214–215: the sākin first radical is changed after ḍammah.
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
  const source = new Map<string,string>();
  for (const line of readFileSync("vendor/quran-uthmani-current.txt", "utf8").split("\n")) {
    const [s,a,text] = line.split("|"); if (s && a && text) source.set(`${s}|${a}`,text);
  }
  const groups = alignedTanzilGroups(corpus,source,33,53,NAFI_ALIGNMENT_POLICY)!;
  const words = alignedTanzilWords(corpus,source,33,53,NAFI_ALIGNMENT_POLICY)!;
  const group = groups.find(g=>g.target.some(w=>w.index===29))!;
  expect(group.kind).toBe("orthographic");
  expect(words[29]).toBeUndefined();
  const verse = tokenize(corpus.get(33,53)!,{profile:"kfgqpc"});
  const options = { riwayah: WARSH_AZRAQ, verseRef:{surah:33,ayah:53}, alignedSourceWords:words };
  const at = verse.words[29]!.letters[1]!.start;
  expect(alignedSakinIbdal(verse,options,[]).some(a=>a.range[0]===at)).toBe(false);
  for (const omitted of [0,1,2,3]) {
    const withoutPair = groups.map(g=>g.letterPairs ? {...g,letterPairs:g.letterPairs.filter(([tw,tl])=>tw!==0 || tl!==omitted)} : g);
    expect(alignedSakinIbdal(verse,{...options,alignedSourceGroups:withoutPair},[]).some(a=>a.range[0]===at)).toBe(false);
  }
  const recovered = alignedSakinIbdal(verse,{...options,alignedSourceGroups:groups},[]).filter(a=>a.range[0]===at);
  expect(recovered).toHaveLength(1);
  expect(recovered[0]!.citation.lines).toEqual([214,215]);
  const output = annotateVerse(33,53,{corpus,riwayah:WARSH_AZRAQ}).annotations.filter(a=>a.rule==="ibdal-hamzah"&&a.range[0]===at);
  expect(output).toHaveLength(1);
  expect(output[0]!.derivation).toContain("aligned original");
  const poisoned = groups.map(g=>({...g,source:g.source.map(item=>({...item,word:{...item.word,
    letters:item.word.letters.map(letter=>({...letter,silent:"always" as const,ortho:[0x06df],hints:[0x06df,0x06e2]}))}}))}));
  const text = corpus.get(33,53)!;
  expect(annotate(text,{...options,alignedSourceGroups:poisoned})).toEqual(annotate(text,{...options,alignedSourceGroups:groups}));
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))("keeps the separately sourced ibdāl readings when positional comparison is unavailable", () => {
  const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
  // Al-Wāfī on 611–612 and 1041 establishes nūn versus Ḥafṣ's yāʾ;
  // 214–215 gives the substitution. On 224 he names al-nasīʾ itself.
  for(const [s,a,offset,lines] of [[4,151,111,[214,215]],[48,10,206,[214,215]],[9,37,19,[224]]] as const){
    const reading=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ}).annotations.find(x=>x.rule==="ibdal-hamzah"&&x.range[0]===offset);
    expect(reading,`${s}:${a}@${offset}`).toBeDefined();
    for(const line of lines)expect(reading!.citation.lines,`${s}:${a}`).toContain(line);
    expect(reading!.confidence).toBe("certain");
  }
  // 1114 settles the wāw. Al-Wāfī on 220 only discusses the two
  // possible roots here, in explaining al-Sūsī's reading.
  for (const [s,a,offset] of [[90,20,20],[104,8,22]] as const) {
    const annotations=annotateVerse(s,a,{corpus,riwayah:WARSH_AZRAQ}).annotations;
    const analysis=annotations.find(x=>x.rule==="ibdal-hamzah"&&x.range[0]===offset);
    expect(analysis?.citation.lines).toContain(1114);
    expect(analysis?.confidence).toBe("flagged");
    expect(annotations.find(x=>x.rule==="madd-tabii"&&x.range[0]===offset)).toMatchObject({ counts:2,confidence:"certain" });
  }
  // A different five-letter word at the same index has no such ruling.
  const different=tokenize("فِي مَا مُوسِرَةٌ",{profile:"kfgqpc"});
  expect(alignedSakinIbdal(different,{riwayah:WARSH_AZRAQ,verseRef:{surah:90,ayah:20}},[])).toEqual([]);
});
