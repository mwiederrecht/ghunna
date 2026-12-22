import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { WARSH_AZRAQ } from "../src/riwayah.js";
import { annotateVerse } from "../src/verse.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { availableBadal, availableDhawat, availableLin, warshChoices } from "../src/riwayat/warsh/tahrirat.js";

it.skipIf(!existsSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json"))(
  "keeps exposed coupled options compatible throughout the corpus", async () => {
    const rows: { sura_no: number; aya_no: number }[] = JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8"));
    const corpus = loadRiwayahCorpus(JSON.parse(readFileSync("vendor/riwayat/kfgqpc/warsh/warshData_v10.json", "utf8")));
    const combinations = [[2,"fath",4],[4,"taqlil",4],[6,"fath",4],[6,"fath",6],[6,"taqlil",4],[6,"taqlil",6]] as const;
    const issues: string[] = [];
    for (const [badal, dhawat, lin] of combinations) {
      const riwayah = { ...WARSH_AZRAQ, maddBadal: badal, dhawatAlYa: dhawat, maddLinMahmuz: lin };
      const choices = warshChoices(riwayah);
      let processed = 0;
      for (const row of rows) {
        if (++processed % 100 === 0) await new Promise<void>(resolve => setImmediate(resolve));
        const anns = annotateVerse(row.sura_no, row.aya_no, { riwayah, corpus }).annotations;
        for (const a of anns) {
          if (!a.tahrirat || !a.wajh) continue; // fixed exceptions have separate source rules
          const allowed: readonly string[] | undefined = a.rule === "madd-badal" ? availableBadal(choices).map(x => `${x} ḥarakāt`) :
            a.rule === "madd-lin-mahmuz" ? availableLin(choices).map(x => `${x} ḥarakāt`) :
            a.rule === "dhawat-al-ya" ? availableDhawat(choices) : undefined;
          if (!allowed) continue;
          const compatible = (option: string): boolean => {
            // Sawʾāt has its own qasr/tawassuṭ transmission, constrained by badal.
            if (a.rule === "madd-lin-mahmuz" && (option === "qasr" || option === "tawassut"))
              return option === "qasr" || choices.badal === 4;
            // Āl-ān's qasr-only school is itself an exception; the alternative
            // three-length school is constrained by the normal badal choices.
            if (a.rule === "madd-badal" && option === "qasr-only: 2 ḥarakāt") return true;
            if (a.rule === "madd-badal" && option.startsWith("three-lengths: ")) return allowed.includes(option.slice("three-lengths: ".length));
            return allowed.includes(option);
          };
          if (!a.wajh.options.includes(a.wajh.selected) || a.wajh.options.some(x => !compatible(x)))
            issues.push(`${row.sura_no}:${row.aya_no}@${a.range[0]} ${badal}/${dhawat}/${lin} ${a.rule} ${JSON.stringify(a.wajh)}`);
        }
      }
    }
    expect(issues).toEqual([]);
  }, 180_000);
