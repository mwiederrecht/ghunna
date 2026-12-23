import type { AlignmentPolicy } from "../common/verse-alignment.js";
const differingSurahs=new Set([9,21,33,39,61,90,104]);

/** Reference-scoped Nāfiʿ differences. Shāṭibiyyah 644 and al-Wāfī on
 * 644–645 identify the shared initial hamzah despite a different verb.
 * Lines 220 and 1114 and al-Wāfī record differing origins/readings at the
 * other two sites; Ḥafṣ's hamzah is not decisive for the unhamzated form. */
export const NAFI_ALIGNMENT_POLICY:AlignmentPolicy=Object.freeze({
  allowAdjacentWeak:true,
  // Word divisions in the two editions, bounded in each stream by exact
  // neighbors. At 40:26 the conjunction itself differs (1010–1011); at
  // 72:16 the source writes the nūn assimilated into lām (286).
  wordGroups:(surah:number)=>surah===7 ? [{target:[{ayah:136,index:12}],source:[{ayah:137,index:12}],kind:"orthographic" as const,allowDifferentLetters:true}] :
    surah===15 ? [{target:[{ayah:7,index:0}],source:[{ayah:7,index:0},{ayah:7,index:1}],kind:"division" as const}] :
    surah===33 ? [{target:[{ayah:53,index:29}],source:[{ayah:53,index:29}],kind:"orthographic" as const,allowDifferentLetters:true}] :
    surah===37 ? [{target:[{ayah:17,index:0},{ayah:17,index:1}],source:[{ayah:17,index:0}],kind:"division" as const}] :
    surah===39 ? [{target:[{ayah:66,index:6}],source:[{ayah:69,index:6}],kind:"orthographic" as const,allowDifferentLetters:true}] :
    surah===40 ? [{target:[{ayah:26,index:12}],source:[{ayah:26,index:12},{ayah:26,index:13}],kind:"reading-and-division" as const}] :
    surah===41 ? [{target:[{ayah:50,index:5}],source:[{ayah:51,index:5},{ayah:51,index:6}],kind:"division" as const}] :
    surah===72 ? [{target:[{ayah:16,index:0},{ayah:16,index:1}],source:[{ayah:16,index:0}],kind:"division" as const,allowDifferentLetters:true}] : [],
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
