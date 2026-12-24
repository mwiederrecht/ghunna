import { existsSync, readFileSync } from "node:fs";
import { expect,it } from "vitest";
import { tokenize } from "../src/tokenizer.js";
import { alignmentLedger,compareHafsSources } from "../tools/riwayat/alignment-ledger.js";
import { weakAlignmentAudit } from "../tools/riwayat/weak-alignment-audit.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";

it("uses source-only signs to explain Ḥafṣ spelling conventions",()=>{
  const t=(s:string)=>tokenize(s).words[0]!,k=(s:string)=>tokenize(s,{profile:"kfgqpc"}).words[0]!;
  expect(compareHafsSources(t("يَأْتِي"),k("يَأْتِي"),false)).toBe("exact");
  expect(compareHafsSources(t("طَيْرًا"),k("طَيْرَۢا"),true)).toBe("iqlab-sign");
  expect(compareHafsSources(t("طَيْرًا"),k("طَيْرَۢا"),false)).toBe("different"); // No following bāʾ.
  expect(compareHafsSources(t("لَءَاتَوْهَا"),k("لَأٓتَوْهَا"),false)).toBe("maddah-sign");
  expect(compareHafsSources(t("لَءَاتَوْهَا"),k("لَأَتَوْهَا"),false)).toBe("different"); // No source maddah.
  expect(compareHafsSources(t("بِأَنَّ"),k("بِاَنَّ"),false)).toBe("different"); // Qaṭʿ is not a vowelled bare alif.
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "compares anchored Warsh and Tanzil words in both modes without hiding unclassified differences",async()=>{
    const result=await alignmentLedger();
    expect(result.compared).toBeGreaterThan(150_000);
    expect(result.compared % 2).toBe(0);
    expect(result.unaligned).toBeGreaterThanOrEqual(0);
    if(existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")){
      expect(result.weakSource.available).toBe(true);
      // The additional conservatively anchored words agree in both source
      // editions; neither a changed spelling nor an unavailable source is hidden.
      // The two āl-āna words each contribute a continuation and stop row:
      // the corrected first alif is no longer counted as ordinary badal.
      // Five previously missing natural alifs now agree in each mode; two
      // other words gain that alif in addition to ṣilah or ibdāl evidence.
      // The resulting net change is -6 exact weak rows (al-Wāfī 168–170,
      // 291–294; mīm ṣilah 112 and sākin-hamzah ibdāl 214–215).
      expect(result.weakSource.counts).toEqual({exact:1291,"iqlab-sign":4,"maddah-sign":2,"both-signs":0,different:0,unavailable:0});
      const verified=new Set(weakAlignmentAudit(true).verified.map(x=>x.ref));
      const weakRows=result.differences.filter(x=>x.evidence.startsWith("weak alignment"));
      expect(weakRows).toHaveLength(1297);
      for (const ref of ["10:51:6:continue", "10:51:6:stop", "10:91:0:continue", "10:91:0:stop"]) {
        const row = weakRows.find(x => x.ref === ref);
        expect(row && [row.target, row.hafs, row.source], ref).toEqual([1, 2, ref.replace(/:(?:continue|stop)$/u, "")]);
      }
      for (const word of ["2:27:5","2:257:9","4:46:17","5:23:11","9:76:5"]) for (const mode of ["continue","stop"])
        expect(weakRows.some(row=>row.ref===`${word}:${mode}`),`${word}:${mode}`).toBe(false);
      for (const [word,evidence] of [["2:241:16","mīm ṣilah"],["6:125:7","sākin first-radical hamzah"]] as const)
        for (const mode of ["continue","stop"]) {
          const row=weakRows.find(x=>x.ref===`${word}:${mode}`);
          expect(row && [row.target,row.hafs],`${word}:${mode}`).toEqual([2,1]);
          expect(row?.evidence).toContain(evidence);
        }
      expect(weakRows.map(x=>x.ref.replace(/:(?:continue|stop)$/u,"")).filter(ref=>!verified.has(ref))).toEqual([]);
      expect(result.weakSource.exceptions.map(x=>`${x.ref}:${x.kind}`)).toEqual([
        "3:48:25:continue:iqlab-sign","3:48:25:stop:iqlab-sign",
        "5:112:36:continue:iqlab-sign","5:112:36:stop:iqlab-sign",
        "33:14:8:continue:maddah-sign","33:14:8:stop:maddah-sign",
      ]);
    }
    const restored = "restored alif on full yāʾ with two counts and verse-ending taqlīl (168, 307, 315, 335–336)";
    expect(result.differences.filter(d=>d.evidence===restored).map(d=>d.ref)).toEqual([
      "87:1:3:stop","87:11:1:stop","92:15:3:stop","92:17:1:stop",
    ]);
    const known=new Set([restored,"weak alignment","different verse numbering; cause unresolved","different stop position in verse","divine-name written-length convention","anā before qaṭʿ difference","līn-mahmūz lengthening present","inclination annotation present","changed hamzah annotation present","ṣilah or yāʾ annotation present","unclassified"]);
    expect(result.differences.every(d=>(known.has(d.evidence)||d.evidence.startsWith("farsh ")||d.evidence.startsWith("weak alignment; ")||d.evidence.startsWith("sakt boundary")||d.evidence.startsWith("Ḥafṣ output retains")||d.evidence.startsWith("moving final yāʾ")||d.evidence.startsWith("stop ʿiwaḍ after")||d.evidence.startsWith("changed hamzah and mīm ṣilah")||d.evidence.startsWith("inclination and opened possessive yāʾ")||d.evidence.startsWith("opened possessive yāʾ")||d.evidence.startsWith("mīm ṣilah before qaṭʿ")||d.evidence.startsWith("additional yāʾ in connection")||d.evidence.startsWith("pronominal hāʾ linkage")||d.evidence.startsWith("sākin first-radical hamzah")||d.evidence.startsWith("sākin hamzah replacement and additional yāʾ")||d.evidence.startsWith("second cross-word hamzah")||d.evidence.startsWith("second same-word hamzah replaced")||d.evidence.startsWith("same long vowel, represented by an inclination-family annotation")) && d.target!==d.hafs)).toBe(true);
    const broad=new Set(["changed hamzah annotation present","ṣilah or yāʾ annotation present","inclination annotation present","unclassified"]);
    expect(result.differences.filter(d=>broad.has(d.evidence))).toEqual([]);
    for(const ref of ["2:244:23:continue","34:15:4:continue","47:23:1:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("mīm ṣilah");
    for(const ref of ["2:5:5:continue","2:66:6:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("changed hamzah and mīm ṣilah");
    for(const ref of ["12:36:7:continue","12:36:13:continue"])
      // The alif now has an explicit two-count label in both readings; the
      // remaining difference is the opened possessive yāʾ before qaṭʿ.
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("opened possessive yāʾ");
    for(const ref of ["3:51:7:continue","6:15:13:continue","61:14:13:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("opened possessive yāʾ");
    expect(result.differences.find(d=>d.ref==="43:23:0:continue")?.evidence).toContain("1023");
    expect(result.differences.find(d=>d.ref==="2:5:4:continue")?.evidence).toContain("mīm ṣilah before qaṭʿ");
    expect(result.differences.find(d=>d.ref==="13:5:3:continue")?.evidence).toContain("mīm ṣilah before qaṭʿ");
    for(const ref of ["2:37:5:continue","2:92:21:continue","2:105:6:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("sākin first-radical hamzah");
    expect(result.differences.find(d=>d.ref==="11:105:1:continue")?.evidence).toContain("sākin hamzah replacement and additional yāʾ");
    expect(result.differences.find(d=>d.ref==="2:30:12:continue")?.evidence).not.toContain("sākin first-radical hamzah");
    for(const ref of ["2:30:12:continue","4:5:3:continue","4:22:7:continue","7:46:4:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("second cross-word hamzah replaced");
    for(const ref of ["4:43:27:continue","5:7:29:continue","6:62:10:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("second cross-word hamzah replaced before a moving consonant");
    expect(result.differences.find(d=>d.ref==="33:32:6:continue")?.evidence).toContain("temporarily moving sākin");
    expect(result.differences.find(d=>d.ref==="46:31:14:continue")?.evidence).toContain("before a silent wāw");
    for(const ref of ["3:20:13:continue","3:80:20:continue","5:118:6:continue","36:22:0:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("second same-word hamzah replaced");
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    for(const [surah,ayah,index] of [[2,6,7],[2,15,4],[2,18,18],[2,23,12],[2,57,17],[8,26,11],[12,36,7],[12,36,13],[20,72,5]] as const) {
      const text=corpus.get(surah,ayah)!,word=tokenize(text,{profile:"kfgqpc"}).words[index]!;
      const annotations=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ}).annotations;
      const inclination=annotations.find(a=>["taqlil","dhawat-al-ya","fath-ra"].includes(a.rule)&&a.range[0]>=word.start&&a.range[1]<=word.end)!;
      const vowel=word.letters.filter(l=>[0x0627,0x0649,0x0670].includes(l.base)&&inclination.range[0]<=l.start&&inclination.range[1]>=l.end).at(-1)!;
      expect(annotations.filter(a=>a.rule==="madd-tabii"&&a.counts===2&&a.range[0]<=vowel.start&&a.range[1]>=vowel.end),`${surah}:${ayah}:${index}`).toHaveLength(1);
    }
    for(const [surah,ayah,index] of [[20,11,8],[79,16,5]] as const) {
      // Ṭuwā's final alif has a natural two-count label at the stop as
      // well; its wāw is consonantal (872–873; al-Wāfī on those lines).
      const text=corpus.get(surah,ayah)!,word=tokenize(text,{profile:"kfgqpc"}).words[index]!,vowel=word.letters.at(-1)!;
      const stopped=annotateVerse(surah,ayah,{corpus,riwayah:WARSH_AZRAQ,mode:"stop"}).annotations;
      expect(stopped.filter(a=>a.rule==="madd-tabii"&&a.counts===2&&a.range[0]<=vowel.start&&a.range[1]>=vowel.end),`${surah}:${ayah}`).toHaveLength(1);
      expect(result.differences.some(d=>d.ref===`${surah}:${ayah}:${index}:stop`)).toBe(false);
    }
    for(const ref of ["2:139:13:continue","4:161:23:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("candidate changed hamzah and mīm ṣilah");
    for(const ref of ["2:245:2:continue","2:246:2:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("candidate farsh 458–459");
    for(const ref of ["2:185:8:continue","14:17:9:continue","22:42:10:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("additional yāʾ in connection");
    expect(result.differences.find(d=>d.ref==="14:17:9:stop")?.evidence??"").not.toContain("additional yāʾ in connection");
    for(const ref of ["7:110:1:continue","24:50:6:continue","27:28:3:continue"])
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain("pronominal hāʾ linkage");
    for(const [ref,line] of [["2:80:6:continue","463"],["5:69:13:continue","623–624"],["66:12:13:continue","544"]] as const)
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain(line);
    for(const [ref,line] of [["4:33:8:continue","599"],["27:89:16:continue","943"],["34:14:12:continue","977"],["41:43:8:continue","183–185"],["70:1:0:continue","1081"]] as const)
      expect(result.differences.find(d=>d.ref===ref)?.evidence).toContain(line);
    for(const ref of ["3:167:22:continue","3:193:5:continue","49:17:15:continue"])
      expect(result.differences.some(d=>d.ref===ref),ref).toBe(false); // The naql seat is not a second badal.
    for(const [ref,line] of [["4:5:8:continue","588"],["8:18:3:continue","717"],["12:23:10:continue","777"],["12:64:13:continue","780"],["26:56:2:continue","927"],["33:4:12:continue","967"],["33:10:15:continue","969"],["70:33:2:continue","1082"]] as const)
      expect(result.differences.some(d=>d.ref===ref&&d.evidence.includes(line)),ref).toBe(true);
    for(const [ref,line] of [["1:3:0:continue","108"],["2:8:5:continue","445"],["2:183:18:continue","500"],["2:249:14:continue","518"],["4:93:14:continue","605"],["4:127:12:continue","608"],["6:97:2:continue","655"],["6:116:1:continue","661"],["7:104:1:continue","693"],["7:104:15:continue","417"],["14:24:14:continue","416"],["18:73:9:continue","846"],["20:52:4:continue","874"],["21:103:5:continue","892"],["21:111:0:continue","887"],["31:17:1:continue","961"],["36:40:4:continue","706"],["40:5:2:continue","661"],["42:48:15:continue","1020"],["47:5:11:continue","1038"],["71:30:6:continue","416"],["89:20:1:continue","1111"]] as const)
      expect(result.differences.some(d=>d.ref===ref&&d.evidence.includes(line)),ref).toBe(true);
    expect(result.differences.find(d=>d.ref==="19:75:8:stop")?.evidence).toBe("different stop position in verse");
    expect(result.differences.find(d=>d.ref==="75:3:4:stop")?.evidence).toContain("Ḥafṣ output retains a small-ṣilah madd");
    expect(result.differences.find(d=>d.ref==="43:37:2:continue")?.evidence).toContain("1024");
    expect(result.differences.find(d=>d.ref==="75:25:3:stop")?.evidence).toContain("moving final yāʾ");
    expect(result.differences.find(d=>d.ref==="56:37:2:stop")?.evidence).toContain("stop ʿiwaḍ after");
    expect(result.differences.find(d=>d.ref==="106:5:2:continue")?.evidence).toContain("sakt boundary with stop līn");
    expect(result.differences.find(d=>d.ref==="20:29:1:continue")?.evidence).toContain("Ḥafṣ output retains final yāʾ");
    // This checks the comparison, not the correctness of either recitation.
    // Unclassified differences remain open in the generated report.
  },240_000);
