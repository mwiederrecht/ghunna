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
    // This is one direction only. Sign-positive/non-waṣl sites require
    // source decisions and remain visible in the generated mixed-cell list.
    expect(result.cells["yes/no"]).toBe(0);
    expect(result.mixed.every(x => x.cell === "no/yes")).toBe(true);
    expect(result.mixed).toHaveLength(202);
    expect(result.mixed.every(x => x.source === "qaṭʿ" || x.ref === "33:6@14")).toBe(true);
    expect(result.mixed.every(x => x.candidate !== "unresolved" && x.reason.length > 0)).toBe(true);
    expect(result.sourceExceptions.filter(x=>x.source==="qaṭʿ").map(x=>x.ref)).toEqual([
      "18:87@6", "18:89@7", "20:76@44", "26:52@36",
    ]);
    expect(result.sourceExceptions.filter(x=>x.source==="qaṭʿ").every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.families["source-silent-hamza-seat"].cells).toEqual({"yes/yes":1,"yes/no":0,"no/yes":0,"no/no":1093});
    expect(result.families["source-silent-hamza-seat"].skippedSites).toHaveLength(14);
    expect(result.families["source-silent-hamza-seat"].skippedSites.some(x=>x.ref==="27:21@45")).toBe(false);
    expect(result.families["prefixed-wasl"].cells).toEqual({"yes/yes":2610,"yes/no":4,"no/yes":0,"no/no":1243});
    expect(result.families["prefixed-wasl"].mixed.map(x=>x.ref)).toEqual(["11:80@69","15:65@2","18:84@3","44:22@2"]);
    expect(result.families["prefixed-wasl"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.families["article-naql"].cells).toEqual({"yes/yes":1268,"yes/no":0,"no/yes":0,"no/no":10664});
    expect(result.families["article-naql"].skipped).toBe(431);
    expect(result.families["article-naql"].skippedSites).toHaveLength(431);
    expect(result.families["contracted-article-naql"].cells).toEqual({"yes/yes":22,"yes/no":0,"no/yes":0,"no/no":535});
    expect(result.families["contracted-article-naql"].skippedSites).toHaveLength(7);
    expect(result.families["contracted-article-naql"].notes).toHaveLength(0);
    expect(result.families["cross-word-naql"].cells).toEqual({"yes/yes":1868,"yes/no":2,"no/yes":2,"no/no":10621});
    expect(result.families["cross-word-naql"].mixed.map(x=>x.ref)).toEqual(["20:76@44","26:52@36","43:23@8","65:3@121"]);
    expect(result.families["cross-word-naql"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
    expect(result.families["cross-word-naql"].notes).toHaveLength(13);
    expect(result.families["cross-word-naql"].skippedSites).toHaveLength(44);
    expect(result.families["cross-verse-naql"].cells).toEqual({"yes/yes":329,"yes/no":0,"no/yes":0,"no/no":215});
    expect(result.families["cross-verse-naql"].skippedSites).toHaveLength(3);
    expect(result.families["cross-verse-naql"].notes).toHaveLength(0);
    // A seated hamzah and a standalone hamzah are the same phoneme; they
    // must not be reported as a missing substitution solely due to spelling.
    expect(result.families["aligned-ibdal"].cells).toEqual({"yes/yes":901,"yes/no":52,"no/yes":0,"no/no":330516});
    expect(result.families["aligned-ibdal"].mixed.filter(x=>x.cell==="no/yes").every(x=>x.reason.includes("starting on hamzat al-waṣl"))).toBe(true);
    expect(result.families["aligned-ibdal"].mixed.filter(x=>x.cell==="yes/no"&&x.reason.includes("moving hamzah"))).toHaveLength(50);
    if(existsSync("vendor/riwayat/kfgqpc/hafs/hafsData_v18.json")){
      expect(result.families["independent-sila"].cells).toEqual({"yes/yes":316,"yes/no":1,"no/yes":0,"no/no":444});
      expect(result.families["independent-sila"].skippedSites).toHaveLength(0);
      expect(result.families["independent-sila"].mixed.map(x=>x.ref)).toEqual(["27:28@36"]);
      expect(result.families["independent-sila"].mixed[0]?.reason).toContain("al-Wāfī c110");
      expect(result.families["independent-ibdal"].cells).toEqual({"yes/yes":935,"yes/no":51,"no/yes":0,"no/no":252825});
      // The noun bīs at 7:165 is not the verb biʾsa: al-Wāfī on 704–705
      // supports removing its false ibdāl prediction, so it is no longer
      // counted among the unaligned predictions.
      expect(result.families["independent-ibdal"].skippedSites).toHaveLength(23);
      expect(result.families["independent-ibdal"].skippedSites.some(x=>x.ref==="7:165@134")).toBe(false);
      expect(result.families["independent-ibdal"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.independentFirstRadical).toEqual({checked:842,issues:[]});
      expect(result.families["independent-lin-seat"].cells).toEqual({"yes/yes":4,"yes/no":0,"no/yes":0,"no/no":330});
      expect(result.families["independent-lin-seat"].skippedSites).toHaveLength(0);
      expect(result.families["independent-cross-hamza"].cells).toEqual({"yes/yes":120,"yes/no":0,"no/yes":0,"no/no":205});
      expect(result.families["independent-cross-hamza"].skippedSites.map(x=>x.ref)).toEqual(["15:61@16","26:3@52","33:6@14","54:41@17"]);
      expect(result.families["cross-vowel-agreement"].cells).toEqual({"yes/yes":119,"yes/no":0,"no/yes":0,"no/no":0});
      expect(result.families["cross-vowel-agreement"].skippedSites.map(x=>x.ref)).toEqual(["33:6@14"]);
      expect(result.families["independent-same-hamza"].cells).toEqual({"yes/yes":17,"yes/no":9,"no/yes":0,"no/no":682});
      expect(result.families["independent-same-hamza"].mixed.every(x=>x.reason.includes("al-Wāfī"))).toBe(true);
      expect(result.families["independent-same-hamza"].mixed.find(x=>x.ref==="11:71@26")?.reason).toContain("moving");
      expect(result.families["independent-same-hamza"].mixed.find(x=>x.ref==="10:51@45")?.reason).toContain("article");
      expect(result.families["independent-same-hamza"].skippedSites).toHaveLength(3);
      expect(result.families["same-hamza-source-agreement"].cells).toEqual({"yes/yes":17,"yes/no":0,"no/yes":0,"no/no":691});
    }
    const corpus=loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8")));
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
