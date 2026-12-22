/** Colour family of a rule: the same families and colours as mushaftajweed.com. */
export function familyOf(id: string): string {
  if (/^madd-lazim/.test(id)) return "madd6";
  if (/^(madd-muttasil|madd-munfasil|madd-arid|madd-lin)/.test(id)) return "madd45";
  if (/^(madd-tabii|madd-badal|madd-iwad)/.test(id)) return "madd2";
  if (/^(ghunnah|idgham-bighunnah|ikhfa|iqlab|idgham-shafawi)/.test(id)) return "ghunnah";
  if (/^(silent|hamzat-wasl|idgham-bila|idgham-mith|idgham-muta|lam-shamsiyyah)/.test(id)) return "gray";
  if (/^(tafkhim-istila|ra-tafkhim|lam-jalalah-tafkhim)/.test(id)) return "tafkhim";
  if (/^qalqalah/.test(id)) return "qalq";
  if (/^(sakt|rawm|ishmam|bayan|ra-takrir|waqf-ta)/.test(id)) return "perf";
  return "izhar";
}
