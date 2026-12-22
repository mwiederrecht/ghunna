/**
 * Word times for the recordings we stream. Times come from our own Quran Timings
 * Library (machine-aligned, CC BY 4.0); audio is never copied here.
 * With GHUNNA_TIMINGS set to a folder of <reciter>/<NNN>.json the cache
 * site/learn/data/clips.json is refilled; without it the committed cache is used.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { getVerseText } from "../../src/index.js";
import type { Ref } from "./quran.mts";

export const RECITERS: Array<{ id: string; en: string; ar: string; host: string; style?: string; url: string }> = [
  { id: "6", en: "Mahmoud Khalil al-Husary", ar: "محمود خليل الحصري", host: "quranicaudio.com", url: "https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/{n}.mp3" },
  { id: "13", en: "Saad al-Ghamdi", ar: "سعد الغامدي", host: "quranicaudio.com", url: "https://download.quranicaudio.com/quran/sa3d_al-ghaamidi/complete//{nnn}.mp3" },
  { id: "7", en: "Mishary Rashid al-Afasy", ar: "مشاري راشد العفاسي", host: "quranicaudio.com", url: "https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/{n}.mp3" },
  { id: "9008", en: "Maher al-Muaiqly", ar: "ماهر المعيقلي", host: "quranicaudio.com", url: "https://download.quranicaudio.com/quran/maher_256/{nnn}.mp3" },
  { id: "1", en: "Abdul Basit Abdus Samad (slow, mujawwad)", ar: "عبد الباسط عبد الصمد (مجوّد)", host: "quranicaudio.com", url: "https://download.quranicaudio.com/qdc/abdul_baset/mujawwad/{n}.mp3" },
  { id: "9002", en: "Muhammad al-Luhaidan", ar: "محمد اللحيدان", host: "mp3quran.net", url: "https://cdn.mp3quran.net/audio/muhammad-luhaidan/r1/{nnn}.mp3" },
];
/** Other recitations: whole ayahs by one reciter, with the host's own ayah times. */
const husary = (id: string, dir: string, en: string, ar: string) => ({ id, en: `Mahmoud Khalil al-Husary (${en})`, ar: `محمود خليل الحصري (${ar})`, host: "mp3quran.net", url: `https://cdn.mp3quran.net/audio/mahmoud-husary/${dir}/{nnn}.mp3` });
export const OTHER = [husary("warsh", "r3", "Warsh", "ورش"), husary("qalun", "r5", "Qalun", "قالون"), husary("duri", "r4", "al-Duri", "الدوري")];
export const readings: { phrases: Record<string, { t: string; b: number[]; u: number; d: string }>; audio: Record<string, { at: [number, number]; words: string[] }> } = JSON.parse(readFileSync("site/learn/data/readings.json", "utf8"));
export function otherClip(r: string, v: string): number[] | null {
  const k = `${r}/${v}`, a = readings.audio[k]; if (!a) throw new Error(`no recording ${k}`);
  const [f, t] = a.at, at = `${f}-${t}`, seen = CHECKS[k];
  if (seen?.at === at) return seen.ok ? [f, t, f, t] : null;
  if (HEARD) return null;
  listed.set(k, { k, url: OTHER.find((x) => x.id === r)!.url.replace("{nnn}", v.split(":")[0]!.padStart(3, "0")), t: [f, t, f, t], w: [1, a.words.length], text: a.words });
  return [f, t, f, t];
}
/** --heard: offer only clips that have already been heard and found right; the rest wait, their words stay on the page */
const HEARD = process.argv.includes("--heard");
const CACHE = "site/learn/data/clips.json";
const cache: Record<string, number[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const used = new Set<string>();
const DIR = process.env.GHUNNA_TIMINGS;
const files = new Map<string, any>();
/** [from, to, ayah from, ayah to] in ms, or null when this reciter has no clean single reading of the phrase. */
export function clip(rec: string, r: Ref): number[] | null {
  const k = `${rec}/${r.s}:${r.a}:${r.w1}-${r.w2}`;
  if (DIR) {
    const f = `${DIR}/${rec}/${String(r.s).padStart(3, "0")}.json`;
    if (!files.has(f)) files.set(f, existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null);
    const v = files.get(f)?.v.find((x: any) => x[0] === r.a);
    const segs = (v?.[3] ?? []).filter((x: number[]) => x[0]! >= r.w1 && x[0]! <= r.w2);
    delete cache[k];
    if (v && segs.length === r.w2 - r.w1 + 1 && segs.every((x: number[], i: number) => x[0] === r.w1 + i))
      cache[k] = [segs[0][1], segs.at(-1)[2], v[1], v[2]];
  }
  const c = cache[k] ?? null;
  const seen = c && CHECKS[k]?.at === c[0] + "-" + c[1] ? CHECKS[k] : null;
  if (seen ? !seen.ok : HEARD) return null; // heard and found wrong: never offered
  return c && seen?.use ? [...seen.use, c[2]!, c[3]!] : c; // or a cut moved a little, and heard to be right
}
/**
 * Every clip we publish is listened to by speech recognition (tools/learn/check-clips.py),
 * and the verdict is kept here. A failed clip is not offered; an unchecked one stops a deploy.
 */
const CHECKFILE = "site/learn/data/clip-checks.json";
const CHECKS: Record<string, { ok: boolean; at: string; use?: [number, number] }> = existsSync(CHECKFILE) ? JSON.parse(readFileSync(CHECKFILE, "utf8")) : {};
const listed = new Map<string, any>();
/** the clip is really on a page: keep it, and list it for checking */
export function publish(rec: string, r: Ref): void {
  const k = `${rec}/${r.s}:${r.a}:${r.w1}-${r.w2}`, c = cache[k]; if (!c) return;
  used.add(k);
  if (CHECKS[k]?.at === c[0] + "-" + c[1]) return;
  const x = RECITERS.find((y) => y.id === rec)!;
  listed.set(k, { k, url: x.url.replace("{nnn}", String(r.s).padStart(3, "0")).replace("{n}", String(r.s)), t: c, w: [r.w1, r.w2], text: getVerseText(r.s, r.a).split(" ").slice(r.a === 1 && r.s !== 1 && r.s !== 9 ? 4 : 0) });
}
export function unchecked(): number { writeFileSync("site/clips-to-check.json", JSON.stringify([...listed.values()])); return listed.size; }
export function saveClips(): number {
  const keep = Object.fromEntries([...used].sort().filter((k) => cache[k]).map((k) => [k, cache[k]!]));
  if (DIR) writeFileSync(CACHE, JSON.stringify(keep));
  return Object.keys(keep).length;
}
