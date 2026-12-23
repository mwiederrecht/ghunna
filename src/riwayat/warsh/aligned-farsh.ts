import type { AlignmentPolicy } from "../common/verse-alignment.js";
const differingSurahs=new Set([9,21,33,39,61,90,104]);

/** Reference-scoped Nāfiʿ differences. Shāṭibiyyah 644 and al-Wāfī on
 * 644–645 identify the shared initial hamzah despite a different verb.
 * Lines 220 and 1114 and al-Wāfī record differing origins/readings at the
 * other two sites; Ḥafṣ's hamzah is not decisive for the unhamzated form. */
export const NAFI_ALIGNMENT_POLICY:AlignmentPolicy=Object.freeze({
  allowAdjacentWeak:true,
  mayRejectSourceInSurah:(surah:number)=>differingSurahs.has(surah),
  followingWordException:(surah:number,targetAyah:number,targetIndex:number,sourceAyah:number,sourceIndex:number)=>
    surah===6&&targetAyah===64&&targetIndex===11&&sourceAyah===63&&sourceIndex===11,
  rejectSource:(surah:number,targetAyah:number,targetIndex:number,sourceAyah:number,sourceIndex:number)=>
    (surah===90&&targetAyah===20&&targetIndex===2&&sourceAyah===20&&sourceIndex===2)||
    (surah===104&&targetAyah===8&&targetIndex===2&&sourceAyah===8&&sourceIndex===2)||
    // Prophet, Zakariyyāʾ, and the two-word anṣār phrase: lines
    // 458–459, 553, and 1071; see al-Wāfī on those lines.
    (surah===9&&targetAyah===61&&targetIndex===3&&sourceAyah===61&&sourceIndex===3)||
    (surah===21&&targetAyah===88&&targetIndex===0&&sourceAyah===89&&sourceIndex===0)||
    (surah===33&&targetAyah===53&&targetIndex===30&&sourceAyah===53&&sourceIndex===30)||
    (surah===39&&targetAyah===66&&targetIndex===7&&sourceAyah===69&&sourceIndex===7)||
    (surah===61&&targetAyah===14&&(targetIndex===4||targetIndex===5)&&sourceAyah===14&&sourceIndex===targetIndex),
});
