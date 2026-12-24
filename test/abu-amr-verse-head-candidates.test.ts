import { expect, it } from "vitest";
import { INCLINED_VERSE_END_SURAHS } from "../src/riwayat/abu-amr/selected-usul.js";
import { basranHeadReading } from "../src/riwayat/abu-amr/verse-head-morphology.js";
import { editions, bases } from "./abu-amr-editions.js";

// Enumerate the independently specified endings, including silent plural
// alif, accusative stop replacements, -iya, -i, and the uninclined -uha.
// Sign inspection is strictly downstream of the source decisions.
const sourceTotals: Record<number,number> = {
  20:90, 53:55, 70:4, 75:10, 79:30, 80:10, 87:19, 91:15, 92:21, 93:8, 96:9,
};
it("reads the eleven Basran surahs in both states for each transmitter", () => {
  const mismatches: string[] = [], exceptional: string[] = [];
  expect(Object.keys(sourceTotals).map(Number)).toEqual([...INCLINED_VERSE_END_SURAHS].sort((a,b)=>a-b));
  for (const {n,spans} of editions()) {
    if (!sourceTotals[n]) continue;
    for (const transmitter of ["duri","susi"] as const) {
      const words = spans.flatMap(span=>span[transmitter]);
      let eligible = 0;
      for (const [i,w] of words.entries()) {
        const a = w.ref[1], next = words[i+1];
        if (next?.ref[1] === a) continue;
        const name = bases(w.text).map(l=>l.base).join("");
        const following = next && bases(next.text)[0]?.base === "ا" ? "sakin" : "moving";
        const read = (connected: boolean) => basranHeadReading(n,a,name,
          {transmitter,connected,following,followingIsJalala:false});
        const stop = read(false), join = read(true);
        if (!stop) {
          if (/[ۭ۪]/u.test(w.text)) exceptional.push(transmitter+" "+w.ref+" "+name);
          continue;
        }
        eligible++;
        if (stop.kind!=="reading" || join?.kind!=="reading") throw Error("no reading for "+w.ref);
        const quality = stop.options[0]!.quality;
        const ra = /ر[اىي](?:ها)?$/u.test(name);
        expect(quality,String(w.ref)).toBe(ra || (n===53 && a===11) ? "imala":"taqlil");
        const originalWithTanwin = /[ًٗ]/u.test(w.text);
        const elided = originalWithTanwin || (following==="sakin" && !name.endsWith("ها"));
        // Initial waṣl uses the same code point as imālah. Inspect the
        // ending, including an alif omitted in the spelling before -ha.
        const ending = bases(w.text).slice(name.startsWith("ا") ? 1 : 0).map(l=>l.marks).join("");
        const visible = ending.includes("۪") ? "imala" : ending.includes("ۭ") ? "taqlil" : "not-applicable";
        if (join.options[0]!.quality !== visible || (join.options[0]!.alif==="elided") !== elided)
          mismatches.push(transmitter+" "+w.ref+" "+name+" "+join.options[0]!.quality+" "+visible+" "+following);
      }
      expect(eligible).toBe(sourceTotals[n]);
    }
  }
  expect.soft(mismatches).toEqual([]);
  expect(exceptional).toEqual([]);
}, 60000);
