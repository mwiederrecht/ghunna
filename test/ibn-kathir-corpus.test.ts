import { describe, expect, it } from "vitest";
import { SPANS } from "../src/riwayat/ibn-kathir/alignment.js";
import { DOUBLED_TA, doubledTa } from "../src/riwayat/ibn-kathir/doubled-ta.js";
import { FARSH } from "../src/riwayat/ibn-kathir/farsh-table.js";
import { crossHamzas, crossHamzaWays } from "../src/riwayat/ibn-kathir/hamzas-across.js";
import { inWordHamzas } from "../src/riwayat/ibn-kathir/hamzas-in-word.js";
import { joinsWithDamma } from "../src/riwayat/ibn-kathir/joined-sakins.js";
import { lexicalForm, TRANSMITTERS, type Transmitter } from "../src/riwayat/ibn-kathir/lexical.js";
import { PRINT_SITES } from "../src/riwayat/ibn-kathir/print-slips.js";
import { linkAtBoundary } from "../src/riwayat/ibn-kathir/pronouns.js";
import { IDAFA_RECAPS, IDAFA_SITES } from "../src/riwayat/ibn-kathir/ya-idafa.js";
import { AGREED_YA, KAHF_WRITTEN_YA, YA_ZAWAID } from "../src/riwayat/ibn-kathir/ya-zawaid.js";
import { hasPrints, printedSecondInWord, readings, remainingSigns, type Reading } from "./ibn-kathir-prints.js";

const VOWEL = "[\u064e-\u0650]", HAMZA = "[\u0621\u0623-\u0626]";

describe.skipIf(!hasPrints)("the tables against the two Meccan prints", () => {
  const all = hasPrints ? readings() : { bazzi: [], qunbul: [] } as Record<Transmitter, Reading[]>;
  const neighbor = (list: Reading[], i: number) => list[i]?.surah;
  const pairs = (reader: Transmitter) => all[reader].map((here, i) => {
    const next = all[reader][i + 1];
    return next && neighbor(all[reader], i) === next.surah ? crossHamzas(here.forms[0]!, next.forms[0]!) : undefined;
  });

  it("predicts every word of both prints from the Ḥafṣ word, the tables and the rules", () => {
    for (const reader of TRANSMITTERS) {
      const list = all[reader], met = pairs(reader), problems: string[] = [];
      const notations = new Map(PRINT_SITES.filter(entry => entry.edition === reader)
        .flatMap(entry => entry.sites.split(" ").map(site => [site, entry.printed] as const)));
      for (const [i, here] of list.entries()) {
        let forms = [...here.forms];
        const next = list[i + 1]?.surah === here.surah ? list[i + 1] : undefined;
        if (next && joinsWithDamma(forms[0]!, next.forms[0]!)) forms = forms.map(form => form.replace(/\u0650$/u, "\u064f"));
        // An isri: the word after an begins with hamzat al-waṣl for him alone.
        if (next?.forms[0]!.startsWith("\u0671") && !next.hafs.startsWith("\u0671")) forms = forms.map(form => form.replace(/^أَن$/u, "أَن\u0650"));
        const inside = inWordHamzas(reader, here.site, here.forms[0]!, false);
        if (inside && !inside.second.includes("alif-6")) {
          forms = forms.map(printedSecondInWord);
          if (inside.first === "waw") forms = forms.map(form => form.slice(1));
        }
        // Al-Bazzī changes the first of two equal hamzahs, Qunbul the second.
        // Both change the second of two unequal ones.
        const ahead = met[i], behind = met[i - 1];
        if (ahead && ahead.first === ahead.second && reader === "bazzi")
          forms = forms.map(form => ahead.afterLongWaw ? form.replace(/\u0621\u0650$/u, "\u0650\u0651") : form.replace(new RegExp(HAMZA + VOWEL + "$", "u"), ""));
        if (behind) {
          const { second } = crossHamzaWays(reader, behind).ways[0]!;
          // A new wāw or yāʾ keeps the vowel of the hamzah. Softening and a
          // long vowel leave none.
          if (second !== "realised") forms = forms.map(form => form.replace(new RegExp(`^${HAMZA}(${VOWEL})\u0627?`, "u"),
            (_, vowel: string) => "\u0627" + (behind.first !== behind.second && behind.first !== "fath" ? vowel : "")));
        }
        if (doubledTa(reader, here.site, true)) forms = forms.map(form => form.replace("\u062a\u064e", "\u062a\u064e\u0651"));
        // Notation of the KFGQPC prints for single letters.
        if (reader === "qunbul") forms = forms.map(form => form.replace(/\u0633(?=\u0650\u0651?\u0631\u064e\u0670\u0637|\u064f\u0637|\u0637|\u064e\u064a\u0637)/u, here.hafs.includes("\u0635") ? "\u0635" : "\u0633"));
        forms = forms.map(form => form.replaceAll(" ", ""));
        const notation = notations.get(here.site);
        if (notation) {
          notations.delete(here.site);
          if (forms.includes(here.printed)) problems.push(`${here.site} needs no entry among the print sites`);
          forms = [notation];
        }
        if (!forms.some(form => form === here.printed || form.includes("(?:") && new RegExp(`^${form}$`, "u").test(here.printed)))
          problems.push([here.site, here.hafs, forms.join("|"), here.printed].join(" "));
      }
      expect(problems).toEqual([]);
      expect([...notations.keys()]).toEqual([]);
      expect(list.reduce((sum, here) => sum + here.words.length, 0)).toBe(reader === "bazzi" ? 77432 : 77433);
    }
  }, 60000);

  it("finds the hamzah pairs of two words in the numbers of al-Nashr 1:382–388", () => {
    for (const reader of TRANSMITTERS) {
      const counts: Record<string, number> = {};
      for (const pair of pairs(reader)) if (pair) counts[`${pair.first}-${pair.second}`] = (counts[`${pair.first}-${pair.second}`] ?? 0) + 1;
      // Of the disputed places Ibn Kathīr reads a hamzah in Zakariyyāʾ and
      // a fatḥah in mina sh-shuhadāʾi an, and no hamzah in al-nabī.
      expect(counts).toEqual({
        "kasr-kasr": 15, "fath-fath": 29, "damm-damm": 1,
        "fath-damm": 1, "fath-kasr": 17 + 2, "damm-fath": 11, "kasr-fath": 15 + 1, "damm-kasr": 22 + 1,
      });
    }
  });

  it("derives every link of hāʾ and mīm from the sounds around it", () => {
    for (const reader of TRANSMITTERS) {
      const problems: string[] = [], counts: Record<string, number> = {};
      const words = all[reader].flatMap(here => here.words.map((word, k) => ({ ...word, site: here.site, surah: here.surah, last: k === here.words.length - 1 })));
      for (const [i, word] of words.entries()) {
        const next = words[i + 1]?.surah === word.surah ? words[i + 1]! : undefined;
        const sound = next ? lexicalForm(next.raw) : "";
        const junction = next && word.last && doubledTa(reader, next.site, false) ? "bazzi-ta"
          : sound.startsWith("\u0671") ? "sakin" : /^[\u0621\u0623-\u0626]/u.test(sound) ? "hamza" : "moving";
        const link = linkAtBoundary(word.raw, junction);
        const carrier = link && "carrier" in link ? link.carrier : undefined;
        const printed = /[\u0645\u0647][\u064f\u0650\u0651]+([\u06e5\u06e6])[\u0653\u06d6-\u06dc\u06e4]*$/u.exec(word.raw)?.[1];
        if (printed !== (carrier && { waw: "\u06e5", ya: "\u06e6" }[carrier])) problems.push(`${word.site} ${word.raw} ${next?.raw} ${carrier}`);
        if (link?.suffix === "mim" && !/\u0645\u064f/u.test(word.raw)) problems.push(`${word.site} ${word.raw} mīm without ḍammah`);
        // 2 counts before a hamzah: the prints leave the link without madd.
        if (link && junction === "hamza" && word.raw.endsWith("\u0653")) problems.push(`${word.site} ${word.raw} lengthened`);
        if (link) counts[`${link.suffix}-${junction}`] = (counts[`${link.suffix}-${junction}`] ?? 0) + 1;
      }
      expect(problems).toEqual([]);
      for (const suffix of ["ha", "mim", "demonstrative"]) for (const junction of ["moving", "hamza", "sakin"])
        expect(counts[`${suffix}-${junction}`]).toBeGreaterThan(0);
      expect(counts["ha-bazzi-ta"]).toBe(reader === "bazzi" ? 1 : undefined);
    }
  });

  it("shows al-Bazzī's thirty-one doubled tāʾs and no other", () => {
    for (const reader of TRANSMITTERS) {
      const doubled: string[] = [];
      for (const [i, here] of all[reader].entries()) {
        const before = all[reader][i - 1], attached = /^[\u0641\u0644][\u064e\u0650]\u062a[\u064e\u0651]{2}/u.test(here.raw);
        // An ordinary initial shaddah follows a tāʾ, dāl or assimilated letter.
        const ordinary = !!before && /[\u062a\u062f]$/u.test(before.printed) && before.surah === here.surah;
        if ((/^\u062a[\u064e\u0651]{2}/u.test(here.raw) && !ordinary) || attached) doubled.push(here.site);
        const rule = doubledTa(reader, here.site, false);
        if (rule?.precedingCounts) expect(before!.raw).toMatch(/\u0653/u);
        if (rule?.keepsSukun) expect(before!.raw).not.toMatch(/\u0650[\u06d6-\u06dc]?$/u);
      }
      expect(doubled.sort()).toEqual(reader === "bazzi" ? DOUBLED_TA.map(entry => entry.site).sort() : []);
    }
  });

  it("accounts for each possessive and added yāʾ, in the numbers of the poem", () => {
    for (const reader of TRANSMITTERS) {
      const classes: Record<string, number> = {}, recaps: Record<number, number> = {};
      const named = new Set(IDAFA_SITES.map(entry => entry.phrase + entry.surah)), added = new Set([...YA_ZAWAID, KAHF_WRITTEN_YA, AGREED_YA]);
      for (const here of all[reader]) {
        if (here.idafa) {
          classes[here.idafa.kind] = (classes[here.idafa.kind] ?? 0) + 1;
          if (here.idafa.kind !== "agreed") recaps[here.surah] = (recaps[here.surah] ?? 0) + 1;
          if ("phrase" in here.idafa) named.delete(here.idafa.phrase + here.surah);
        }
        if (here.zaida) {
          added.delete(here.zaida);
          expect(/[\u064a\u06e6]\u064e?[\u06d6-\u06dc]?$/u.test(here.raw), here.site).toBe(here.zaida[reader].connected[0] === "retained");
        }
      }
      // 389–419: ninety-nine, fifty-two, ten, fourteen, seven and thirty.
      // The four of 391 are agreed and outside the count.
      expect(classes).toEqual({ fath: 99, kasr: 52, damm: 10, article: 14, wasl: 7, other: 30, agreed: 4 });
      for (const { surah, count } of IDAFA_RECAPS) expect(recaps[surah]).toBe(count);
      expect([...named]).toEqual([]);
      expect([...added]).toEqual([]);
    }
  });

  it("leaves no sign unexplained on the words whose letters and vowels agree with Ḥafṣ", () => {
    for (const reader of TRANSMITTERS) {
      const problems: string[] = [];
      let compared = 0;
      for (const [i, here] of all[reader].entries()) {
        if (here.printed !== here.hafs || here.raw === here.rawHafs) continue;
        compared++;
        const [left, right] = remainingSigns(reader, all[reader], i);
        if (left !== right) problems.push(`${here.site} ${here.rawHafs} ${here.raw} ${left} ${right}`);
      }
      expect(problems).toEqual([]);
      expect(compared).toBeGreaterThan(10000);
    }
  });

  it("marks sīn for Qunbul exactly where his table reads it", () => {
    for (const reader of TRANSMITTERS) for (const here of all[reader]) {
      const sin = here.hafs.includes("\u0635") && !here.forms[0]!.includes("\u0635") && here.forms[0]!.includes("\u0633");
      expect(here.raw.includes("\u0635\u06dc"), here.site).toBe(sin);
    }
  });

  it("meets every entry of the farsh table in the text", () => {
    for (const reader of TRANSMITTERS) {
      const sites = new Set(FARSH.flatMap(ruling => ruling.words.flatMap(word => word.sites.split(" "))));
      const general = new Set(FARSH.filter(ruling => ruling.everywhere && (ruling.everywhere.only ?? reader) === reader));
      for (const here of all[reader]) {
        sites.delete(here.site);
        if (here.ruling) general.delete(here.ruling);
      }
      expect([...sites]).toEqual([]);
      expect([...general].map(ruling => ruling.id)).toEqual([]);
    }
    for (const site of Object.keys(SPANS)) expect(FARSH.some(ruling => ruling.words.some(word => word.sites.split(" ").includes(site)))).toBe(true);
  });
});
