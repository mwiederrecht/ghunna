import { existsSync,readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { evidenceAudit } from "../tools/riwayat/evidence-audit.js";
import { tokenize } from "../src/tokenizer.js";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "checks every emitted word-initial waṣl against independent KFGQPC signs", async () => {
    const result = await evidenceAudit();
    expect(result.verses).toBe(6214);
    expect(result.duplicateNaql).toEqual([]);
    for(const name of ["silent","naql-carrier"] as const){
      const markedWithoutRule=result.families[name].mixed.filter(x=>x.cell==="no/yes");
      expect(markedWithoutRule).toHaveLength(name==="silent"?158:143);
      expect(markedWithoutRule.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      if(existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")){
        expect(result.families[name].mixed.filter(x=>x.reason.includes("not yet adjudicated")).length).toBe(0);
        expect(result.families[name].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      }
    }
    expect(result.families.silent.mixed.some(x=>x.reason.includes("marks the final alif after wāw"))).toBe(true);
    expect(result.families.silent.mixed.some(x=>x.reason.includes("and its predecessor confirm the original qaṭʿ"))).toBe(true);
    // All 568 final maqṣūrah alifs are followed by independently aligned
    // waṣl in both source editions; 7:97 is the separately cited farsh.
    expect(result.families.silent.mixed.filter(x=>x.reason.startsWith("both independently aligned source editions identify the following waṣl"))).toHaveLength(568);
    for(const family of ["silent","naql-carrier"] as const)
      expect(result.families[family].mixed.find(x=>x.ref==="7:97@4")?.reason).toContain("al-Wāfī on 692");
    expect(result.families["naql-carrier"].mixed.some(x=>x.reason.includes("confirms a sākin article lām"))).toBe(true);
    if(existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")){
      for(const ref of ["2:3@80","3:167@215"])
        expect(result.families["naql-carrier"].mixed.find(x=>x.ref===ref)?.reason).toContain("confirms a sākin article lām");
      expect(result.families.silent.mixed.find(x=>x.ref==="39:33@57")?.reason).toContain("corresponding final hamzah");
      expect(result.families.silent.mixed.find(x=>x.ref==="30:38@40")?.reason).toContain("959");
      expect(result.families.silent.notes.find(x=>x.ref==="4:175@79")?.reason).toContain("orthographic-silence.ts");
    }
    // This is one direction only. Sign-positive/non-waṣl sites require
    // source decisions and remain visible in the generated mixed-cell list.
    expect(result.cells["yes/no"]).toBe(0);
    expect(result.mixed.every(x => x.cell === "no/yes")).toBe(true);
    expect(result.mixed).toHaveLength(202);
    expect(result.mixed.every(x => x.source === "qaṭʿ" || x.ref === "33:6@14")).toBe(true);
    expect(result.mixed.every(x => x.candidate !== "unresolved" && x.reason.length > 0)).toBe(true);
    if(existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")){
      expect(result.mixed.filter(x=>x.reason.includes("not independently proven")||x.reason.includes("needs verification")||x.reason.includes("needs an independent decision"))).toEqual([]);
      expect(result.mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    }
    expect(result.mixed.find(x=>x.ref==="33:6@14")?.reason).toContain("second hamzah is replaced by wāw");
    expect(result.mixed.find(x=>x.ref==="21:98@24")?.reason).toContain("209–212");
    expect(result.sourceExceptions.filter(x=>x.source==="qaṭʿ").map(x=>x.ref)).toEqual([
      "18:87@6", "18:89@7", "20:76@44", "26:52@36",
    ]);
    expect(result.sourceExceptions.filter(x=>x.source==="qaṭʿ").every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.sourceExceptions.find(x=>x.ref==="9:108@1")?.reason).toContain("735");
    for(const ref of ["2:282@126","4:145@148","4:161@174","9:44@19","22:13@59"])
      expect(result.sourceExceptions.some(x=>x.ref===ref),ref).toBe(false);
    const unalignedArticles=result.sourceExceptions.filter(x=>x.source==="unaligned"&&x.reason.includes("390–391"));
    expect(unalignedArticles).toHaveLength(2);
    expect(unalignedArticles.every(x=>x.reason.includes("alignment remains unavailable"))).toBe(true);
    expect(result.families["source-silent-hamza-seat"].cells).toEqual({"yes/yes":1,"yes/no":0,"no/yes":0,"no/no":1094});
    expect(result.families["source-silent-hamza-seat"].skippedSites).toHaveLength(13);
    expect(result.families["source-silent-hamza-seat"].skippedSites.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.families["source-silent-hamza-seat"].skippedSites.some(x=>x.ref==="27:21@45")).toBe(false);
    expect(result.families["prefixed-wasl"].cells).toEqual({"yes/yes":2612,"yes/no":4,"no/yes":0,"no/no":1243});
    expect(result.families["prefixed-wasl"].mixed.map(x=>x.ref)).toEqual(["11:80@69","15:65@2","18:84@3","44:22@2"]);
    expect(result.families["prefixed-wasl"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.families["article-naql"].cells).toEqual({"yes/yes":1283,"yes/no":0,"no/yes":0,"no/no":11075});
    expect(result.families["article-naql"].skipped).toBe(5);
    expect(result.families["article-naql"].skippedSites).toHaveLength(5);
    expect(result.families["article-naql"].skippedSites.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    for(const ref of ["2:9@74","2:13@77","2:35@176"])
      expect(result.families["article-naql"].skippedSites.some(x=>x.ref===ref),ref).toBe(false);
    expect(result.families["contracted-article-naql"].cells).toEqual({"yes/yes":22,"yes/no":0,"no/yes":0,"no/no":541});
    expect(result.families["contracted-article-naql"].skippedSites).toHaveLength(1);
    expect(result.families["contracted-article-naql"].skippedSites[0]!.reason).toContain("1071");
    expect(result.families["contracted-article-naql"].notes).toHaveLength(0);
    expect(result.families["cross-word-naql"].cells).toEqual({"yes/yes":1868,"yes/no":2,"no/yes":2,"no/no":10665});
    expect(result.families["cross-word-naql"].mixed.map(x=>x.ref)).toEqual(["20:76@44","26:52@36","43:23@8","65:3@121"]);
    expect(result.families["cross-word-naql"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.families["cross-word-naql"].notes).toHaveLength(13);
    expect(result.families["cross-word-naql"].skippedSites).toHaveLength(0);
    expect(result.families["cross-verse-naql"].cells).toEqual({"yes/yes":329,"yes/no":0,"no/yes":0,"no/no":217});
    expect(result.families["cross-verse-naql"].skippedSites).toHaveLength(1);
    expect(result.families["cross-verse-naql"].skippedSites[0]!.reason).toContain("735");
    expect(result.families["cross-verse-naql"].notes).toHaveLength(0);
    // A seated hamzah and a standalone hamzah are the same phoneme; they
    // must not be reported as a missing substitution solely due to spelling.
    expect(result.families["aligned-ibdal"].cells).toEqual({"yes/yes":952,"yes/no":52,"no/yes":0,"no/no":331141});
    expect(result.families["aligned-ibdal"].skippedSites).toHaveLength(result.families["aligned-ibdal"].skipped);
    expect(result.families["aligned-ibdal"].skippedSites.every(x=>x.reason.includes("annotation cites"))).toBe(true);
    expect(result.families["aligned-ibdal"].skippedSites.map(x=>x.ref)).toEqual([
      "4:151@111", "9:37@19", "48:10@206", "90:20@20", "104:8@22",
    ]);
    expect(result.families["aligned-ibdal"].notes.find(x=>x.ref==="33:53@275")?.reason).toContain("anchored spelling group");
    // Al-Wāfī 704–705 distinguishes bīsin from biʾsa. The old erroneous
    // sākin-hamzah label was removed, so this is no longer a skipped label.
    expect(result.families["aligned-ibdal"].skippedSites.some(x=>x.ref==="7:165@134")).toBe(false);
    expect(result.families["aligned-ibdal"].mixed.filter(x=>x.cell==="no/yes").every(x=>x.reason.includes("starting on hamzat al-waṣl"))).toBe(true);
    expect(result.families["aligned-ibdal"].mixed.filter(x=>x.reason.includes("listed first radical"))).toHaveLength(27);
    expect(result.families["aligned-ibdal"].mixed.filter(x=>x.reason.includes("two open hamzahs"))).toHaveLength(18);
    if(existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")){
      expect(result.families["independent-sila"].cells).toEqual({"yes/yes":316,"yes/no":1,"no/yes":0,"no/no":444});
      expect(result.families["independent-sila"].skippedSites).toHaveLength(0);
      expect(result.families["independent-sila"].mixed.map(x=>x.ref)).toEqual(["27:28@36"]);
      expect(result.families["independent-sila"].mixed[0]?.reason).toContain("al-Wāfī c110");
      expect(result.families["independent-ibdal"].cells).toEqual({"yes/yes":951,"yes/no":51,"no/yes":0,"no/no":252941});
      expect(result.families["independent-ibdal"].skippedSites.map(x=>x.ref)).toEqual([
        "3:13@178", "9:37@19", "10:15@99", "20:63@34", "26:9@40", "41:10@83", "45:24@104",
      ]);
      expect(result.families["independent-ibdal"].skippedSites.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.families["independent-ibdal"].skippedSites.some(x=>x.ref==="7:165@134")).toBe(false);
      expect(result.families["independent-ibdal"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.independentFirstRadical).toEqual({checked:886,issues:[]});
      expect(result.families["independent-lin-seat"].cells).toEqual({"yes/yes":4,"yes/no":0,"no/yes":0,"no/no":330});
      expect(result.families["independent-lin-seat"].skippedSites).toHaveLength(0);
      expect(result.families["independent-cross-hamza"].cells).toEqual({"yes/yes":120,"yes/no":0,"no/yes":0,"no/no":205});
      expect(result.families["independent-cross-hamza"].skippedSites.map(x=>x.ref)).toEqual(["15:61@16","26:3@52","33:6@14","54:41@17"]);
      expect(result.families["independent-cross-hamza"].skippedSites.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.families["cross-vowel-agreement"].cells).toEqual({"yes/yes":119,"yes/no":0,"no/yes":0,"no/no":0});
      expect(result.families["cross-vowel-agreement"].skippedSites.map(x=>x.ref)).toEqual(["33:6@14"]);
      expect(result.families["independent-same-hamza"].cells).toEqual({"yes/yes":17,"yes/no":9,"no/yes":0,"no/no":682});
      expect(result.families["independent-same-hamza"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.families["independent-same-hamza"].mixed.find(x=>x.ref==="11:71@26")?.reason).toContain("moving");
      expect(result.families["independent-same-hamza"].mixed.find(x=>x.ref==="10:51@45")?.reason).toContain("article");
      expect(result.families["independent-same-hamza"].skippedSites).toHaveLength(3);
      expect(result.families["independent-same-hamza"].skippedSites.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.families["same-hamza-source-agreement"].cells).toEqual({"yes/yes":17,"yes/no":0,"no/yes":0,"no/no":691});
    }
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
    expect(annotateVerse(7,165,{riwayah:WARSH_AZRAQ,corpus}).annotations.some(a=>a.rule==="ibdal-hamzah"&&a.range[0]===134)).toBe(false);
    for(const site of result.families["aligned-ibdal"].mixed.filter(x=>x.cell==="no/yes")){
      const [,s,a,offset]=/^(\d+):(\d+)@(\d+)$/u.exec(site.ref)!;
      const text=corpus.get(Number(s),Number(a))!;
      const word=tokenize(text,{profile:"kfgqpc"}).words.find(w=>w.start<=Number(offset)&&Number(offset)<w.end)!;
      expect(word.index,site.ref).toBeGreaterThan(0);
      const fresh=annotateVerse(Number(s),Number(a),{riwayah:WARSH_AZRAQ,corpus,stopAt:word.index-1});
      expect(fresh.annotations.some(x=>x.rule==="ibdal-hamzah"&&x.range[0]===Number(offset)),site.ref).toBe(true);
      expect(fresh.annotations.some(x=>x.rule==="madd-badal"&&x.range[0]===Number(offset)&&x.counts===2),site.ref).toBe(true);
    }
    // 43:58 has source-confirmed tanwīn without a printed small mīm;
    // 8:76's sign represents joining into Barāʾah, not the default sakt.
    // The other entries are the new two-sided verse-junction projections:
    // tanwīn meets bāʾ in connection (Shāṭibiyyah 290; al-Wāfī on 286–290).
    expect(result.families.iqlab.mixed.map(({ref,cell})=>({ref,cell}))).toEqual([
      { ref: "4:136@171", cell: "yes/no" },
      { ref: "4:137@0", cell: "yes/no" },
      { ref: "4:156@288", cell: "yes/no" },
      { ref: "4:157@0", cell: "yes/no" },
      { ref: "8:76@208", cell: "no/yes" },
      { ref: "25:10@132", cell: "yes/no" },
      { ref: "25:11@0", cell: "yes/no" },
      { ref: "32:10@0", cell: "yes/no" },
      { ref: "37:37@0", cell: "yes/no" },
      { ref: "37:46@0", cell: "yes/no" },
      { ref: "43:58@76", cell: "yes/no" },
      { ref: "48:11@321", cell: "yes/no" },
      { ref: "48:12@0", cell: "yes/no" },
      { ref: "50:5@0", cell: "yes/no" },
      { ref: "74:51@1", cell: "yes/no" },
      { ref: "80:15@0", cell: "yes/no" },
      { ref: "85:21@0", cell: "yes/no" },
    ]);
    expect(result.families.iqlab.mixed.filter(x=>x.ref!=="8:76@208"&&x.ref!=="43:58@76")
      .every(x=>x.reason.includes("tanwīn meets ب at the beginning of the following verse")&&x.reason.includes("290"))).toBe(true);
  }, 180_000);
