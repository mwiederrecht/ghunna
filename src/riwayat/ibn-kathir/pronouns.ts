/** Wāfī 111–115 and 158–167. The lexical input is a single underlying
 * vocalized word, before boundary assimilation and after lexical changes.
 * Normalize outcome signs away even when the caller supplied a print word. */
export function lexicalWord(word: string) {
  return word.normalize("NFD").replace(/[ـٓۖ-ْۭ]/gu, "").normalize("NFC");
}
export function consonants(word: string) {
  return lexicalWord(word).replace(/[^ء-غف-يٱٮ]/gu, "");
}

export type Suffix = "ha" | "demonstrative" | "mim";
export function linkingSuffix(word: string): Suffix | undefined {
  const key = lexicalWord(word);
  const stem = consonants(key);
  if (/[كت]ُّ?مُ?$/u.test(key) || /ه[ُِ]مُ?$/u.test(key)) {
    // حكم and كتم end in a radical mīm. Bukm has no ḍamma on kāf.
    if (!/(حكم|كتم)$/u.test(stem)) return "mim";
  }
  if (!/ه[ُِ]$/u.test(key)) return;
  // Words with radical hāʾ, including the apocopated forms of انتهى.
  // Do not exclude a second, suffixed hāʾ (e.g. وجهه).
  if (/(?:لله|إله|وجه|وجوه|فوكه|فواكه|نفقه|نته)$/u.test(stem)) return;
  // Abū Shāma on 158 explicitly extends the link to the demonstrative.
  return stem.endsWith("هذه") ? "demonstrative" : "ha";
}

export type Junction = "stop" | "sakin" | "moving" | "hamza" | "bazzi-ta";
export function linkReading(suffix: Suffix, junction: Junction, vowel: "damma" | "kasra" = "damma") {
  const mim = suffix === "mim";
  const stopped = junction === "stop";
  const lengthen = !stopped && junction !== "sakin";
  // 533, al-Taysīr 1:29–30. The tāʾ of talahhā doubles AFTER the link.
  return {
    lines: junction === "bazzi-ta" ? [158, 159, 533] : mim ? [111, 112, 113, 114, 115] : [158, 159],
    vowel: stopped ? "sukun" : mim ? "damma" : suffix === "demonstrative" ? "kasra" : vowel,
    carrier: !lengthen ? undefined : mim || (suffix === "ha" && vowel === "damma") ? "waw" : "ya",
    counts: !lengthen ? 0 : junction === "bazzi-ta" ? 6 : 2,
    cause: !lengthen ? undefined : junction === "hamza" ? "munfasil" : junction === "bazzi-ta" ? "lazim" : "sila",
  } as const;
}
