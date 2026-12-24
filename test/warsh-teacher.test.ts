import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { annotateVerse } from "../src/verse.js";
import { WARSH_AZRAQ, type RiwayahParams } from "../src/riwayah.js";
import { loadRiwayahCorpus } from "../src/riwayat/common/kfgqpc-corpus.js";
import { tokenize } from "../src/tokenizer.js";

const path = "vendor/riwayat/kfgqpc/warsh/warshData_v10.json";
const corpus = existsSync(path) ? loadRiwayahCorpus(JSON.parse(readFileSync(path,"utf8"))) : undefined;
type Site = readonly [number, number, string];
type Row = { rule:string; positive:readonly Site[]; near:Site; reason:string; losesAtStop?:boolean; positiveStop?:boolean; nearStop?:boolean; startBefore?:boolean; singletonReason?:string; stopVowel?:"rawm"|"ishmam"; stopSelected?:string; params?:Partial<RiwayahParams> };
// Each near miss tests the named word, not the whole verse.
const rows:readonly Row[] = [
  {rule:"izhar-halqi",positive:[[1,6,"أَنْعَمْتَ"],[2,5,"سَوَآءٌ"],[2,6,"عَذَابٌ"]],near:[2,7,"مَنْ"],reason:"nūn before yāʾ merges instead of being clear"},
  {rule:"idgham-bighunnah",positive:[[2,4,"هُدىٗ"],[2,6,"غِشَٰوَةٞ"],[2,7,"مَنْ"]],near:[2,4,"مِّن"],reason:"nūn before rāʾ merges without ghunnah",losesAtStop:true},
  {rule:"idgham-bila-ghunnah",positive:[[2,1,"هُدىٗ"],[2,4,"مِّن"],[2,11,"وَلَٰكِن"]],near:[2,7,"مَنْ"],reason:"nūn before yāʾ merges with ghunnah",losesAtStop:true},
  {rule:"ikhfa-haqiqi",positive:[[2,2,"يُنفِقُونَ"],[2,3,"أُنزِلَ"],[2,5,"ءَآنذَرْتَهُمُۥٓ"]],near:[1,6,"أَنْعَمْتَ"],reason:"nūn before ʿayn is clear"},
  {rule:"iqlab",positive:[[2,9,"اَلِيمُۢ"],[2,17,"صُمُّۢ"],[2,18,"مُحِيطُۢ"]],near:[1,6,"أَنْعَمْتَ"],reason:"nūn before ʿayn is not before bāʾ",losesAtStop:true},
  {rule:"idgham-shafawi",positive:[[2,9,"قُلُوبِهِم"],[2,18,"ءَاذَانِهِم"],[2,28,"لَكُم"]],near:[2,7,"هُم"],reason:"mīm before bāʾ is concealed rather than merged",losesAtStop:true},
  {rule:"ikhfa-shafawi",positive:[[2,7,"هُم"],[2,32,"أَنۢبِئْهُم"],[2,48,"ذَٰلِكُم"]],near:[2,9,"قُلُوبِهِم"],reason:"mīm before mīm is merged",losesAtStop:true},
  {rule:"izhar-shafawi",positive:[[1,1,"اِ۬لْحَمْدُ"],[1,6,"أَنْعَمْتَ"],[1,7,"عَلَيْهِمْ"]],near:[2,9,"قُلُوبِهِم"],reason:"mīm before mīm is merged"},
  {rule:"qalqalah-sughra",positive:[[2,2,"رَزَقْنَٰهُمْ"],[2,3,"قَبْلِكَ"],[2,6,"أَبْصٰ۪رِهِمْ"]],near:[2,13,"قَالُو"],reason:"the qāf is moving, not sākin"},
  {rule:"lam-qamariyyah",positive:[[1,1,"اِ۬لْحَمْدُ"],[1,5,"اَ۬لْمُسْتَقِيمَ"],[1,7,"اِ۬لْمَغْضُوبِ"]],near:[1,2,"اَ۬لرَّحْمَٰنِ"],reason:"rāʾ is a sun letter"},
  {rule:"lam-shamsiyyah",positive:[[1,2,"اَ۬لرَّحْمَٰنِ"],[1,3,"اِ۬لدِّينِ"],[1,5,"اَ۬لصِّرَٰطَ"]],near:[1,1,"اِ۬لْحَمْدُ"],reason:"ḥāʾ is a moon letter"},
  {rule:"madd-muttasil",positive:[[2,4,"أُوْلَٰٓئِكَ"],[2,5,"سَوَآءٌ"],[2,12,"اَ۬لسُّفَهَآءُ"]],near:[2,2,"رَزَقْنَٰهُمْ"],reason:"the alif has no following hamzah in its word"},
  {rule:"madd-munfasil",positive:[[2,3,"بِمَآ"],[2,5,"عَلَيْهِمُۥٓ"],[2,6,"وَعَلَىٰٓ"]],near:[2,2,"رَزَقْنَٰهُمْ"],reason:"the alif is internal and not before a word-initial hamzah",losesAtStop:true},
  {rule:"madd-lin-mahmuz",positive:[[2,19,"شَےْءٖ"],[2,28,"شَےْءٍ"],[2,47,"شَئْاٗ"]],near:[18,57,"مَوْئِل"],reason:"mawʾil is the transmitted exception"},
  {rule:"tafkhim-istila",positive:[[1,5,"اَ۬لصِّرَٰطَ"],[1,6,"صِرَٰطَ"],[1,7,"غَيْرِ"]],near:[1,1,"لِلهِ"],reason:"the word contains no istiʿlāʾ letter"},
  {rule:"ghunnah-mushaddadah",positive:[[2,2,"وَمِمَّا"],[2,5,"إِنَّ"],[2,7,"اَ۬لنَّاسِ"]],near:[2,7,"وَمِنَ"],reason:"neither nūn nor mīm is doubled"},
  {rule:"dhawat-al-ya",positive:[[2,15,"بِالْهُد۪ىٰ"],[2,27,"فَأَحْي۪اكُمْ"],[2,28,"اَ۪سْتَو۪ىٰٓ"]],near:[2,2,"رَزَقْنَٰهُمْ"],reason:"the alif in the suffix is not a yāʾ-derived stem"},
  {rule:"hamzatayn-kalima",positive:[[2,5,"ءَآنذَرْتَهُمُۥٓ"],[2,139,"آٰنتُمُۥٓ"],[3,15,"اَوْ۟نَبِّئُكُم"]],near:[2,7,"ءَامَنَّا"],reason:"the initial hamzah is followed by its original long vowel"},
  {rule:"hamzatayn-kalimatayn",positive:[[2,12,"اَ۬لسُّفَهَآءُ"],[2,30,"هَٰٓؤُلَآءِ"],[2,132,"شُهَدَآءَ"]],near:[2,7,"مَنْ"],reason:"the first word does not end in hamzah",losesAtStop:true},
  {rule:"idgham-mithlayn",positive:[[2,15,"رَبِحَت"],[2,32,"اَقُل"],[2,59,"اَ۪ضْرِب"]],near:[2,91,"وَلَقَدْ"],reason:"dāl before jīm is not a pair of identical letters",losesAtStop:true},
  {rule:"idgham-riwayah",positive:[[2,50,"اَ۪تَّخَذتُّمُ"],[2,79,"اَتَّخَذتُّمْ"],[2,87,"بَل"]],near:[2,91,"وَلَقَدْ"],reason:"qad before jīm has a separate clear reading"},
  {rule:"imala-kubra",positive:[[20,1,"طَه۪"]],near:[2,6,"أَبْصٰ۪رِهِمْ"],reason:"the inclined vowel there is taqlīl, not imālah kubrā",singletonReason:"Ṭā Hā is the sole imālah-kubrā site"},
  {rule:"ishmam-vowel",positive:[[11,76,"س۬ےٓءَ"],[29,33,"س۬ےٓءَ"],[67,28,"س۬يَٓٔتْ"]],near:[2,10,"قِيلَ"],reason:"qīla is not one of these transmitted sīʾa forms"},
  {rule:"izhar-mutajanisayn",positive:[[11,42,"اِ۪رْكَبْ"],[19,1,"كَٓه۪ي۪عَٓصَٓ"]],near:[2,59,"اَ۪ضْرِب"],reason:"bāʾ before bāʾ merges",singletonReason:"the emitted corpus family has two sites"},
  {rule:"izhar-mutlaq",positive:[[2,84,"اِ۬لدُّنْي۪ا"],[2,85,"اَ۬لدُّنْي۪ا"],[2,113,"اِ۬لدُّنْي۪ا"]],near:[2,7,"مَنْ"],reason:"nūn and yāʾ are in separate words"},
  {rule:"izhar-riwayah",positive:[[2,91,"وَلَقَدْ"],[2,124,"وَإِذْ"],[2,165,"إِذْ"]],near:[2,87,"بَل"],reason:"this lām is merged with the following lām"},
  {rule:"lam-jalalah-tafkhim",positive:[[2,6,"اَ۬للَّهُ"],[2,8,"اَ۬للَّهَ"],[2,9,"اُ۬للَّهُ"]],near:[1,1,"لِلهِ"],reason:"a preceding kasrah makes the divine-name lām light"},
  {rule:"lam-jalalah-tarqiq",positive:[[1,1,"لِلهِ"],[2,7,"بِاللَّهِ"],[2,21,"لِلهِ"]],near:[2,6,"اَ۬للَّهُ"],reason:"the preceding vowel here is not kasrah"},
  {rule:"lam-tarqiq",positive:[[17,18,"يَصْلَيٰهَا"],[75,30,"صَلّ۪ىٰ"],[84,12,"وَيُصَلَّىٰ"]],near:[6,115,"مُفَصَّلا"],reason:"the open lām there has only the heavy reading"},
  {rule:"fath-ra",positive:[[4,36,"وَالْج۪ارِ"],[5,24,"جَبّ۪ارِينَ"],[26,130,"جَبّ۪ارِينَ"]],near:[2,6,"أَبْصٰ۪رِهِمْ"],reason:"its alif has fixed taqlīl",params:{jarJabbar:"fath"}},
  {rule:"madd-arid-lissukun",positive:[[1,1,"اِ۬لْعَٰلَمِينَ"],[1,2,"اِ۬لرَّحِيمِ"],[1,3,"اِ۬لدِّينِ"]],near:[1,2,"اَ۬لرَّحْمَٰنِ"],reason:"the following consonant remains moving in connection",positiveStop:true},
  {rule:"madd-iwad",positive:[[4,1,"رَقِيباٗ"],[4,2,"كَبِيراٗ"],[4,4,"مَّرِيٓـٔاٗ"]],near:[1,2,"اِ۬لرَّحِيمِ"],reason:"there is no fatḥ tanwīn to replace",positiveStop:true,nearStop:true},
  {rule:"madd-lazim-harfi-mukhaffaf",positive:[[2,1,"أَلَٓمِّٓ"],[3,1,"أَلَٓمِّٓ"],[7,1,"اَلَٓمِّٓصَٓ"]],near:[1,1,"اِ۬لْحَمْدُ"],reason:"this is an ordinary word rather than an opening letter name"},
  {rule:"madd-lazim-harfi-muthaqqal",positive:[[2,1,"أَلَٓمِّٓ"],[3,1,"أَلَٓمِّٓ"],[7,1,"اَلَٓمِّٓصَٓ"]],near:[1,1,"اِ۬لْحَمْدُ"],reason:"this is an ordinary word rather than an opening letter name"},
  {rule:"madd-lazim-kalimi-mukhaffaf",positive:[[2,5,"ءَآنذَرْتَهُمُۥٓ"],[2,30,"ان"],[2,139,"آٰنتُمُۥٓ"]],near:[2,7,"ءَامَنَّا"],reason:"this is an ordinary original badal, not a substituted hamzah before sākin"},
  {rule:"madd-lazim-kalimi-muthaqqal",positive:[[1,7,"اَ۬لضَّآلِّينَ"],[2,75,"لِيُحَآجُّوكُم"],[2,101,"بِضَآرِّينَ"]],near:[2,5,"ءَآنذَرْتَهُمُۥٓ"],reason:"the following nūn is not doubled"},
  {rule:"madd-lin",positive:[[55,15,"اُ۬لْمَغْرِبَيْنِ"],[90,8,"عَيْنَيْنِ"],[90,9,"وَشَفَتَيْنِ"]],near:[2,19,"شَےْءٖ"],reason:"līn before hamzah is the separate mahmūz family",positiveStop:true},
  {rule:"qalqalah-kubra",positive:[[2,124,"اِ۬لسُّجُودِ"],[2,164,"اُ۬لْعَذَابِ"],[2,165,"اُ۬لَاسْبَٰبُ"]],near:[2,124,"اِ۬لسُّجُودِ"],reason:"the final dāl is moving in connection",positiveStop:true},
  {rule:"qasr-ha-kinayah",positive:[[39,8,"يَرْضَهُ"]],near:[2,16,"حَوْلَهُۥ"],reason:"the ordinary pronominal hāʾ is linked",singletonReason:"yarḍahu is the only occurrence of this exception"},
  {rule:"ra-tafkhim",positive:[[1,1,"رَبِّ"],[1,2,"اَ۬لرَّحْمَٰنِ"],[1,5,"اَ۬لصِّرَٰطَ"]],near:[24,31,"اِ۬لِارْبَةِ"],reason:"the transferred original kasrah lightens the rāʾ"},
  {rule:"sakt",positive:[[69,28,"مَالِيَه"]],near:[69,18,"كِتَٰبِيَهْ"],reason:"the chosen source-valid junction keeps this hāʾ sākin",singletonReason:"this selected hāʾ junction is the sole emitted sakt"},
  {rule:"sila-ha-kinayah",positive:[[2,16,"حَوْلَهُۥ"],[2,21,"بِهِۦ"],[2,22,"مِّثْلِهِۦ"]],near:[39,8,"يَرْضَهُ"],reason:"yarḍahu is the transmitted qaṣr exception",losesAtStop:true},
  {rule:"sila-mim-jam",positive:[[2,5,"عَلَيْهِمُۥٓ"],[2,12,"لَهُمُۥٓ"],[2,13,"مَعَكُمُۥٓ"]],near:[2,9,"قُلُوبِهِم"],reason:"the following sound is mīm rather than qaṭʿ hamzah",losesAtStop:true},
  {rule:"silent",positive:[[2,4,"أُوْلَٰٓئِكَ"],[2,5,"كَفَرُواْ"],[2,8,"ءَامَنُواْ"]],near:[1,6,"صِرَٰطَ"],reason:"its written long alif is pronounced"},
  {rule:"surah-boundary",positive:[[1,7,"اَ۬لضَّآلِّينَ"],[2,285,"اِ۬لْكٰ۪فِرِينَ"],[3,200,"تُفْلِحُونَ"]],near:[1,2,"اَ۬لرَّحْمَٰنِ"],reason:"this word is not at a sūrah boundary"},
  {rule:"taamanna",positive:[[12,11,"تَامَ۬نَّا"]],near:[2,7,"ءَامَنَّا"],reason:"this word does not contain the same two nūns",singletonReason:"taʾmannā occurs once"},
  {rule:"taqlil",positive:[[2,6,"أَبْصٰ۪رِهِمْ"],[2,18,"بِالْكٰ۪فِرِينَ"],[2,19,"وَأَبْصٰ۪رِهِمُۥٓ"]],near:[1,1,"اِ۬لْعَٰلَمِينَ"],reason:"its alif does not belong to this inclination class"},
  {rule:"tashil-hamzah",positive:[[33,4,"اُ۬ل۪ےْ"],[58,2,"اَ۬ل۪ےْ"],[65,4,"وَال۪ےْ"]],near:[1,1,"اِ۬لْحَمْدُ"],reason:"the word has no softened hamzah"},
  {rule:"waqf-ta-marbuta",positive:[[53,56,"اِ۬لَازِفَةُ"],[53,57,"كَاشِفَةٌ"],[56,1,"اِ۬لْوَاقِعَةُ"]],near:[1,2,"اِ۬لرَّحِيمِ"],reason:"the final letter is mīm rather than tāʾ marbūṭah",positiveStop:true,nearStop:true},
  {rule:"waqf-ta-maftuha",positive:[[2,216,"رَحْمَتَ"],[2,229,"نِعْمَتَ"],[11,85,"بَقِيَّتُ"]],near:[1,6,"أَنْعَمْتَ"],reason:"anʿamta is a verb, not the written noun niʿmat",positiveStop:true,nearStop:true},
  {rule:"waqf-vowel",positive:[[1,2,"اِ۬لرَّحِيمِ"],[1,3,"اِ۬لدِّينِ"],[1,4,"نَسْتَعِينُ"]],near:[1,2,"اِ۬لرَّحِيمِ"],reason:"the case vowel is sounded in connection",positiveStop:true},
  {rule:"rawm",positive:[[1,2,"اِ۬لرَّحِيمِ"],[1,3,"اِ۬لدِّينِ"],[1,4,"نَسْتَعِينُ"]],near:[1,2,"اِ۬لرَّحِيمِ"],reason:"rawm is a stop method, not a connected reading",positiveStop:true,stopVowel:"rawm"},
  {rule:"ishmam",positive:[[1,4,"نَسْتَعِينُ"],[2,6,"عَظِيمٞ"],[2,19,"قَدِيرٞ"]],near:[1,4,"نَسْتَعِينُ"],reason:"ishmām is a stop method, not a connected reading",positiveStop:true,stopVowel:"ishmam"},
  {rule:"ya-idafah",positive:[[2,29,"إِنِّيَ"],[2,32,"إِنِّيَ"],[2,123,"عَهْدِيَ"]],near:[2,7,"وَمِنَ"],reason:"this word has no possessive yāʾ",stopSelected:"sukun"},
  {rule:"ya-zaidah",positive:[[2,185,"اَ۬لدَّاعِۦٓ"],[3,20,"اِ۪تَّبَعَنِۦ"],[11,46,"تَسْـَٔلَنِّۦ"]],near:[1,1,"رَبِّ"],reason:"this word has no added yāʾ",stopSelected:"hadhf"},
  {rule:"hamzat-wasl",positive:[[2,259,"اَ۪جْعَل"],[7,138,"اَ۪جْعَل"],[29,45,"اَ۟تْلُ"]],near:[18,91,"اَجْعَل"],reason:"the first-person verb has qaṭʿ, unlike the imperative"},
  // Al-Wāfī on 226: a transferred qaṭʿ returns at a fresh start; on
  // 898–899 he identifies the passive ʾudhina. A waṣl onset is distinct.
  {rule:"hamzat-qat",positive:[[2,48,"اٰلِ"],[19,2,"ا۪ذْ"],[22,37,"ا۟ذِنَ"]],near:[2,277,"اُ۪تَّقُواْ"],reason:"the imperative begins with waṣl, not a restored qaṭʿ",startBefore:true},
  {rule:"naql",positive:[[2,195,"يَكُنَ"],[3,75,"مَنَ"],[5,50,"تَتَّبِعَ"]],near:[20,24,"اِ۪شْرَحْ"],reason:"the imperative begins with waṣl rather than transferred qaṭʿ",losesAtStop:true},
  {rule:"ibdal-hamzah",positive:[[12,66,"لَتَاتُنَّنِے"],[15,24,"اَ۬لْمُسْتَٰخِرِينَ"],[20,46,"فَاتِيَٰهُ"]],near:[3,151,"مَأْو"],reason:"the shelter root is excluded from the general substitution"},
  // Al-Shāṭibiyyah 460 and al-Wāfī on that line: Nāfiʿ deletes the
  // medial hamzah of al-ṣābiʾīn / al-ṣābiʾūn in these three places.
  {rule:"hadhf-hamzah",positive:[[2,61,"وَالصَّٰبِينَ"],[5,71,"وَالصَّٰبُونَ"],[22,17,"وَالصَّٰبِينَ"]],near:[1,1,"اِ۬لْحَمْدُ"],reason:"this ordinary word does not have the deleted hamzah of al-ṣābiʾīn"},
  {rule:"madd-badal",positive:[[5,43,"اُوتِيتُمْ"],[6,159,"اِيمَٰنُهَا"],[7,38,"ا۟ول۪يٰهُمْ"]],near:[24,48,"ا۟وْلَٰٓئِكَ"],reason:"the first written wāw of ulāʾika is silent"},
  {rule:"madd-tabii",positive:[[20,13,"لِذِكْرِيَ"],[20,39,"عَيْنِيَ"],[20,86,"فَنَسِيَ"]],near:[20,86,"فَنَسِيَ"],reason:"the yāʾ is moving in connection and becomes long only at the stop",positiveStop:true},
  {rule:"ra-tarqiq",positive:[[24,31,"اِ۬لِارْبَةِ"],[55,25,"وَالِاكْرَامِ"],[48,11,"خَبِيرا"]],near:[20,24,"اِ۪شْرَحْ"],reason:"the initial kasrah is that of waṣl, not an original kasrah"},
  {rule:"lam-taghliz",positive:[[6,115,"مُفَصَّلا"],[2,124,"مُصَلّى"],[87,12,"يَصْلَى"]],near:[41,2,"فُصِّلَ"],reason:"the preceding ṣād has kasrah, outside the heavy-lām rule"},
];
function find(site:Site,rule:string,stop=false,stopVowel?:"rawm"|"ishmam",params?:Partial<RiwayahParams>,selected?:string,startBefore=false) {
  const riwayah={...WARSH_AZRAQ,...params,...(stopVowel?{stopVowel}:{})};
  const [s,a,part]=site, initial=annotateVerse(s,a,{riwayah,corpus:corpus!});
  const chars=[...initial.text],word=tokenize(initial.text,{profile:"kfgqpc"}).words.find(w=>chars.slice(w.start,w.end).join("").includes(part));
  expect(word,`${s}:${a} ${part}`).toBeDefined();
  const result=startBefore?annotateVerse(s,a,{riwayah,corpus:corpus!,...(word!.index ? {stopAt:word!.index-1} : {startFresh:true})}):
    stop?annotateVerse(s,a,{riwayah,corpus:corpus!,stopAt:word!.index}):initial;
  return result.annotations.some(x=>x.rule===rule&&x.range[0]>=word!.start&&x.range[0]<word!.end&&(!selected||x.wajh?.selected===selected));
}
describe.skipIf(!corpus)("source-checked Warsh teacher examples",()=>{
  for(const row of rows) it(`${row.rule}: positives and a near miss`,()=>{
    expect(row.positive.length>=3||!!row.singletonReason).toBe(true);
    for(const site of row.positive) {
      expect(find(site,row.rule,row.positiveStop,row.stopVowel,row.params,undefined,row.startBefore),`${row.rule} ${site[0]}:${site[1]}`).toBe(true);
      if(row.startBefore)expect(find(site,row.rule),`${row.rule} connection ${site[0]}:${site[1]}`).toBe(false);
      if(row.losesAtStop)expect(find(site,row.rule,true,row.stopVowel,row.params),`${row.rule} stop ${site[0]}:${site[1]}`).toBe(false);
      if(row.positiveStop)expect(find(site,row.rule,false,row.stopVowel,row.params),`${row.rule} connection ${site[0]}:${site[1]}`).toBe(false);
      if(row.stopSelected)expect(find(site,row.rule,true,row.stopVowel,row.params,row.stopSelected),`${row.rule} selected stop ${site[0]}:${site[1]}`).toBe(true);
    }
    expect(find(row.near,row.rule,row.nearStop,row.stopVowel,row.params,undefined,row.startBefore),row.reason).toBe(false);
  });
  it("has a teacher row for every rule emitted throughout the corpus and modes",async()=>{
    const references:Array<{sura_no:number;aya_no:number}>=JSON.parse(readFileSync(path,"utf8"));
    const covered=new Set(rows.map(row=>row.rule)),missing=new Map<string,string>();
    for(const [i,ref] of references.entries()){
      for(const options of [{mode:"continue" as const},{mode:"stop" as const},{mode:"both" as const},{stopAt:0},{startFresh:true}]){
        const result=annotateVerse(ref.sura_no,ref.aya_no,{riwayah:WARSH_AZRAQ,corpus:corpus!,...options});
        for(const a of result.annotations)if(!covered.has(a.rule)&&!missing.has(a.rule))missing.set(a.rule,`${ref.sura_no}:${ref.aya_no}`);
      }
      const alternatives=annotateVerse(ref.sura_no,ref.aya_no,{riwayah:{...WARSH_AZRAQ,jarJabbar:"fath",arakahum:"fath",maddBadal:6,dhawatAlYa:"fath"},corpus:corpus!});
      for(const a of alternatives.annotations)if(!covered.has(a.rule)&&!missing.has(a.rule))missing.set(a.rule,`${ref.sura_no}:${ref.aya_no} (fatḥ options)`);
      if(i%100===99)await new Promise<void>(resolve=>setImmediate(resolve));
    }
    expect(Object.fromEntries(missing)).toEqual({});
  },300_000);
});
