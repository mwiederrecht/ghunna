/** Readings shared by Shuʿbah and Ḥafṣ where the poem assigns the other
 * reading to a different reader. Applicability is the named lexical family,
 * not every word with a similar letter sequence. */
export const SHUBAH_SHARED_FARSH_FAMILIES = {
  pronounsAfterParticles: { line: 449, shubah: "huwa with ḍamma; hiya with kasra", hafs: "huwa with ḍamma; hiya with kasra" },
  thummaHuwa: { line: 450, shubah: "hāʾ with ḍamma", hafs: "hāʾ with ḍamma" },
  yumillaHuwa: { line: 450, shubah: "hāʾ with ḍamma", hafs: "hāʾ with ḍamma" },
  barikum: { line: 454, shubah: "full kasra on hamzah", hafs: "full kasra on hamzah" },
  yamurFamily: { line: 454, shubah: "full ḍamma on rāʾ", hafs: "full ḍamma on rāʾ" },
  nabiFamily: { line: 458, shubah: "replace the cited hamzah and merge the yāʾs where applicable", hafs: "replace the cited hamzah and merge the yāʾs where applicable" },
  yunazzilImperfect: { line: 468, shubah: "geminated zāy in the cited ḍamma-initial forms", hafs: "geminated zāy in the cited ḍamma-initial forms" },
  ibrahim: { line: 480, shubah: "hāʾ with kasra followed by long yāʾ", hafs: "hāʾ with kasra followed by long yāʾ" },
  quranFamily: { line: 502, shubah: "sākin rāʾ followed by realized hamzah in the Qurʾān lexical family", hafs: "sākin rāʾ followed by realized hamzah in the Qurʾān lexical family" },
  ana: { line: 521, shubah: "alif omitted in continuation, retained at a stop", hafs: "alif omitted in continuation, retained at a stop" },
  bazziTaForms: { line: 526, shubah: "the cited initial tāʾ is light", hafs: "the cited initial tāʾ is light" },
  tawrah: { line: 546, shubah: "open alif", hafs: "open alif" },
  muhsanat: { line: 596, shubah: "ṣād with fatḥa", hafs: "ṣād with fatḥa" },
} as const;

/** The caller has identified the independent pronoun anā. */
export function shubahAna(continues: boolean): { readonly line: 521; readonly finalAlif: "omit" | "retain" } {
  return { line: 521, finalAlif: continues ? "omit" : "retain" };
}
