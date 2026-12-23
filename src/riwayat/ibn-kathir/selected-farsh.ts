import type { SelectedReading } from "./selected-usul.js";

/** Selected farsh from al-Wafi, not an exhaustive transcription or site list. */
export const SELECTED_FARSH: readonly SelectedReading[] = [
  { id: "aadhhabtum", lines: [186, 187, 188], scope: "Adhhabtum tayyibatikum in al-Ahqaf: interrogative with two hamzas, the second softened without a separating alif.", bazzi: ["two-hamzas-second-softened"], qunbul: ["two-hamzas-second-softened"] },
  { id: "a-an-yuta", lines: [186, 187, 188], scope: "An yuta ahad in Al Imran: interrogative with two hamzas, the second softened without a separating alif; the al-Muddaththir passage is excluded.", bazzi: ["two-hamzas-second-softened"], qunbul: ["two-hamzas-second-softened"] },
  { id: "fatalaqqa-adam-kalimat", lines: [452], scope: "The passage in al-Baqara: Adam is accusative and kalimat nominative.", bazzi: ["adam-accusative-kalimat-nominative"], qunbul: ["adam-accusative-kalimat-nominative"] },
  { id: "la-tuqbalu-shafaa", lines: [453], scope: "The first passage in al-Baqara, with shafaa as subject; the later adl passage is excluded.", bazzi: ["initial-ta"], qunbul: ["initial-ta"] },
  { id: "amma-yamalun-baqara", lines: [462], scope: "The passage in al-Baqara before a-fatathmaun.", bazzi: ["initial-ya"], qunbul: ["initial-ya"] },
  { id: "wa-ma-yabuduna-illa-allah", lines: [463], scope: "The quoted passage in al-Baqara.", bazzi: ["initial-ya"], qunbul: ["initial-ya"] },
  { id: "al-qudus", lines: [467], scope: "Al-qudus wherever it occurs: dal sakin.", bazzi: ["dal-sukun"], qunbul: ["dal-sukun"] },
  { id: "arina-arini", lines: [485, 486], scope: "Arina manasikana, arina Allaha jahratan, arini kayfa, arini anzur, and arina alladhayn in Fussilat: ra sakin.", bazzi: ["ra-sukun"], qunbul: ["ra-sukun"] },
  { id: "khutuwat", lines: [494], scope: "Khutuwat wherever it occurs.", bazzi: ["ta-sukun"], qunbul: ["ta-damma"] },
  { id: "quran", lines: [502], scope: "Quran and its inflected forms wherever they occur, definite, indefinite or with a suffix: transfer the hamza's vowel to the preceding ra and omit that hamza.", bazzi: ["ra-naql-no-hamza"], qunbul: ["ra-naql-no-hamza"] },
  { id: "la-rafatha-wa-la-fusuqa", lines: [505], scope: "La rafatha wa-la fusuqa in al-Baqara: both nouns nominative with tanwin; jidala remains fath without tanwin.", bazzi: ["both-nominative-tanwin"], qunbul: ["both-nominative-tanwin"] },
  { id: "la-anatakum", lines: [509], scope: "La-anatakum in al-Baqara.", bazzi: ["hamza-tashil", "hamza-realized"], qunbul: ["hamza-realized"] },
  { id: "la-tudarra-walidatun", lines: [511], scope: "La tudarra walidatun in al-Baqara, with doubled ra.", bazzi: ["ra-damma"], qunbul: ["ra-damma"] },
  { id: "yabsut-bastatan", lines: [514, 515], scope: "Yabsut in al-Baqara and bastatan in al-Araf.", bazzi: ["sad"], qunbul: ["sin"] },
  { id: "mudaafa-forms", lines: [516, 517], scope: "Every cited present-tense form derived from mudaafa, active or passive, with or without suffix; also mudaafatan in Al Imran. The grammatical ending varies by occurrence.", bazzi: ["ayn-shadda-no-preceding-alif"], qunbul: ["ayn-shadda-no-preceding-alif"] },
  { id: "fayudaifahu", lines: [516, 517], scope: "The named passages in al-Baqara and al-Hadid: doubled ayn without preceding alif and fa damma.", bazzi: ["ayn-shadda-no-alif-fa-damma"], qunbul: ["ayn-shadda-no-alif-fa-damma"] },
  { id: "raa-inclination", lines: [646, 647, 648, 649], scope: "The ra and hamza of the past-tense raa, before a moving or a following sakin, in connection and at a stop; this entry addresses inclination only, not hamza or carrier spelling.", bazzi: ["fath"], qunbul: ["fath"] },
  { id: "saqayha", lines: [938], scope: "Saqayha in al-Naml: Qunbul adds a sakin hamza after sin.", bazzi: ["without-hamza"], qunbul: ["sakin-hamza-after-sin"] },
  { id: "suq", lines: [938], scope: "Bi-s-suq in Sad and suqihi in al-Fath: al-Wafi gives Qunbul the sakin hamza first, then a damma hamza followed by a long waw.", bazzi: ["without-hamza"], qunbul: ["sakin-hamza-after-sin", "damma-hamza-then-long-waw"] },
  { id: "abi-lahab", lines: [1120], scope: "Abi Lahab in al-Masad; dhata lahab is excluded.", bazzi: ["ha-sukun"], qunbul: ["ha-sukun"] },
] as const;
