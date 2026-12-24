import { checkContrasts } from "./abu-amr-hafs-contrasts.js";
import { compareTransmitters } from "./abu-amr-correspondence.js";
import { it, expect } from "vitest";
import { editions, underlying, bases } from "./abu-amr-editions.js";
import { greatIdghamSites, type MergerSite } from "../src/riwayat/abu-amr/great-idgham-census.js";

it("compares the census with al-Nashr and independently with the Susi print", () => {
  const counts: Record<string,number> = {}, optional: string[] = [], missed: string[] = [], surplus: string[] = [], duri: string[] = [];
  const aligned=new Map();
  const delta = [], stats={}, exceptions={};
  let total = 0; const bySurah:number[]=[];
  for (const {spans} of editions()) {
    const start=total;
    const words = spans.flatMap(x => x.duri).map(underlying);
    const marks = spans.flatMap(x => x.duri.map((w,i) => ({ ...w, s: x.susi.map(t => t.text).join(""), offset: i ? bases(x.duri[0]!.text).length : 0 })));
    const sites = new Map<string, MergerSite>();
    for (const x of greatIdghamSites(words,"duri")) duri.push(String(x.left));
    for (const x of greatIdghamSites(words,"susi")) {
      const k = (x.input.boundary === "within-word" ? "+" : "")+x.input.first+x.input.second;
      counts[k] = (counts[k] ?? 0)+1;
      if (x.decision.options.some(o=>o.outcome==="izhar")) optional.push(x.input.lexicalCase);
      sites.set(String(x.left), x); total++;
    }
    for(const [j,span] of spans.entries()) { aligned.set(String(span.duri[0]!.ref),span); const dx=compareTransmitters(span,spans[j+1],sites,stats,exceptions); if(dx)delta.push(dx); }
    bySurah.push(total-start);
    for (const [i, w] of marks.entries()) {
      const site = sites.get(String(w.ref)), next = marks[i+1];
      const desc = w.ref.slice(0,2).join(":")+" "+w.text+" "+next?.text+" / "+w.s+" "+next?.s;
      if (site) {
        const a = bases(w.s), b = site.input.boundary === "within-word" ? a[site.to] : bases(next!.s)[0];
        if (!b || (site.input.first+site.input.second==="مب" ? /[َُِ]/u.test(a.at(-1)!.marks) : !b.marks.includes("ّ"))) missed.push(desc);
      } else if (next && /[َُِ]/u.test(bases(w.text).at(-1)!.marks) && !/[َُِ]/u.test(bases(w.s).at(-1)!.marks) &&
        (bases(next.s)[0]!.marks.includes("ّ") || (w.s.endsWith("مۡ") && next.s.startsWith("ب")))) surplus.push(desc);
    }
  }
  console.log(JSON.stringify({stats,exceptions,total,optional,missed,surplus,duri,n:delta.length})); console.log(delta.slice(0,52).map(v=>v.ref[0]+" "+v.d+"/"+v.s).join(" "));
  checkContrasts(aligned);
  expect(delta.map(x=>x.ref.slice(0,2))).toEqual([[7,143],[14,38]]);
  expect(total-duri.length).toBe(1303);
}, 90000);
