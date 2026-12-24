import { inclination, type InclinationInput } from "./inclination.js";

/** Inclusive ranges of *Basran* verse heads, mapped from the named lists
 * under each surah in al-Budur al-zahira, "Ru'us al-ayi al-mumala".
 * Only use for the last word of a verse in that count. In particular,
 * Ta Ha begins with li-tashqa and includes minni hudan and al-dunya.
 * The ending -u-ha of fa-aqaruha in al-Shams has no eligible alif.
 * 306–308, 316–317 with al-Wafi and al-Nashr II 79–80. */
type Range = readonly [first: number, last: number];
export const BASRAN_ALIF_HEADS: Readonly<Partial<Record<number, readonly Range[]>>> = {
  20: [[1,12],[14,23],[35,37],[40,40],[42,82],[87,87],[90,90],[113,122],[124,134]],
  53: [[1,55]], 70: [[15,18]], 75: [[30,39]], 79: [[15,32],[34,45]],
  80: [[1,10]], 87: [[1,19]], 91: [[1,13],[15,16]], 92: [[1,21]], 93: [[1,8]], 96: [[6,14]],
};

type Context = Pick<InclinationInput,"transmitter"|"connected"|"following"|"followingIsJalala">;

/** Supply plain base letters with maqsurah preserved. The alif of an
 * accusative stop replacement is outside these ranges. The six original
 * alifs with tanwin come back at a stop (337–338). Both Tuwa occurrences
 * have no tanwin for this reader (872–873). An attached -ha protects the
 * earlier alif even before a word beginning with a sakin. */
export function basranHeadReading(surah: number, ayah: number, bases: string, context: Context) {
  if (!BASRAN_ALIF_HEADS[surah]?.some(([start,end])=>start <= ayah && ayah <= end)) return;
  const attached = surah === 91 || (surah === 79 && (ayah >= 41 || ayah >= 27 && ayah <= 32));
  const stem = attached ? bases.replace(/ها$/u,"") : bases;
  return inclination({
    ...context,
    lexicalCase: surah === 53 && ayah === 11 ? "raa" : "eleven-surah-verse-end",
    alifFollowedByAttachedPronoun: attached,
    alifAfterRa: /ر[اىي]$/u.test(stem),
    alifIsTanwinReplacement: false,
    alifFollowedByTanwin: surah === 20 && [9,57,58,120,127].includes(ayah) || surah === 75 && ayah === 35,
  });
}
