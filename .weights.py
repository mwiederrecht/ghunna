exec(open('.shared.py').read().split("patch(c+'root-ha'")[0])
patch(c+'hafs-ha','import { FEH, HEH, MEEM, NOON }','import { DAD, FEH, HEH, MEEM, NOON, REH, YEH }')
patch(c+'hafs-ha','export const HAFS_HA_POLICY', '''/** 164–165. ʿĀṣim agrees with Nāfiʿ in shortening yarḍahu. */
function yardahu(origin: SoundOrigin, reading: Reading): boolean {
  if (origin.letter !== 3) return false;
  const consonants = reading.items.flatMap(i => i.kind === "consonant" && i.origin.word === origin.word ? [i] : []);
  return consonants.length === 4 && [YEH,REH,DAD,HEH].every((b,i) => consonants[i]?.base === b) &&
    consonants[1]?.sakin === true && consonants[2]?.sourceVowel === "fatha" && consonants[3]?.sourceVowel === "damma";
}

export const HAFS_HA_POLICY''')
patch(c+'hafs-ha','? "sila" : "regular"', '? "sila" : yardahu(origin, reading) ? "qasr" : "regular"')
patch(c+'hafs-ha','? [158, 159] : undefined','? [158, 159] : yardahu(origin, reading) ? [164, 165] : undefined')
patch('riwayah','  raFirq?:', '''  raFirq?:''')
patch('riwayah','  raQitrStop?: "tafkhim" | "tarqiq";','''  raQitrStop?: "tafkhim" | "tarqiq";
  /** Rāʾ before an additional yāʾ omitted at a stop, al-Nashr II, 109–110. */
  raZaidahStop?: "tafkhim" | "tarqiq";''')
patch(c+'ra','    const annotation = emitRule(reading, rule, item.origin, item.origin.range[1]);','''    // Al-Nashr, chapter on rāʾ, cases 1 and 7. A still emphatic can
    // intervene between kasrah and rāʾ. The preferred stop follows waṣl.
    if (item.stopTail && params?.inputProfile === "kfgqpc") {
      const key = reading.items.flatMap(i => i.kind === "consonant" && i.origin.word === item.origin.word
        ? [String.fromCodePoint(i.base)] : []).join("");
      const misr = key.endsWith("مصر") && !item.sourceTanwin;
      const qitr = key.endsWith("قطر") && item.sourceVowel === "kasra";
      const yasr = key === "يسر" && reading.lexicalChoices?.some(c => c.rule === "ya-zaidah" &&
        c.origin.word === item.origin.word && c.selected === "hadhf");
      const omittedYa = yasr || key === "ونذر" && item.sourceVowel === "kasra";
      if (misr || qitr || omittedYa) {
        const preferred = misr ? params.raMisrStop : qitr ? params.raQitrStop : params.raZaidahStop;
        const normal = qitr || yasr ? "tarqiq" : "tafkhim";
        const rawm = item.stopMethod === "rawm";
        const selected = rawm ? item.sourceVowel === "kasra" ? "tarqiq" : "tafkhim" : preferred ?? normal;
        const result = emitRule(reading, selected === "tarqiq" ? "ra-tarqiq" : "ra-tafkhim", item.origin, item.origin.range[1]);
        result.wajh = {selected, options: rawm ? [selected] : normal === "tarqiq" ? ["tarqiq","tafkhim"] : ["tafkhim","tarqiq"]};
        result.derivation = rawm ? "Rawm preserves the connected vowel and its weight." :
          omittedYa ? "Both weights are transmitted when the final yāʾ is omitted at a stop (al-Nashr II, 109–110)." :
          "Both weights are transmitted when a still emphatic intervenes between kasrah and the stopped rāʾ (al-Nashr, chapter on rāʾ).";
        out.push(result);
        return;
      }
    }
    const annotation = emitRule(reading, rule, item.origin, item.origin.range[1]);''')
