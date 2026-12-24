import { existsSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { expect, it } from "vitest";
import { letterLedger, letterViolations, lengthAppliesToLetter, lengthConfinedToSeat, lengthRule, renderLedger } from "../tools/riwayat/letter-ledger.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import type { Annotation } from "../src/annotation.js";

it("detects missing lengths and contradictory letter rulings", () => {
  const base = { madd: true, silent: false, dropped: false, changed: false, lengths: 0, raWeights: [] as string[], initialWasl: 0, initialNaql: false };
  expect(letterViolations(base)).toContain("madd-candidate-without-length");
  expect(letterViolations({ ...base, lengths: 1 })).toEqual([]);
  expect(letterViolations({ ...base, lengths: 1, lengthCounts: [] })).toContain("madd-candidate-without-count");
  expect(letterViolations({ ...base, lengths: 1, lengthCounts: [2] })).not.toContain("madd-candidate-without-count");
  expect(letterViolations({ ...base, changed: true, substitutedMadd: true, lengthCounts: [] })).toContain("madd-candidate-without-count");
  expect(letterViolations({ ...base, silent: true, lengths: 1 })).toContain("silent-with-length");
  expect(letterViolations({ ...base, silent: true, sounding: true, lengths: 1 })).toContain("silent-with-sounding-rule");
  expect(letterViolations({ ...base, dropped: true, lengths: 1 })).toContain("dropped-madd-with-length");
  expect(letterViolations({ ...base, deleted: true, lengths: 1 })).toContain("deleted-ya-with-length");
  expect(letterViolations({ ...base, seatWithLength: true })).toContain("seat-with-length");
  expect(letterViolations({ ...base, lengths: 2, lengthCounts: [2, 6] })).toContain("conflicting-lengths");
  expect(letterViolations({ ...base, lengths: 2, maddRules: 2, lengthCounts: [2, 2] })).toContain("multiple-madd-rulings");
  expect(letterViolations({ ...base, lengths: 1, raWeights: ["ra-tarqiq", "ra-tafkhim"] })).toContain("ra-conflicting-weight");
  expect(letterViolations({ ...base, lengths: 1, noonRules: ["iqlab", "izhar-halqi"] })).toContain("noon-conflicting-rule");
  expect(letterViolations({ ...base, lengths: 1, mimRules: ["ikhfa-shafawi", "izhar-shafawi"] })).toContain("mim-conflicting-rule");
  expect(letterViolations({ ...base, lengths: 1, mergerActions: ["idgham", "izhar"] })).toContain("merger-conflicting-rule");
  expect(letterViolations({ ...base, lengths: 1, initialWasl: 1, initialNaql: true })).toContain("wasl-and-naql-same-start");
  expect(letterViolations({ ...base, lengths: 1, initialWasl: 1, changed: true })).toContain("wasl-and-changed-hamza");
  expect(lengthConfinedToSeat({rule:"madd-badal",range:[52,55]},54,55)).toBe(true); // The old lil-īmān span started on lām and ended on the seat.
  expect(lengthConfinedToSeat({rule:"madd-badal",range:[52,56]},54,55)).toBe(false); // This range also reaches the following sounded vowel.
  for (const counts of [2, 4, 6]) {
    const alan: Annotation = { rule: "hamzatayn-kalima", counts, citation: { text: "shatibiyyah", lines: [193] },
      name: { arabic: "", transliteration: "", english: "" }, range: [0, 1],
      trigger: { letters: "", description: "" }, derivation: "", waqfDependent: true, confidence: "certain",
      wajh: { selected: `ibdal-${counts}`, options: [] } };
    expect(lengthRule(alan)).toBe(true);
    expect(lengthRule({ ...alan, citation: { text: "shatibiyyah", lines: [183, 184] },
      wajh: { selected: "ibdal", options: ["ibdal", "tashil"] } })).toBe(true);
    expect(lengthRule({ ...alan, wajh: { selected: "tashil", options: ["ibdal", "tashil"] } })).toBe(false);
    const cross: Annotation = { ...alan, rule: "hamzatayn-kalimatayn", range: [0, 4],
      wajh: { selected: "ibdal", options: ["ibdal", "tashil"] } };
    expect(lengthAppliesToLetter(cross, 0, 1)).toBe(false);
    expect(lengthAppliesToLetter(cross, 3, 4)).toBe(true);
  }
});

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "reproduces the diagnostic and accounts for every tokenized letter in both modes", async () => {
    const result = await letterLedger();
    expect(result.verses).toBe(6214);
    expect(Object.values(result.classes).reduce((a, b) => a + b, 0)).toBe(result.letters);
    const seen=new Set<string>(),duplicates:string[]=[];
    for(const [kind,refs] of Object.entries(result.locations)) {
      let count=0;
      for(const [ref,offsets] of Object.entries(refs))for(const offset of offsets){
        const key=`${ref}@${offset}`;if(seen.has(key))duplicates.push(key);else seen.add(key);count++;
      }
      expect(count,kind).toBe(result.classes[kind]);
    }
    expect(duplicates).toEqual([]);
    expect(seen.size).toBe(result.letters);
    for (const mode of ["continue", "stop"]) {
      // The deleted hamzah in aw-amina is not a plural-wāw separator;
      // the unextended līn in sawʾāt is not a counted long vowel.
      expect(result.locations["silent-annotation"]?.[`7:97:${mode}`]).toContain(4);
      // A cross-word naql range can also cover a genuine separator alif.
      expect(result.locations["separator-alif"]?.[`2:13:${mode}`]).toContain(72);
      expect(result.locations["unvocalized-consonant-candidate"]?.[`7:19:${mode}`]).toContain(81);
    }
    // Unlike the reproducibility snapshot, these assertions fail even if a
    // report was regenerated after losing a vowel/seat classification.
    expect(result.unresolvedSeats).toEqual([]);
    expect(result.classes["unresolved-long-vowel"]??0).toBe(0);
    // Independently walk raw codepoints, not the tokenizer output. Tatweel
    // seats carry the following hamzah or small-yāʾ as one ledger position.
    const rows:Array<{sura_no:number;aya_no:number;aya_text:string}>=JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json","utf8"));
    const corpus=loadRiwayahCorpus(rows),missingRaw:string[]=[];
    for(const row of rows){
      const chars=[...corpus.get(row.sura_no,row.aya_no)!];
      for(let i=0;i<chars.length;i++){
        const cp=chars[i]!.codePointAt(0)!,next=chars[i+1]?.codePointAt(0),prior=chars[i-1]?.codePointAt(0);
        const base=cp>=0x0621&&cp<=0x063a||cp>=0x0641&&cp<=0x064a||[0x0670,0x06d2,0x06e5,0x06e6,0x06e7,0x06e8].includes(cp);
        const seat=cp===0x0640&&next!==undefined&&[0x0654,0x0655,0x06e7].includes(next);
        if(!base&&!seat)continue;
        const offset=cp===0x06e7&&prior===0x0640?i-1:i;
        for(const mode of ["continue","stop"])if(!seen.has(`${row.sura_no}:${row.aya_no}:${mode}@${offset}`))
          missingRaw.push(`${row.sura_no}:${row.aya_no}:${mode}@${i}`);
      }
    }
    expect(missingRaw).toEqual([]);
    // Fail immediately if a detected contradiction returns. This does not
    // discharge the unresolved seat and consonant classifications.
    const forbidden = new Set(["madd-candidate-without-length", "madd-candidate-without-count", "initial-alif-unclassified", "silent-with-length", "silent-with-sounding-rule", "dropped-madd-with-length", "deleted-ya-with-length", "seat-with-length", "conflicting-lengths", "multiple-madd-rulings", "ra-without-weight", "ra-conflicting-weight", "noon-conflicting-rule", "mim-conflicting-rule", "merger-conflicting-rule", "jalalah-without-weight", "duplicate-wasl", "wasl-and-naql-same-start", "wasl-and-changed-hamza"]);
    expect(result.issues.filter(x => forbidden.has(x.kind))).toEqual([]);
    // This is deliberately a snapshot of unresolved candidates, not an
    // assertion that every provisional category is phonologically correct.
    // A compact digest retains full-output regression checking without writing
    // another multi-megabyte report to this resource-constrained machine.
    // The class-by-class comparison adds 568 omitted maqṣūrah alifs and
    // the hamzah of aw-amina per mode; five unextended sawʾāt wāws are
    // correctly līn rather than long vowels (al-Wāfī on 182, 335–336, 692).
    // 872–873. The alif at 20:11 stays long before wāw.
    expect(result.locations["silent-annotation"]?.["79:16:continue"]).toContain(54);
    for (const mode of ["continue", "stop"])
      expect(result.locations["vocalized-consonant-candidate"]?.[`20:12:${mode}`]).toContain(1);
    // 307, 315, 335–336. The full yāʾ seats are silent in connection
    // and long at a stop. Reversing only these four stopped classes and
    // the three Ṭuwā changes above reproduces the prior ledger digest.
    for (const [ref,offset] of [["87:1",34],["87:11",28],["92:15",35],["92:17",27]] as const) {
      expect(result.locations["silent-annotation"]?.[`${ref}:continue`]).toContain(offset);
      expect(result.locations["long-vowel-with-ruling"]?.[`${ref}:stop`]).toContain(offset);
    }
    // 111–112, 158–159: a stop silences the 44 links of plural mīm and the
    // pronoun which the ledger once kept apart as suppressed-boundary-link.
    // 411: the yāʾ of akhī (20:29) drops before ushdud.
    expect(result.classes["suppressed-boundary-link"] ?? 0).toBe(0);
    expect(result.locations["silent-annotation"]?.["47:10:stop"]).toContain(77);
    expect(result.locations["silent-annotation"]?.["20:29:continue"]).toContain(13);
    expect(createHash("sha256").update(renderLedger(result)).digest("hex"))
      .toBe("4100fe1dceca7b98f3e5dce01daab424d35cacd65f73104fd95bd2dc5b64bbd8");
  }, 180_000);
