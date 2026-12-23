/** Nāfiʿ's named difference in 6:64 (Kufan 6:63): Shāṭibiyyah 644,
 * al-Wāfī on 644–645. Only the initial qaṭʿ correspondence is shared;
 * callers must not infer the rest of one form from the other. */
export function nafiFollowingWordException(
  surah:number, targetAyah:number, targetIndex:number, sourceAyah:number, sourceIndex:number,
):boolean {
  return surah===6 && targetAyah===64 && targetIndex===11 && sourceAyah===63 && sourceIndex===11;
}
