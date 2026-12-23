import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { ALEF_HAMZA_ABOVE, ALEF_HAMZA_BELOW, AIN, BEH, DAGGER_ALIF, DAD, DAL, GHAIN, HAH, HAMZA_FAMILY, JEEM, LAM, MEEM, NOON, QAF, REH, SEEN, SHEEN, SMALL_YEH, TEH, TEH_MARBUTA, WAW, YEH, ZAIN } from "../src/chars.js";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";

const sPath = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
const hPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(sPath) || !existsSync(hPath))("checks source-described readings for the cited al-Anʿām and al-Aʿrāf variants", () => {
  const s: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(sPath, "utf8"));
  const h: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hPath, "utf8"));
  const sm = new Map(s.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const hm = new Map(h.map((row) => [`${row.sora}:${row.aya_no}`, row.aya_text]));
  const names = new Set(["liyunzira", "baynakum", "munzal", "hurrima", "risalatihi-anam", "harajan", "yassaadu", "nahshuruhum", "naqulu", "takun-maytah", "yalamun", "yughshi", "ainnakum", "ainna", "aamantum", "talaqqaf", "yarishun", "ibna-ummi", "madhirah", "bais", "yumsikun", "shirkan", "muhin", "kayda", "inna-after-muhin", "hayıya", "tahsabanna", "silm", "mutimm", "nurahu"]);
  for (const name of ["ashiratukum", "yadillu", "salawatika", "murjaun", "juruf", "tuqattaa", "tazighu", "nufassilu", "matau", "yihiddi", "najaalu", "nunajji", "faamiyat", "kulli-zawjayn", "mujraha", "thamud", "yaqubu", "saidu", "in-kullan", "yarjiu", "yamalun-final-hud"]) names.add(name);
  for (const entry of SHUBAH_FARSH.filter((e) => names.has(e.word))) {
    const ref = `${entry.surah}:${entry.ayah}`;
    const get = (text: string) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[entry.wordIndex]!;
    const a = get(sm.get(ref)!), b = get(hm.get(ref)!);
    const letter = (word: typeof a, base: number) => word.letters.find((l) => l.base === base);
    const pair = (base: number, key: "vowel" | "shadda" | "sukun" | "tanwin", x: unknown, y: unknown) => {
      expect(letter(a, base)?.[key], ref).toBe(x); expect(letter(b, base)?.[key], ref).toBe(y);
    };
    if (["liyunzira", "nahshuruhum", "naqulu", "takun-maytah", "yalamun", "tahsabanna"].includes(entry.word)) {
      const first = (word: typeof a) => word.letters.find((l) => l.base === YEH || l.base === TEH || l.base === NOON)?.base;
      const shubahBase = entry.word === "liyunzira" || entry.word === "yalamun" ? YEH : entry.word === "takun-maytah" || entry.word === "tahsabanna" ? TEH : NOON;
      expect(first(a), ref).toBe(shubahBase);
      expect(first(b), ref).toBe(shubahBase === YEH ? TEH : YEH);
    } else if (entry.word === "baynakum") pair(NOON, "vowel", "damma", "fatha");
    else if (entry.word === "munzal") { pair(NOON, "vowel", null, "fatha"); pair(ZAIN, "shadda", false, true); }
    else if (entry.word === "hurrima") { pair(HAH, "vowel", "damma", "fatha"); pair(REH, "vowel", "kasra", "fatha"); }
    else if (entry.word === "risalatihi-anam") pair(TEH, "vowel", "kasra", "fatha");
    else if (entry.word === "harajan") pair(REH, "vowel", "kasra", "fatha");
    else if (entry.word === "yassaadu") pair(AIN, "shadda", false, true);
    else if (entry.word === "yughshi") { pair(GHAIN, "vowel", "fatha", null); pair(SHEEN, "shadda", true, false); }
    else if (entry.word === "ainnakum" || entry.word === "ainna" || entry.word === "aamantum") {
      expect(a.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(2);
      expect(b.letters.filter((l) => HAMZA_FAMILY.has(l.base)), ref).toHaveLength(1);
    } else if (entry.word === "talaqqaf") { pair(LAM, "vowel", "fatha", null); pair(QAF, "shadda", true, false); }
    else if (entry.word === "yarishun") pair(REH, "vowel", "damma", "kasra");
    else if (entry.word === "ibna-ummi") pair(MEEM, "vowel", "kasra", "fatha");
    else if (entry.word === "madhirah") pair(TEH_MARBUTA, "tanwin", "damm", "fath");
    else if (entry.word === "yumsikun") pair(SEEN, "shadda", false, true);
    else if (entry.word === "shirkan") pair(SHEEN, "vowel", "kasra", "damma");
    else if (entry.word === "muhin") pair(NOON, "tanwin", "damm", null);
    else if (entry.word === "kayda") pair(DAL, "vowel", "fatha", "kasra");
    else if (entry.word === "inna-after-muhin") {
      expect(letter(a, ALEF_HAMZA_BELOW), ref).toBeDefined(); expect(letter(b, ALEF_HAMZA_ABOVE), ref).toBeDefined();
    } else if (entry.word === "hayıya") {
      expect(letter(a, SMALL_YEH)?.vowel, ref).toBe("kasra"); expect(letter(b, YEH)?.shadda, ref).toBe(true);
    } else if (entry.word === "silm") pair(SEEN, "vowel", "kasra", "fatha");
    else if (entry.word === "nurahu") pair(REH, "vowel", "fatha", "kasra");
    else if (entry.word === "mutimm") {
      const finalMim = (word: typeof a) => word.letters.filter((l) => l.base === MEEM).at(-1);
      expect(finalMim(a)?.tanwin, ref).toBe("damm"); expect(finalMim(b)?.tanwin, ref).toBeNull();
    }
    else if (entry.word === "ashiratukum") { expect(letter(a, DAGGER_ALIF), ref).toBeDefined(); expect(letter(b, DAGGER_ALIF), ref).toBeUndefined(); }
    else if (entry.word === "yadillu") { pair(YEH, "vowel", "fatha", "damma"); pair(DAD, "vowel", "kasra", "fatha"); }
    else if (entry.word === "salawatika") pair(WAW, "vowel", "fatha", null);
    else if (entry.word === "murjaun") { expect(a.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(true); expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base)), ref).toBe(false); }
    else if (entry.word === "juruf") pair(REH, "vowel", null, "damma");
    else if (entry.word === "tuqattaa") pair(TEH, "vowel", "damma", "fatha");
    else if (["tazighu", "nufassilu", "najaalu", "yamalun-final-hud"].includes(entry.word)) {
      const base = entry.word === "tazighu" ? TEH : entry.word === "yamalun-final-hud" ? YEH : NOON;
      expect(a.letters.some((l) => l.base === base), ref).toBe(true);
      expect(b.letters.some((l) => l.base === (base === YEH ? TEH : YEH)), ref).toBe(true);
    }
    else if (entry.word === "matau") pair(AIN, "vowel", "damma", "fatha");
    else if (entry.word === "yihiddi") pair(YEH, "vowel", "kasra", "fatha");
    else if (entry.word === "nunajji") pair(JEEM, "shadda", true, false);
    else if (entry.word === "faamiyat") { pair(AIN, "vowel", "fatha", "damma"); pair(MEEM, "shadda", false, true); }
    else if (entry.word === "kulli-zawjayn") pair(LAM, "tanwin", null, "kasr");
    else if (entry.word === "mujraha") { pair(MEEM, "vowel", "damma", "fatha"); expect(letter(b, REH)?.hints, ref).toContain(0x06ea); }
    else if (entry.word === "thamud") pair(DAL, "tanwin", "fath", null);
    else if (entry.word === "yaqubu") pair(BEH, "vowel", "damma", "fatha");
    else if (entry.word === "saidu") pair(SEEN, "vowel", "fatha", "damma");
    else if (entry.word === "in-kullan") pair(NOON, "shadda", false, true);
    else if (entry.word === "yarjiu") { pair(YEH, "vowel", "fatha", "damma"); pair(JEEM, "vowel", "kasra", "fatha"); }
    else if (entry.word === "bais") {
      expect(a.letters.some((l) => l.base === YEH && l.sukun), ref).toBe(true);
      expect(b.letters.some((l) => HAMZA_FAMILY.has(l.base) && l.vowel === "kasra"), ref).toBe(true);
    }
  }
});
