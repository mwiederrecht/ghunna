import { existsSync } from "node:fs";
import { expect,it } from "vitest";
import { weakAlignmentAudit } from "../tools/riwayat/weak-alignment-audit.js";
import { WARSH_WEAK_NAMED_DIFFERENCES } from "../tools/riwayat/warsh-farsh-alignment.js";

const paths=["vendor/riwayat/kfgqpc/warsh/warshData_v10.json","vendor/riwayat/kfgqpc/hafs/hafsData_v18.json"];
it.skipIf(!paths.every(existsSync))(
  "cross-checks every strictly anchored weak word at its independent Kufan position",()=>{
    const result=weakAlignmentAudit();
    expect(result.issues).toEqual([]);
    expect(result.counts).toEqual({exact:1050,"iqlab-sign":7,"maddah-sign":259,"both-signs":0,
      unavailable:0,"different-verse":0,"different-position":0,segmentation:0,"source-difference":0,"neighbor-difference":0});
    expect(result.verified).toHaveLength(1316);
    expect(new Set(result.verified.map(x=>x.ref)).size).toBe(result.verified.length);
    const verified=new Map(result.verified.map(x=>[x.ref,x]));
    expect(WARSH_WEAK_NAMED_DIFFERENCES).toHaveLength(83);
    for(const entry of WARSH_WEAK_NAMED_DIFFERENCES){
      expect(verified.get(entry.target),entry.target).toMatchObject({source:entry.hafs,shatibiyyah:entry.shatibiyyah});
    }
  },60_000);

it.skipIf(!paths.every(existsSync))(
  "cross-checks short adjacent weak runs against both independent anchors",()=>{
    const result=weakAlignmentAudit(true);
    expect(result.issues).toEqual([]);
    const byRef=new Map(result.verified.map(x=>[x.ref,x]));
    for(const ref of ["2:101:21","2:101:22","9:61:14"])
      expect(byRef.has(ref),ref).toBe(true);
    expect(byRef.get("9:61:3")?.shatibiyyah).toBe("458-459");
    expect(byRef.get("21:88:0")?.shatibiyyah).toBe("553");
    expect(byRef.get("61:14:4")?.shatibiyyah).toBe("1071");
  },60_000);
