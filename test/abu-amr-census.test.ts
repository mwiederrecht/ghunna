import { expect, it } from "vitest";
import { greatIdghamSites, type MergerSite, type MergerWord } from "../src/riwayat/abu-amr/great-idgham-census.js";
import { greatIdgham } from "../src/riwayat/abu-amr/great-idgham.js";
import { SAKIN_HAMZA_EXCEPTION_FAMILIES } from "../src/riwayat/abu-amr/sakin-hamza.js";
import { NAMED_IDENTICAL_SITES, ISOLATED_NEAR_SITES } from "../src/riwayat/abu-amr/great-idgham-sites.js";
import { verifyPositions } from "./abu-amr-span-proof.js";
import { checkContrasts, hafsDifferences } from "./abu-amr-hafs-contrasts.js";
import { checkQuality, compareTransmitters, count } from "./abu-amr-correspondence.js";
import { editions, underlying, bases, type Span } from "./abu-amr-editions.js";

type Counts = Record<string,number>;
const sum = (counts: Counts) => Object.values(counts).reduce((a,b)=>a+b,0);

// Al-Nashr I, 280–295. The individual tallies for ta, mim and nun
// differ from the site enumeration. Compare separately below. The
// printed witness is checked only after collecting every sound decision.
const identical: Counts = { ب:57, ت:14, ث:3, ح:2, ر:35, س:3, ع:18, غ:1, ف:23, ق:5,
  ك:37, ل:220, م:139, ن:70, ه:95, و:18, ي:8 };

it("enumerates the joined and interrupted readings, then compares all three witnesses", () => {
  const same: Counts = {}, near: Counts = {}, within: Counts = {}, optional: Counts = {};
  const firstDuri: string[] = [], missed: string[] = [], surplus: string[] = [];
  const aligned = new Map<string,Span>(), sites = new Map<string,MergerSite>();
  const qualities: string[] = [];
  const delta = [], stats: Counts = {}, exceptions: Counts = {};
  const joins: number[] = [], beforeBasmala: number[] = [], bySurah: number[] = [];
  let preceding: MergerWord | undefined, transitions = 0;
  const basmalaBa: MergerWord = {ref:[0,0,0],letters:[{base:"ب",vowel:"i",before:"none"}],joinNext:false};
  const opening = [];
  const totals = { duri:0, susi:0, hafs:0 };

  for (const {n,spans,basmala} of editions()) {
    opening.push(...basmala);
    totals.hafs += basmala.length;
    const start = sites.size;
    const tokens = spans.flatMap(x => x.duri);
    const words = tokens.map((word,i)=>underlying(word,tokens[i+1]));
    const marks = spans.flatMap(x => x.duri.map(w => ({ ...w, s: x.susi.map(t => t.text).join("") })));
    if (preceding) {
      const junction = (right: MergerWord) => [...greatIdghamSites([preceding!,right],"susi")]
        .some(x=>x.input.boundary === "between-words");
      if (junction(words[0]!)) joins.push(n-1);
    }
    preceding = words.at(-1)!;
    const joinBasmala = n!==8 && n!==114 && [...greatIdghamSites([preceding,basmalaBa],"susi")]
      .some(x=>x.input.boundary === "between-words");
    if (joinBasmala) beforeBasmala.push(n);
    for (const x of greatIdghamSites(words,"duri")) firstDuri.push(String(x.left));
    for (const x of greatIdghamSites(words,"susi")) {
      const {first,second,boundary,lexicalCase} = x.input;
      if (boundary === "within-word") count(within, first+second);
      else {
        if (first===second) count(same,first);
        else count(near,first+second);
        if (x.left[1] !== x.right[1]) transitions++;
        if (greatIdgham({...x.input, connected:false}).kind !== "none") throw Error("merger across stop "+x.left);
      }
      if (x.decision.options.some(o=>o.outcome==="izhar")) count(optional,lexicalCase);
      if (sites.has(String(x.left))) throw Error("two sites sharing a word "+x.left);
      sites.set(String(x.left), x);
    }
    bySurah.push(sites.size-start);
    for (const [i,span] of spans.entries()) {
      for (const edition of ["duri","susi","hafs"] as const) totals[edition]+=span[edition].length;
      aligned.set(String(span.duri[0]!.ref),span);
      checkQuality(span,spans[i+1],stats,qualities);
      const dx=compareTransmitters(span,spans[i+1],sites,stats,exceptions,joinBasmala);
      if (dx) delta.push(dx);
    }
    for (const [i, w] of marks.entries()) {
      const site = sites.get(String(w.ref)), next = marks[i+1];
      if (site) {
        const a = bases(w.s), b = site.input.boundary === "within-word" ? a[site.to] : bases(next!.s)[0];
        if (!b || (site.input.first+site.input.second==="مب" ? /[َُِ]/u.test(a.at(-1)!.marks) : !b.marks.includes("ّ")))
          missed.push(String(w.ref));
      } else if (next && /[َُِ]/u.test(bases(w.text).at(-1)!.marks) && !/[َُِ]/u.test(bases(w.s).at(-1)!.marks) &&
        (bases(next.s)[0]!.marks.includes("ّ") || (w.s.endsWith("مۡ") && next.s.startsWith("ب")))) surplus.push(String(w.ref));
    }
  }
  console.info({same,near,within,transitions,stats,delta:delta.map(x=>x.ref)});
  expect.soft(qualities).toEqual([]);
  // Al-Nashr II 44–47 enumerates seven followed by a moving word,
  // nine with an attached object and six before a sakin. Wafi 646–649
  // names the same six and restores the first treatment at a stop.
  expect.soft(stats).toMatchObject({"raa-sakin":6,"raa-object":9,"raa-moving":7});
  expect(totals).toEqual({duri:77426,susi:77468,hafs:77430});
  checkContrasts(aligned);
  const inventory: Counts = {}, edits: Counts = {};
  for (const x of hafsDifferences(aligned.values())) {
    count(inventory,x.explanation ?? "pending");
    if (!x.explanation) count(edits,x.edit);
  }
  console.info({inventory, frequentPendingEdits:Object.entries(edits).sort((a,b)=>b[1]-a[1]).slice(0,15)});
  verifyPositions([...aligned.values()],opening);
  for (const named of [...ISOLATED_NEAR_SITES,...NAMED_IDENTICAL_SITES]) {
    const site=sites.get(String(named.reference.duri[0]));
    if (named.lexicalCase==="yahzunka-kufruhu") expect(site).toBeUndefined();
    else {
      expect.soft(site?.right,named.id).toEqual(named.reference.duri[1]);
      expect.soft(site?.input,named.id).toMatchObject({first:named.first, second:named.second,
        before:named.before, firstVowel:named.firstVowel, secondVowel:named.secondVowel});
    }
  }
  expect(exceptions).toEqual(Object.fromEntries(SAKIN_HAMZA_EXCEPTION_FAMILIES.map(x=>[x.family,x.occurrences])));
  expect(firstDuri).toEqual(["4,80,6"]);
  expect(within).toEqual({كك:2, قك:37+1}); // 117, 132–135
  expect(optional).toEqual({"zakat-thumma":1,"after-tawrat-thumma":1,"ati-dha":2,"jiti-shayan":1,
    "tati-taifatun":1,"deleted-root-letter":3,"ras-shayban":1,tallaqakunna:1});
  expect(sum(optional)).toBe(11); // Ghayth, final tanbih 3
  const discrepancies = Object.entries(identical).flatMap(([letter,total]) =>
    same[letter]===total ? [] : [[letter,total,same[letter]]]);
  expect.soft(discrepancies).toEqual([["ت",14,13],["م",139,140],["ن",70,71]]);
  // al-Nashr I, 287–294 enumerates the ordinary sites first. Include
  // both optional thāʾ and dhāl cases, jiʾti, wal-taʾti and shared bayyata.
  expect.soft(near).toEqual({
    تث:15+2, تج:17, تذ:9+2, تز:3, تس:14, تش:3+1, تص:3, تض:1, تط:3+1+1, تظ:2,
    ثت:2, ثس:4, ثش:5, دت:5, دث:2, دج:2, دذ:16, دز:2, دس:4, دش:2, دص:4, دض:3, دظ:3,
    بم:5, حع:1, جت:1, جش:1, شس:1, ضش:1, سز:1, سش:1, ذس:2, ذص:1,
    ثذ:1, ثض:1, قك:11, كق:32, رل:84, لر:84, نر:5, نل:63+10, مب:78});
  // Ghayth al-Nafʿ, end of al-Nisa and final tanbihat. Al-Nashr
  // records 1303 for sakt. Keep the difference in convention visible.
  expect(bySurah.slice(0,10)).toEqual([1,84,51,46,52,50,55,11,27,26]);
  expect.soft(sites.size-firstDuri.length).toBe(1303);
  expect(joins).toEqual([97]);
  expect(beforeBasmala).toEqual([13,14]);
  expect.soft(sites.size+joins.length+beforeBasmala.length).toBe(1307);
  expect(missed).toEqual([]);
  // Al-Taysir 22–23 and al-Nashr 293 explicitly forbid ilayka qala.
  expect.soft(surplus).toEqual(["7,143,10"]);
  // Preserve the exact print contradictions. An extra change even in
  // one of these words must stay visible. The Basran indices refer to
  // the Duri reading. No exception is fed back into the rule.
  expect(delta.map(x=>String(x.ref))).toEqual(["7,143,10","14,38,4","32,27,6","36,26,1"]);
  for (const {ref,actual,predicted} of delta) {
    if (ref[0]===7 || ref[0]===14) {
      // Extra dropped vowel in ilayka qala and min al-nas (116,139).
      expect(predicted).toBe(actual+"َ");
      expect(sites.has(String(ref))).toBe(false);
    } else if (ref[0]===32) {
      // The two different start vowels belong to the initial carrier
      // of the article. This vowel disappears after ila on joining.
      expect(new Set([actual.slice(0,2),predicted.slice(0,2)])).toEqual(new Set(["اَ","اِ"]));
      expect(actual.slice(2)).toBe(predicted.slice(2));
    } else {
      // Ghayth on Ya Sin explicitly includes ghafara li. The Susi
      // text retains a fatha despite doubling the following lam.
      expect(sites.get(String(ref))?.input).toMatchObject({first:"ر",second:"ل",firstVowel:"a"});
      expect(actual).toBe(predicted+"َ");
    }
  }
}, 90000);
