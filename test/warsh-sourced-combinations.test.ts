import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { warshChoices } from "../src/riwayat/warsh/tahrirat.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { tokenize } from "../src/tokenizer.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path, "utf8"))) : undefined;
describe("combinations in al-Qāḍī, al-Budūr al-zāhirah", () => {
  it.skipIf(!corpus)("does not replace a remote badal's source when the stop removes no option",()=>{
    // Al-Qāḍī permits all earlier badal lengths with six-count ʿāriḍ;
    // at the default six-count stop this pairing adds no restriction.
    const connected=annotateVerse(2,7,{corpus:corpus!,riwayah:WARSH_AZRAQ});
    const stopped=annotateVerse(2,7,{corpus:corpus!,riwayah:WARSH_AZRAQ,stopAt:5});
    const badal=connected.annotations.find(a=>a.rule==='madd-badal'&&a.range[0]===32)!;
    expect(badal.wajh?.options).toEqual(['4 ḥarakāt','6 ḥarakāt']);
    expect(stopped.annotations.find(a=>a.rule==='madd-badal'&&a.range[0]===32)).toEqual(badal);
  });
  it("enforces his badal, dhawāt and līn table by default", () => {
    expect(() => warshChoices({ ...WARSH_AZRAQ, maddBadal: 2, dhawatAlYa: "taqlil" })).toThrow(/al-Qāḍī|al-Budūr/);
    expect(() => warshChoices({ ...WARSH_AZRAQ, maddBadal: 4, dhawatAlYa: "taqlil", maddLinMahmuz: 6 })).toThrow(/al-Qāḍī|al-Budūr/);
  });
  it.skipIf(!corpus)("uses the same four badal–yāʾ pairings in both orders",()=>{
    // Al-Qāḍī, al-Budūr, al-Baqarah on li-Ādam … abā and fatalaqqā Ādam.
    for(const [maddBadal,dhawatAlYa] of [[2,"fath"],[4,"taqlil"],[6,"fath"],[6,"taqlil"]] as const)
      for(const [ayah,badalFirst] of [[33,true],[36,false]] as const){
        const riwayah={...WARSH_AZRAQ,maddBadal,dhawatAlYa};
        const result=annotateVerse(2,ayah,{riwayah,corpus:corpus!});
        const badal=result.annotations.filter(x=>x.rule==="madd-badal"&&x.counts===maddBadal);
        const ya=result.annotations.filter(x=>x.rule==="dhawat-al-ya"&&x.wajh?.selected===dhawatAlYa);
        expect(badal.some(b=>ya.some(y=>badalFirst?b.range[0]<y.range[0]:y.range[0]<b.range[0])),`2:${ayah}`).toBe(true);
      }
  });
  it("gives five combinations for badal, sawʾāt and dhawāt",()=>{
    // Al-Qāḍī, al-Budūr, al-Aʿrāf on yā banī Ādam; al-Ṣafāqusī,
    // Ghayth al-nafʿ, al-Aʿrāf, lists these five explicitly.
    const accepted:string[]=[];
    for(const badal of [2,4,6] as const)for(const dhawat of ["fath","taqlil"] as const)for(const sawat of ["qasr","tawassut"] as const){
      try{warshChoices({...WARSH_AZRAQ,maddBadal:badal,dhawatAlYa:dhawat,sawatLin:sawat});accepted.push(`${badal}:${dhawat}:${sawat}`);}catch{/* Not in the sourced five. */}
    }
    expect(accepted).toEqual(["2:fath:qasr","4:taqlil:qasr","4:taqlil:tawassut","6:fath:qasr","6:taqlil:qasr"]);
  });
  it.skipIf(!corpus)("equalizes two connected badals, including one changed by naql",()=>{
    // Al-Qāḍī, al-Budūr, al-Baqarah pp. 20–21, āmannā … al-ākhir.
    for(const maddBadal of [2,4,6] as const){
      const riwayah={...WARSH_AZRAQ,maddBadal,dhawatAlYa:maddBadal===2?"fath" as const:"taqlil" as const};
      // The supplied Warsh corpus numbers this passage 2:7.
      const result=annotateVerse(2,7,{riwayah,corpus:corpus!});
      const badals=result.annotations.filter(x=>x.rule==="madd-badal"&&!x.waqfDependent);
      expect(badals.length).toBeGreaterThanOrEqual(2);
      expect(badals.every(x=>x.counts===maddBadal)).toBe(true);
      expect(badals.some(x=>x.citation.lines.includes(226))).toBe(true);
    }
  });
  it.skipIf(!corpus)("permits the independently transmitted al-jār and jabbārīn practice",()=>{
    // Al-Qāḍī, al-Budūr, al-Nisāʾ on 4:36 and al-Māʾidah on 5:24;
    // al-Ṣafāqusī, Ghayth al-nafʿ, al-Nisāʾ p. 169.
    for(const [s,a] of [[4,36],[5,24]] as const)
      for(const dhawatAlYa of ["fath","taqlil"] as const)
        for(const jarJabbar of ["fath","taqlil"] as const)for(const maddLinMahmuz of [4,6] as const){
          const riwayah={...WARSH_AZRAQ,maddBadal:6 as const,dhawatAlYa,jarJabbar,maddLinMahmuz};
          const result=annotateVerse(s,a,{riwayah,corpus:corpus!});
          const readings=result.annotations.filter(x=>x.citation.lines.includes(325)&&x.wajh?.selected===jarJabbar);
          expect(readings.length,`${s}:${a} ${dhawatAlYa} ${jarJabbar}`).toBe(s===4?2:1);
        }
  });
  it.skipIf(!corpus)("rejects medium badal with light rāʾ where both occur in one joined passage", () => {
    const riwayah = { ...WARSH_AZRAQ, raTanwinFath: "tarqiq" as const };
    for (const [s, a] of [[2,199],[20,97],[21,48],[33,41]] as const)
      expect(() => annotateVerse(s,a,{riwayah,corpus:corpus!}), `${s}:${a}`).toThrow(/al-Qāḍī|al-Budūr/);
  });
  it.skipIf(!corpus)("filters each side of the dhikran pairing without limiting an isolated word", () => {
    const base=annotateVerse(20,97,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const ra=base.annotations.find(x=>x.rule==="ra-tafkhim"&&x.citation.lines.includes(346));
    expect(ra?.wajh?.options).toEqual(["tafkhim"]);
    const light={...WARSH_AZRAQ,maddBadal:6 as const,raTanwinFath:"tarqiq" as const};
    const reading=annotateVerse(20,97,{riwayah:light,corpus:corpus!});
    const badal=reading.annotations.find(x=>x.rule==="madd-badal"&&x.range[0]<98);
    expect(badal?.wajh?.options).toEqual(["6 ḥarakāt"]);
    expect(reading.annotations.find(x=>x.rule==="ra-tarqiq"&&x.citation.lines.includes(346))?.wajh?.options).toEqual(["tafkhim","tarqiq"]);
    expect(()=>annotateVerse(20,97,{riwayah:{...WARSH_AZRAQ,raTanwinFath:"tarqiq"},corpus:corpus!,stopAt:9})).not.toThrow();
  });
  it.skipIf(!corpus)("rejects an ʿāriḍ shorter than an earlier badal in the same joined verse", () => {
    const riwayah = { ...WARSH_AZRAQ, maddBadal: 6 as const, maddArid: 4 as const };
    for (const [s, a] of [[13,30],[9,65],[30,9],[46,25]] as const)
      expect(() => annotateVerse(s,a,{riwayah,corpus:corpus!,mode:"stop"}), `${s}:${a}`).toThrow(/al-Qāḍī|al-Budūr/);
  });
  it.skipIf(!corpus)("filters the stopped length and records the contrary 2:30 transmission",()=>{
    const riwayah={...WARSH_AZRAQ,maddBadal:6 as const,maddArid:6 as const};
    const stop=annotateVerse(13,30,{riwayah,corpus:corpus!,mode:"stop"});
    expect(stop.annotations.find(x=>x.rule==="madd-arid-lissukun")?.wajh?.options).toEqual(["6 ḥarakāt"]);
    const disputed={...riwayah,maddArid:4 as const};
    expect(()=>annotateVerse(2,30,{riwayah:disputed,corpus:corpus!,mode:"stop"})).toThrow(/al-Ṣafāqusī/);
    const alternative=annotateVerse(2,30,{riwayah:{...disputed,stricterTahrirat:false},corpus:corpus!,mode:"stop"});
    const arid=alternative.annotations.find(x=>x.rule==="madd-arid-lissukun");
    expect(arid?.confidence).toBe("flagged");
    expect(arid?.tahrirat).toContain("al-Ṣafāqusī");
  });
  it.skipIf(!corpus)("applies al-Qāḍī's connected āl-āna pairing and keeps other selections fixed",()=>{
    for(const ayah of [51,91]){
      const short={...WARSH_AZRAQ,alanIbdalLength:2 as const};
      const v=annotateVerse(10,ayah,{riwayah:short,corpus:corpus!});
      const second=v.annotations.find(x=>x.rule==="madd-badal"&&x.citation.lines.includes(193));
      expect(second?.wajh?.options).toEqual(["qasr-only: 2 ḥarakāt"]);
      expect(()=>annotateVerse(10,ayah,{riwayah:{...short,alanBadal:"three-lengths"},corpus:corpus!})).toThrow(/al-Qāḍī|al-Budūr/);
      const long={...short,alanIbdalLength:6 as const,alanBadal:"three-lengths" as const};
      const accepted=annotateVerse(10,ayah,{riwayah:long,corpus:corpus!});
      const first=accepted.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.citation.lines.includes(193));
      expect(first?.wajh?.options).toEqual(["ibdal-4","ibdal-6","tashil"]);
      expect(accepted.annotations.find(x=>x.rule==="madd-badal"&&x.citation.lines.includes(193))?.wajh?.options)
        .toEqual(["qasr-only: 2 ḥarakāt","three-lengths: 4 ḥarakāt"]);
      const word=tokenize(v.text,{profile:"kfgqpc"}).words.find(w=>w.start<=second!.range[0]&&second!.range[0]<w.end)!;
      const stopped=annotateVerse(10,ayah,{riwayah:{...short,alanBadal:"three-lengths",maddArid:2},corpus:corpus!,stopAt:word.index});
      const arid=stopped.annotations.find(x=>x.rule==="madd-arid-lissukun"&&word.start<=x.range[0]&&x.range[0]<word.end);
      expect(arid?.wajh?.options).toEqual(["2 ḥarakāt","4 ḥarakāt","6 ḥarakāt"]);
    }
  });
  it.skipIf(!corpus)("applies al-Ṣafāqusī's four-count first-alif combinations",()=>{
    // Ghayth al-nafʿ, Yūnus pp. 293–296; al-Nashr I:357–358.
    const medium={...WARSH_AZRAQ,alanIbdalLength:4 as const};
    for (const alanBadal of ["qasr-only","three-lengths"] as const) {
      const v=annotateVerse(10,51,{riwayah:{...medium,alanBadal},corpus:corpus!});
      const first=v.annotations.find(x=>x.rule==="hamzatayn-kalima"&&x.citation.lines.includes(193));
      expect(first?.wajh?.selected).toBe("ibdal-4");
      expect(first?.counts).toBe(4);
    }
    expect(()=>annotateVerse(10,91,{riwayah:{...medium,maddBadal:6,alanBadal:"three-lengths"},corpus:corpus!})).toThrow(/Ghayth|Nashr/);
    expect(()=>annotateVerse(10,51,{riwayah:{...medium,maddBadal:2,dhawatAlYa:"fath"},corpus:corpus!})).toThrow(/Ghayth/);
  });
  it.skipIf(!corpus)("lists jāʾa āli options with the selected global badal fixed",()=>{
    for(const [s,a] of [[15,61],[54,41]] as const){
      const result=annotateVerse(s,a,{riwayah:WARSH_AZRAQ,corpus:corpus!});
      const reading=result.annotations.find(x=>x.rule==="hamzatayn-kalimatayn"&&x.citation.lines.includes(206));
      expect(reading?.wajh?.options).toEqual(["tashil-4","ibdal-2","ibdal-6"]);
    }
  });
  it.skipIf(!corpus)("filters an āl-āna alternative against a later short ʿāriḍ",()=>{
    const riwayah={...WARSH_AZRAQ,alanIbdalLength:6 as const,maddArid:2 as const};
    const result=annotateVerse(10,91,{riwayah,corpus:corpus!,mode:"stop"});
    const badal=result.annotations.find(x=>x.rule==="madd-badal"&&x.citation.lines.includes(193));
    expect(badal?.wajh?.options).toEqual(["qasr-only: 2 ḥarakāt"]);
  });
  it.skipIf(!corpus)("emits only one badal reading on interrogative āl-āna",()=>{
    const result=annotateVerse(10,91,{riwayah:WARSH_AZRAQ,corpus:corpus!});
    const special=result.annotations.find(x=>x.rule==="madd-badal"&&x.citation.lines.includes(193))!;
    const word=tokenize(result.text,{profile:"kfgqpc"}).words.find(w=>w.start<=special.range[0]&&special.range[0]<w.end)!;
    const badals=result.annotations.filter(x=>x.rule==="madd-badal"&&word.start<=x.range[0]&&x.range[0]<word.end);
    // The interrogative rule governs the first alif; the second has one badal.
    expect(badals.map(x=>x.counts)).toEqual([2]);
  });
  it.skipIf(!corpus)("does not retain the connected second-alif badal at a stop on āl-āna",()=>{
    const riwayah={...WARSH_AZRAQ,alanBadal:"three-lengths" as const,maddArid:2 as const};
    const result=annotateVerse(10,91,{riwayah,corpus:corpus!,stopAt:0});
    expect(result.annotations.some(x=>x.rule==="madd-badal"&&x.citation.lines.includes(193))).toBe(false);
  });
});
