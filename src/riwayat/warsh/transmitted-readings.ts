import type { Annotation, TransmittedReading } from "../../annotation.js";
import type { AnnotateOptions } from "../../engine.js";
import type { TokenizedVerse } from "../../tokenizer.js";

const poem = (reading: string, lines: number[], conditions?: string): TransmittedReading => ({
  reading, source: { work: "shatibiyyah", lines }, ...(conditions ? { conditions } : {}),
});

/** Attach evidence without changing a selected reading or the filtered wajh. */
export function transmittedReadings(annotations: Annotation[], verse: TokenizedVerse, opts: AnnotateOptions): void {
  for (const a of annotations) {
    // A rule's own, site-specific evidence takes precedence over these
    // generic fallbacks. In particular it can describe exceptional pairings.
    if (a.transmittedReadings !== undefined) continue;
    const lines = a.citation.lines;
    let readings: TransmittedReading[] | undefined;
    if ((a.rule === "izhar-riwayah" || a.rule === "naql") && lines.includes(234) && a.tahrirat?.includes("234")) {
      readings = [poem("sukun", [234], "with sakt at māliyah halaka"), poem("naql", [234], "with idghām at māliyah halaka")];
    } else if ((a.rule === "sakt" || a.rule === "idgham-mithlayn") && a.tahrirat?.includes("234")) {
      readings = [poem("sakt", [276], "with sukūn at kitābiyah innī, al-Wāfī on 234"), poem("idgham", [276], "with naql at kitābiyah innī, al-Wāfī on 234")];
    } else if (a.rule === "hamzatayn-kalima" && lines.includes(193) && a.derivation.includes("al-Budūr")) {
      const word = verse.words.find(w => w.start <= a.range[0] && a.range[1] <= w.end);
      const stopped = !!word && (opts.stopAt === word.index || word.index === verse.words.length - 1 && opts.mode === "stop");
      const pairs: [string, number][] = [];
      for (const first of ["ibdal-2", "ibdal-6", "tashil"]) for (const second of [2, 4, 6])
        if (stopped || first !== "ibdal-2" || second === 2) pairs.push([first, second]);
      readings = pairs.map(([first, second]) => ({ reading: `${first} / ${second} ḥarakāt`,
        source: { work: "al-Budūr al-Zāhirah", location: "Yūnus, 10:51" },
        conditions: stopped ? "at a stop; the second length is ʿāriḍ" : "in connection; the second length is on the lām's vowel" }));
      if (!stopped) for (const second of [2, 4]) readings.push({ reading: `ibdal-4 / ${second} ḥarakāt`,
        source: { work: "Ghayth al-Nafʿ", location: "Yūnus, pp. 289–296" },
        conditions: "in isolation under the alternative obligatory-badal analysis; not in al-Budūr's list" });
      if (stopped) for (const second of [2, 4, 6]) readings.push({ reading: `ibdal-4 / ${second} ḥarakāt`,
        source: { work: "Ghayth al-Nafʿ", location: "Yūnus, pp. 291–293" },
        conditions: "the stopped case under the obligatory-badal analysis; restrictions apply when a preceding badal is six counts" });
    } else if (a.rule === "madd-badal" && lines.includes(193) && a.derivation.includes("second alif")) {
      readings = [2, 4, 6].map(n => poem(`${n} ḥarakāt`, [174, 193, 226],
        n === 2 ? "the first substitution may be 2, 4 or 6, or the hamzah may be softened; four follows Ghayth's analysis" :
          n === 4 ? "the first substitution may be 4 or 6, or the hamzah may be softened; four follows Ghayth's analysis" :
            "the first substitution is 6, or the hamzah is softened; combinations with other badal require separate taḥrīrāt"));
    } else if (a.rule === "hamzatayn-kalimatayn" && lines.includes(206) && a.tahrirat && a.derivation.includes("jāʾa āli")) {
      readings = [...[2, 4, 6].map(n => poem(`tashil-${n}`, [171, 172, 206, 208], "the original following badal has this length; subject to the combination rules")),
        poem("ibdal-2", [206, 208]), poem("ibdal-6", [206, 208])];
    } else if (a.rule === "madd-badal" && a.wajh?.options.includes("qasr-only") && a.wajh.options.includes("three-lengths")) {
      readings = [poem("qasr-only", [174, 230]), poem("three-lengths", [171, 172, 230], "2, 4 or 6; alternative transmission")];
    } else if (a.rule === "madd-badal" && a.derivation.includes("Ibn Barrī 79")) {
      // The rule deliberately implements only qaṣr. Its derivation records
      // the contrary report and al-Wāfī's objection without advertising an
      // alternative that no engine setting can select.
      readings = [poem("2 ḥarakāt", [174], "al-Dānī and al-Wāfī report consensus for qaṣr")];
    } else if (a.rule === "madd-badal" && a.tahrirat && !lines.includes(193)) {
      readings = [2, 4, 6].map(n => poem(`${n} ḥarakāt`, [171, 172], "subject to the combination rules"));
    } else if (a.rule === "madd-lin-mahmuz" && lines.includes(182)) {
      readings = [poem("qasr", [182]), poem("tawassut", [182], "requires badal tawassuṭ")];
    } else if (a.rule === "madd-lin-mahmuz" && lines.includes(179)) {
      readings = [4, 6].map(n => poem(`${n} ḥarakāt`, [179, 180], "subject to the combination rules"));
    } else if ((a.rule === "lam-tarqiq" || a.rule === "lam-taghliz") && lines.includes(361) &&
      (/both.*transmitted/i.test(a.derivation) || (a.wajh?.options.length ?? 0) > 1)) {
      readings = [poem("taghliz", [361, 362], "fatḥ of the associated alif where applicable"), poem("tarqiq", [361, 362], "taqlīl of the associated alif where applicable")];
    } else if (a.rule === "dhawat-al-ya" && lines.includes(361) && lines.includes(362)) {
      readings = [poem("fath", [361, 362], "with heavy lām"), poem("taqlil", [361, 362], "with light lām")];
    } else if (a.rule === "dhawat-al-ya" && lines.includes(291) && lines.includes(292)) {
      readings = [poem("fath", [291, 292, 314], "at a stop: with badal 2 or 6"), poem("taqlil", [291, 292, 314], "at a stop: with badal 4 or 6")];
    } else if (a.wajh && a.wajh.options.length > 1 &&
      ["hamzatayn-kalima", "hamzatayn-kalimatayn", "tashil-hamzah", "ibdal-hamzah", "taamanna", "madd-tabii", "madd-muttasil", "madd-lazim-kalimi-mukhaffaf", "madd-lazim-kalimi-muthaqqal"].includes(a.rule) &&
      lines.some(n => [183, 184, 192, 193, 194, 206, 207, 208, 209, 210, 211, 212, 559, 560, 561, 562, 773, 774, 965, 966].includes(n))) {
      readings = a.wajh.options.map(option => poem(option, lines));
    } else if (a.wajh && a.wajh.options.length > 1) {
      // The rule already establishes these locally available choices. This
      // fallback does not claim to enumerate readings excluded by other
      // selected parameters; a source-bound list on the rule wins above.
      readings = a.wajh.options.map(reading => ({ reading,
        source: { work: a.citation.text, lines: [...lines] },
        conditions: "Available under the displayed choices; see rule citation." }));
    }
    if (readings) a.transmittedReadings = readings;
  }
}
