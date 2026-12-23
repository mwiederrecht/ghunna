import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { tokenizeKfgqpcUthmani } from "../src/riwayat/common/kfgqpc-uthmani-tokenizer.js";
import { SHUBAH_FARSH } from "../src/riwayat/shubah/farsh.js";
import { SHUBAH_HA_KINAYAH } from "../src/riwayat/shubah/ha-kinayah.js";
import { AIN, ALEF_HAMZA_ABOVE, HAH, HAMZA, HEH, JEEM, KHAH, LAM, MEEM, NOON, QAF, REH, SAD, TEH, WAW, WAW_HAMZA, YEH } from "../src/chars.js";

// Lexical skeletons identify the cited words without using printed outcome signs.
const lexical: Record<string, RegExp> = {
  "yamalun-after-bighafil": /يعملون/, jibril: /جبرئل/, mikaal: /ميك/, musin: /موص/,
  litukmilu: /تكملوا/, yathurna: /يطهرن/, wasiyyatan: /وصية/,
  yabsut: /يبصط/, juzan: /جزء/, juzun: /جزء/, niimma: /نعما/,
  fadhanu: /ذنوا/, bastatan: /بصطة/, liyasua: /ليسو/, ladunhi: /لدنه/, ladunni: /لدني/,
  "lulu-first-hamzah": /لول/,
  "mayyit-indefinite": /ميت/,
  qarh: /قرح/, liyubayyinunna: /يبين/, yaktumunahu: /يكتم/,
  "yusa-biha": /يوص/, mubayyinah: /مبين/,
  "am-yaqulun": /يقولون/, wadaatu: /وضعت/, zakariyya: /زكري/,
  "al-birr": /بر/, qadruhu: /قدره/, nukaffiru: /نكفر/, nuwaffihim: /نوفي/,
  tabghuna: /تبغون/, turjauna: /ترجعون/,
  "yah-ahdi": /عهدي/, "yah-bayti": /بيتي/, "yah-wajhi": /وجهي/,
  "yah-wali": /ولي/, "yah-li": /لي/, "yah-mai": /معي/, "yah-ibadi": /عبادي/,
  "yah-ummi": /أمي/, "yah-ajri": /أجري/,
  hajj: /حج/, tafaalu: /تفعلوا/, tukfaruhu: /تكفروه/, tajmauna: /تجمعون/,
  yaslawna: /يصلون/, ahalla: /أحل/, ahsanna: /أحصن/, yakun: /يكن/,
  yudkhalun: /يدخلون/, nutihim: /نؤتيهم/,
  shanaan: /شنءان/, arjulikum: /رجل/, "yah-yadi": /يدي/, risalatihi: /رسال/,
  aqadtum: /عقدتم/, ustuhikka: /ستحق/, "al-awwalin": /أولين/,
  "imala-rama": /رمى/, "imala-ama": /أعمى/, "imala-naa": /نءا/,
  "imala-suwa": /سوى/, "imala-suda": /سدى/, "imala-har": /هار/, "imala-ran": /ران/,
  yasrif: /يصرف/, fitnatahum: /فتنتهم/, nukadhdhibu: /نكذب/, nakunu: /نكون/,
  yaqilun: /يعقلون/, liyastabin: /يستبين/, khifyah: /خفية/,
  sudfayn: /صدفين/, "atuni-after-radman": /توني/, "atuni-after-qala": /توني/,
  arina: /رنا/, "interrogative-aajamiyy": /عجمي/, "an-kana": /أن/,
  yuaddihi: /يؤده/, nuwallihi: /نوله/, nuslihi: /نصله/,
  "nutihi-minha": /نؤته/, alqihi: /ألقه/, yattaqhi: /يتقه/,
  "fihi-muhanan": /فيه/, yardahu: /يرضه/, yarahu: /يره/, arjih: /أرجه/,
  liyunzira: /ينذر/, baynakum: /بينكم/, innaha: /أنها/, munzal: /منزل/, hurrima: /حرم/,
  "risalatihi-anam": /رسٰل/, harajan: /حرج/, yassaadu: /يصٰعد/,
  nahshuruhum: /نحشرهم/, naqulu: /نقول/, "takun-maytah": /تكن/,
  yalamun: /يعلمون/, yughshi: /يغشي/, ainnakum: /أءنكم/, ainna: /أءن/,
  talaqqaf: /تلقف/,
  yarishun: /يعرشون/, "ibna-ummi": /[أؤ]م/, madhirah: /معذرة/, bais: /بيءس/,
  yumsikun: /يمسكون/, shirkan: /شرك/, muhin: /موهن/, kayda: /كيد/,
  "inna-after-muhin": /إن/, hayıya: /حۦي/, tahsabanna: /تحسبن/, silm: /سلم/, mutimm: /متم/, nurahu: /نوره/, aamantum: /ءأٰمنتم/, tamanna: /تأمنا/,
  ashiratukum: /عشيرٰتكم/, yadillu: /يضل/, salawatika: /صلوٰت/, murjaun: /مرجءون/,
  juruf: /جرف/, tuqattaa: /تقطع/, tazighu: /تزيغ/, nufassilu: /نفصل/,
  matau: /متٰع/, yihiddi: /يهدي/, najaalu: /نجعل/, nunajji: /ننج/,
  faamiyat: /فعميت/, "kulli-zawjayn": /كل/, mujraha: /مجرىٰها/, thamud: /ثمود/,
  yaqubu: /يعقوب/, saidu: /سعدوا/, "in-kullan": /إن/, yarjiu: /يرجع/, "yamalun-final-hud": /يعملون/,
};
const path = "vendor/riwayat/kfgqpc/shouba/ShoubaData08.json";
it.skipIf(!existsSync(path))("locates the cited farsh and hāʾ cases in Shuʿbah's text", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const verses = new Map(rows.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const failures: string[] = [];
  for (const entry of SHUBAH_FARSH) {
    const raw = verses.get(`${entry.surah}:${entry.ayah}`);
    if (!raw) { failures.push(`${entry.surah}:${entry.ayah}:missing`); continue; }
    const text = raw.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const word = tokenizeKfgqpcUthmani(text).words[entry.wordIndex];
    const skeleton = word?.letters.map((letter) => String.fromCodePoint(letter.base)).join("") ?? "";
    if (!lexical[entry.word]?.test(skeleton)) failures.push(`${entry.surah}:${entry.ayah}:${entry.wordIndex}:${entry.word}`);
  }
  for (const entry of SHUBAH_HA_KINAYAH) for (const location of entry.locations) {
    const raw = verses.get(`${location.surah}:${location.ayah}`);
    if (!raw) { failures.push(`${location.surah}:${location.ayah}:missing`); continue; }
    const text = raw.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const words = tokenizeKfgqpcUthmani(text).words;
    for (const index of location.wordIndices) {
      const skeleton = words[index]?.letters.map((letter) => String.fromCodePoint(letter.base)).join("") ?? "";
      if (!lexical[entry.word]?.test(skeleton)) failures.push(`${location.surah}:${location.ayah}:${index}:${entry.word}`);
    }
  }
  expect(failures).toEqual([]);
});

it.skipIf(!existsSync(path))("finds every occurrence of the cited luluʾ lexical family", () => {
  const rows: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const found: string[] = [];
  for (const row of rows) {
    const text = row.aya_text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "");
    const words = tokenizeKfgqpcUthmani(text).words;
    for (const word of words) {
      const skeleton = word.letters.map((letter) => String.fromCodePoint(letter.base)).join("");
      if (/^(?:و)?(?:ٱل)?لول[ءؤ]/u.test(skeleton)) found.push(`${row.sura_no}:${row.aya_no}:${word.index}`);
    }
  }
  const cited = SHUBAH_FARSH.filter((entry) => entry.word === "lulu-first-hamzah")
    .map((entry) => `${entry.surah}:${entry.ayah}:${entry.wordIndex}`);
  expect(found).toEqual(cited);
}, 120_000);

const hafsPath = "vendor/riwayat/kfgqpc/hafs/hafsData_v18.json";
it.skipIf(!existsSync(path) || !existsSync(hafsPath))("checks written evidence for the selected cited lexical cases", () => {
  const shubah: Array<{ sura_no: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(path, "utf8"));
  const hafs: Array<{ sora: number; aya_no: number; aya_text: string }> = JSON.parse(readFileSync(hafsPath, "utf8"));
  const sMap = new Map(shubah.map((row) => [`${row.sura_no}:${row.aya_no}`, row.aya_text]));
  const hMap = new Map(hafs.map((row) => [`${row.sora}:${row.aya_no}`, row.aya_text]));
  const kinds = new Set(["qarh", "mubayyinah", "jibril", "lulu-first-hamzah", "mayyit-indefinite", "zakariyya", "wadaatu", "am-yaqulun", "liyubayyinunna", "yaktumunahu", "yaslawna", "ahalla", "ahsanna", "yakun", "yudkhalun", "nutihim", "shanaan", "arjulikum", "aqadtum", "risalatihi", "ustuhikka", "imala-rama", "imala-ama", "imala-naa", "imala-har", "imala-ran"]);
  for (const entry of SHUBAH_FARSH.filter((row) => kinds.has(row.word) || row.word.startsWith("yah-"))) {
    const ref = `${entry.surah}:${entry.ayah}`;
    const word = (text: string) => tokenizeKfgqpcUthmani(text.replace(/[ \u00a0][\u0660-\u0669]+$/u, "")).words[entry.wordIndex]!;
    const a = word(sMap.get(ref)!), b = word(hMap.get(ref)!);
    if (entry.word.startsWith("imala-")) {
      const base = entry.word === "imala-naa" ? HAMZA : entry.word === "imala-har" ? HEH : entry.word === "imala-ran" ? REH : MEEM;
      expect(a.letters.find((letter) => letter.base === base)?.hints, ref).toContain(0x065c);
      expect(b.letters.flatMap((letter) => letter.hints), ref).not.toContain(0x065c);
    } else if (entry.word.startsWith("yah-")) {
      const shubahLast = a.letters.at(-1), hafsLast = b.letters.at(-1);
      expect(shubahLast?.base, ref).toBe(YEH);
      if (entry.word === "yah-ibadi") {
        expect(shubahLast?.vowel, ref).toBe("fatha");
        expect(hafsLast?.base, ref).not.toBe(YEH);
      } else {
        expect(hafsLast?.base, ref).toBe(YEH);
        expect(shubahLast?.vowel, ref).toBe(entry.word === "yah-ahdi" ? "fatha" : null);
        expect(hafsLast?.vowel, ref).toBe(entry.word === "yah-ahdi" ? null : "fatha");
      }
    } else if (entry.word === "qarh" || entry.word === "mubayyinah") {
      const base = entry.word === "qarh" ? QAF : YEH;
      expect(a.letters.find((letter) => letter.base === base)?.vowel, ref).toBe(entry.word === "qarh" ? "damma" : "fatha");
      expect(b.letters.find((letter) => letter.base === base)?.vowel, ref).toBe(entry.word === "qarh" ? "fatha" : "kasra");
    } else if (entry.word === "jibril") {
      for (const base of [JEEM, REH]) {
        expect(a.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("fatha");
        expect(b.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("kasra");
      }
    } else if (entry.word === "lulu-first-hamzah") {
      const firstLam = a.letters.findIndex((letter, i) => letter.base === LAM && a.letters[i + 1]?.base === WAW);
      expect(firstLam, ref).toBeGreaterThanOrEqual(0);
      expect(b.letters[firstLam + 1]?.base, ref).toBe(WAW_HAMZA);
    } else if (entry.word === "mayyit-indefinite") {
      expect(a.letters.find((letter) => letter.base === YEH), ref).toMatchObject({ sukun: true, shadda: false });
      expect(b.letters.find((letter) => letter.base === YEH), ref).toMatchObject({ vowel: "kasra", shadda: true });
    } else if (entry.word === "zakariyya") {
      const nominative = ["3:37:12", "3:38:2", "19:7:0"].includes(`${ref}:${entry.wordIndex}`);
      expect(a.letters.find((letter) => letter.base === HAMZA)?.vowel, ref).toBe(nominative ? "damma" : "fatha");
      expect(b.letters.some((letter) => letter.base === HAMZA), ref).toBe(false);
    } else if (entry.word === "wadaatu") {
      expect(a.letters.find((letter) => letter.base === AIN), ref).toMatchObject({ sukun: true });
      expect(a.letters.find((letter) => letter.base === TEH)?.vowel, ref).toBe("damma");
      expect(b.letters.find((letter) => letter.base === AIN)?.vowel, ref).toBe("fatha");
      expect(b.letters.find((letter) => letter.base === TEH), ref).toMatchObject({ sukun: true });
    } else if (entry.word === "ahalla" || entry.word === "ahsanna") {
      const other = entry.word === "ahalla" ? HAH : SAD;
      expect(a.letters.find((letter) => letter.base === ALEF_HAMZA_ABOVE)?.vowel, ref).toBe("fatha");
      expect(a.letters.find((letter) => letter.base === other)?.vowel, ref).toBe("fatha");
      expect(b.letters.find((letter) => letter.base === ALEF_HAMZA_ABOVE)?.vowel, ref).toBe("damma");
      expect(b.letters.find((letter) => letter.base === other)?.vowel, ref).toBe("kasra");
    } else if (entry.word === "yaslawna" || entry.word === "yudkhalun") {
      expect(a.letters.find((letter) => letter.base === YEH)?.vowel, ref).toBe("damma");
      expect(b.letters.find((letter) => letter.base === YEH)?.vowel, ref).toBe("fatha");
      if (entry.word === "yudkhalun") {
        expect(a.letters.find((letter) => letter.base === KHAH)?.vowel, ref).toBe("fatha");
        expect(b.letters.find((letter) => letter.base === KHAH)?.vowel, ref).toBe("damma");
      }
    } else if (entry.word === "yakun" || entry.word === "nutihim") {
      expect(a.letters[0]?.base, ref).toBe(entry.word === "yakun" ? YEH : NOON);
      expect(b.letters[0]?.base, ref).toBe(entry.word === "yakun" ? TEH : YEH);
    } else if (entry.word === "shanaan") {
      expect(a.letters.find((letter) => letter.base === NOON), ref).toMatchObject({ sukun: true });
      expect(b.letters.find((letter) => letter.base === NOON)?.vowel, ref).toBe("fatha");
    } else if (entry.word === "arjulikum" || entry.word === "risalatihi") {
      const base = entry.word === "arjulikum" ? LAM : TEH;
      expect(a.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("kasra");
      expect(b.letters.find((letter) => letter.base === base)?.vowel, ref).toBe("fatha");
    } else if (entry.word === "aqadtum") {
      expect(a.letters.find((letter) => letter.base === QAF)?.shadda, ref).toBe(false);
      expect(b.letters.find((letter) => letter.base === QAF)?.shadda, ref).toBe(true);
    } else if (entry.word === "ustuhikka") {
      expect(a.letters.find((letter) => letter.base === TEH)?.vowel, ref).toBe("damma");
      expect(a.letters.find((letter) => letter.base === HAH)?.vowel, ref).toBe("kasra");
      expect(b.letters.find((letter) => letter.base === TEH)?.vowel, ref).toBe("fatha");
      expect(b.letters.find((letter) => letter.base === HAH)?.vowel, ref).toBe("fatha");
    } else {
      expect(a.letters.some((letter) => letter.base === YEH), ref).toBe(true);
      expect(b.letters.some((letter) => letter.base === TEH), ref).toBe(true);
    }
  }
});
