/** Caller-supplied KFGQPC records. No corpus text is bundled here. */
export interface RiwayahCorpus {
  readonly size: number;
  get(surah: number, ayah: number): string | undefined;
}

/**
 * Load a KFGQPC JSON array, preserving the Qur'an text exactly. The final
 * space and Arabic-Indic verse number are metadata. Both U+0020 and U+00A0
 * occur as separators in Warsh v10; internal spaces must not be normalized.
 * Loading a corpus does not imply support for annotating its text profile.
 */
export function loadRiwayahCorpus(input: unknown): RiwayahCorpus {
  const rows: unknown = typeof input === "string" ? JSON.parse(input) : input;
  if (!Array.isArray(rows) || rows.length === 0) throw new TypeError("Expected a nonempty KFGQPC record array");
  const verses = new Map<string, string>();
  for (const item of rows) {
    if (item === null || typeof item !== "object") throw new TypeError("Invalid KFGQPC record");
    const { sura_no: surah, aya_no: ayah, aya_text: text } = item as Record<string, unknown>;
    if (!Number.isInteger(surah) || (surah as number) < 1 || (surah as number) > 114 ||
        !Number.isInteger(ayah) || (ayah as number) < 1 || typeof text !== "string") {
      throw new TypeError("Invalid KFGQPC verse reference or text");
    }
    const key = `${surah}:${ayah}`;
    const match = /^(.*)[ \u00a0]([\u0660-\u0669]+)$/u.exec(text);
    if (!match || !match[1] || Number([...match[2]!].map((digit) => digit.codePointAt(0)! - 0x0660).join("")) !== ayah) {
      throw new TypeError(`Invalid verse-number suffix at ${key}`);
    }
    if (verses.has(key)) throw new TypeError(`Duplicate verse ${key}`);
    verses.set(key, match[1]);
  }
  return Object.freeze({ size: verses.size, get: (surah: number, ayah: number) => verses.get(`${surah}:${ayah}`) });
}
