/**
 * Word times for the recordings we stream. Times come from our own Quran Timings
 * Library (machine-aligned, CC BY 4.0); audio is never copied here.
 * With GHUNNA_TIMINGS set to a folder of <reciter>/<NNN>.json the cache
 * site/learn/data/clips.json is refilled; without it the committed cache is used.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import type { Ref } from "./quran.mts";

export const RECITERS: Array<{ id: string; en: string; ar: string; host: string; style?: string; url: string }> = [
  { id: "6", en: "Mahmoud Khalil al-Husary", ar: "محمود خليل الحصري", host: "quranicaudio.com", url: "https://download.quranicaudio.com/qdc/khalil_al_husary/murattal/{n}.mp3" },
  { id: "13", en: "Saad al-Ghamdi", ar: "سعد الغامدي", host: "quranicaudio.com", url: "https://download.quranicaudio.com/quran/sa3d_al-ghaamidi/complete//{nnn}.mp3" },
  { id: "7", en: "Mishary Rashid al-Afasy", ar: "مشاري راشد العفاسي", host: "quranicaudio.com", url: "https://download.quranicaudio.com/qdc/mishari_al_afasy/murattal/{n}.mp3" },
  { id: "9008", en: "Maher al-Muaiqly", ar: "ماهر المعيقلي", host: "quranicaudio.com", url: "https://download.quranicaudio.com/quran/maher_256/{nnn}.mp3" },
  { id: "1", en: "Abdul Basit Abdus Samad (slow, mujawwad)", ar: "عبد الباسط عبد الصمد (مجوّد)", host: "quranicaudio.com", url: "https://download.quranicaudio.com/qdc/abdul_baset/mujawwad/{n}.mp3" },
  { id: "9002", en: "Muhammad al-Luhaidan", ar: "محمد اللحيدان", host: "mp3quran.net", url: "https://cdn.mp3quran.net/audio/muhammad-luhaidan/r1/{nnn}.mp3" },
];
const CACHE = "site/learn/data/clips.json";
const cache: Record<string, number[]> = existsSync(CACHE) ? JSON.parse(readFileSync(CACHE, "utf8")) : {};
const used = new Set<string>();
const DIR = process.env.GHUNNA_TIMINGS;
const files = new Map<string, any>();
/** [from, to, ayah from, ayah to] in ms, or null when this reciter has no clean single reading of the phrase. */
export function clip(rec: string, r: Ref): number[] | null {
  const k = `${rec}/${r.s}:${r.a}:${r.w1}-${r.w2}`;
  used.add(k);
  if (DIR) {
    const f = `${DIR}/${rec}/${String(r.s).padStart(3, "0")}.json`;
    if (!files.has(f)) files.set(f, existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null);
    const v = files.get(f)?.v.find((x: any) => x[0] === r.a);
    const segs = (v?.[3] ?? []).filter((x: number[]) => x[0]! >= r.w1 && x[0]! <= r.w2);
    delete cache[k];
    if (v && segs.length === r.w2 - r.w1 + 1 && segs.every((x: number[], i: number) => x[0] === r.w1 + i))
      cache[k] = [segs[0][1], segs.at(-1)[2], v[1], v[2]];
  }
  return cache[k] ?? null;
}
export function saveClips(): number {
  const keep = Object.fromEntries([...used].sort().filter((k) => cache[k]).map((k) => [k, cache[k]!]));
  if (DIR) writeFileSync(CACHE, JSON.stringify(keep));
  return Object.keys(keep).length;
}
