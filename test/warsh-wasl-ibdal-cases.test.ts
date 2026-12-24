import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotate } from "../src/engine.js";
import { annotateVerse } from "../src/verse.js";
import { isSakin, tokenize } from "../src/tokenizer.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { CORPUS_LINES } from "../src/corpus-data.js";
import { alignedTanzilWords } from "../src/riwayat/common/verse-alignment.js";
import { NAFI_ALIGNMENT_POLICY } from "../src/riwayat/warsh/aligned-farsh.js";
import { ALEF, HAMZA_FAMILY, HAMZAT_WASL, WAW, YEH } from "../src/chars.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
it.skipIf(!existsSync(path))("substitutes a sākin first radical after the preceding vowel in connection", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8")));
  const sites = [[2,282,15,"kasra"],[6,71,28,"fatha"],[7,76,8,"damma"],[9,49,3,"damma"],
    [10,15,10,"fatha"],[10,79,2,"damma"],[12,50,2,"damma"],[12,54,2,"damma"],
    [12,59,4,"fatha"],[20,63,3,"fatha"],[29,29,11,"damma"],[45,24,11,"damma"]] as const;
  for (const [s,a,index,vowel] of sites) {
    const initial = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const word = tokenize(initial.text,{profile:"kfgqpc"}).words[index]!;
    const replacement = word.letters[1]!;
    for (const mode of ["continue","stop","both"] as const) {
      const annotations = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,mode}).annotations;
      const ibdal = annotations.filter(x => x.rule === "ibdal-hamzah" && x.range[0] === replacement.start);
      const madd = annotations.filter(x => x.rule === "madd-tabii" && x.range[0] === replacement.start);
      expect(ibdal,`${s}:${a} ${mode}`).toHaveLength(1);
      expect(ibdal[0]?.derivation).toContain(vowel);
      expect(ibdal[0]?.citation.lines).toContain(214);
      expect(madd,`${s}:${a} ${mode}`).toHaveLength(1);
      expect(madd[0]?.counts).toBe(2);
    }
    // A stop on the preceding word makes the next word a fresh start.
    const fresh = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:index-1});
    expect(fresh.annotations.find(x => x.rule === "ibdal-hamzah" && x.range[0] === replacement.start)?.confidence,`${s}:${a} fresh ibdāl`).toBe("certain");
    expect(fresh.annotations.find(x => x.rule === "madd-badal" && x.range[0] === replacement.start && x.counts === 2)?.confidence,`${s}:${a} fresh badal`).toBe("certain");
    expect(fresh.annotations.some(x => x.rule === "madd-tabii" && x.range[0] === replacement.start),`${s}:${a} fresh`).toBe(false);
  }
  // This verse has no original first-radical hamzah after waṣl.
  const near = annotateVerse(1,1,{riwayah:WARSH_AZRAQ,corpus});
  expect(near.annotations.some(x => x.rule === "ibdal-hamzah")).toBe(false);
  // Al-Wāfī on 171–175 names uʾtumina, iʾti and īdhan, so the word is known
  // without an aligned original too.
  const sourceVerse=annotateVerse(2,282,{riwayah:WARSH_AZRAQ,corpus});
  const candidate=tokenize(sourceVerse.text,{profile:"kfgqpc"}).words[15]!;
  const raw=[...sourceVerse.text].slice(candidate.start,candidate.end).join("");
  const unaligned=annotate(raw,{riwayah:WARSH_AZRAQ,startFresh:true});
  expect(unaligned.find(x=>x.rule==="ibdal-hamzah")?.confidence).toBe("certain");
  expect(unaligned.find(x=>x.rule==="madd-badal")?.confidence).toBe("certain");
  // 174 fixes this badal to qaṣr even when ordinary badal is six.
  const isolated=annotate(raw,{riwayah:{...WARSH_AZRAQ,maddBadal:6},startFresh:true,mode:"stop"});
  expect(isolated.find(x=>x.rule==="madd-badal")).toMatchObject({counts:2,wajh:{options:["2 ḥarakāt"]}});
  const stopped=annotateVerse(2,282,{riwayah:WARSH_AZRAQ,corpus,stopAt:15});
  expect(stopped.annotations.filter(x=>x.rule.startsWith("madd-")&&x.range[0]===candidate.letters[1]!.start)
    .map(x=>[x.rule,x.counts])).toEqual([["madd-tabii",2]]);
});

it.skipIf(!existsSync(path))("drops the preceding word's final madd in connection and restores it at a stop", () => {
  const corpus = loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8")));
  for (const [s,a,index] of [[2,282,15],[6,71,28],[10,15,10],[29,29,11],[45,24,11]] as const) {
    const joined=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus});
    const previous=tokenize(joined.text,{profile:"kfgqpc"}).words[index-1]!;
    let vowel=previous.letters.at(-1)!;
    if (vowel.base === ALEF && previous.letters.at(-2)?.base === WAW) vowel=previous.letters.at(-2)!;
    const covers=(x:typeof joined.annotations[number]) =>
      (x.rule.startsWith("madd-") || x.rule === "dhawat-al-ya" || x.rule === "taqlil") && x.range[0] <= vowel.start && x.range[1] >= vowel.end;
    expect(joined.annotations.some(covers),`${s}:${a} connected`).toBe(false);
    const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:index-1});
    expect(stopped.annotations.some(covers),`${s}:${a} stopped`).toBe(true);
  }
  // Both bare article-bearing forms of this yāʾ-derived ending in the corpus.
  for (const [s,a,index] of [[6,71,27],[47,26,10]] as const) {
    const stopped=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus,stopAt:index});
    const word=tokenize(stopped.text,{profile:"kfgqpc"}).words[index]!;
    expect(stopped.annotations.some(x => x.rule === "dhawat-al-ya" && x.range[0]>=word.start && x.range[1]<=word.end)).toBe(true);
  }
});

it.skipIf(!existsSync(path))("finds every independently aligned waṣl plus sākin root hamzah", async () => {
  const rows: {sura_no:number;aya_no:number}[] = JSON.parse(readFileSync(path,"utf8"));
  const corpus = loadRiwayahCorpus(rows);
  const source = new Map(CORPUS_LINES.split("\n").filter(Boolean).map(line => {
    const first = line.indexOf("|"), second = line.indexOf("|",first+1);
    return [line.slice(0,second),line.slice(second+1)] as const;
  }));
  let sites = 0;
  const missing:string[] = [];
  for (const row of rows) {
    const {sura_no:s,aya_no:a} = row;
    const words = tokenize(corpus.get(s,a)!,{profile:"kfgqpc"}).words;
    const originals = alignedTanzilWords(corpus,source,s,a,NAFI_ALIGNMENT_POLICY);
    const candidates = words.flatMap(word => {
      const [alif, replacement, third] = word.letters, original = originals?.[word.index]?.letters;
      return alif?.base === ALEF && !!replacement && [YEH,WAW].includes(replacement.base) && isSakin(replacement) &&
        original?.[0]?.base === HAMZAT_WASL && !!original[1] && HAMZA_FAMILY.has(original[1].base) &&
        isSakin(original[1]) && original[2]?.base === third?.base ? [replacement.start] : [];
    });
    if (!candidates.length) continue;
    const annotations = annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus}).annotations;
    for (const offset of candidates) {
      sites++;
      if (!annotations.some(x => x.rule === "ibdal-hamzah" && x.range[0] === offset && x.derivation.includes("in connection")) ||
          !annotations.some(x => x.rule === "madd-tabii" && x.range[0] === offset && x.counts === 2)) missing.push(`${s}:${a}@${offset}`);
    }
    if (sites % 50 === 0) await new Promise<void>(resolve => setImmediate(resolve));
  }
  expect(sites).toBe(16);
  expect(missing).toEqual([]);
},180_000);
