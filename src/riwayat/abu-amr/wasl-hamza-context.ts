/** Source and grammar reviewed examples of root-initial sakin hamza after
 * hamzat al-wasl. The tuple is [surah, Basran ayah, zero-based word index].
 * The connected vowel is the sounded vowel after waṣl and, where necessary,
 * the preceding long vowel have been elided. These examples do not enumerate
 * all waṣl-initial hamzas in the Qur'an. */
export const REVIEWED_WASL_HAMZA_CONTEXTS = [
  { ref: [2,282,15], lexeme: "utumin", connectedVowel: "i", startVowel: "u", grammar: "alladhi: final long ya drops before the sakin root hamza, leaving kasra" },
  { ref: [6,71,28], lexeme: "itina", connectedVowel: "a", startVowel: "i", grammar: "al-huda: final long alif drops, leaving the preceding fatha" },
  { ref: [7,76,8], lexeme: "itina", connectedVowel: "u", startVowel: "i", grammar: "ya Salihu: the vocative name ends in damma" },
  { ref: [8,32,16], lexeme: "itina", connectedVowel: "i", startVowel: "i", grammar: "aw: the waw takes kasra before the following sakin" },
  { ref: [9,49,3], lexeme: "idhan", connectedVowel: "u", startVowel: "i", grammar: "yaqulu: final lam damma" },
  { ref: [10,79,2], lexeme: "ituni", connectedVowel: "u", startVowel: "i", grammar: "Firawnu: nominative nun damma" },
  { ref: [12,50,2], lexeme: "ituni", connectedVowel: "u", startVowel: "i", grammar: "al-maliku: nominative kaf damma" },
  { ref: [12,54,2], lexeme: "ituni", connectedVowel: "u", startVowel: "i", grammar: "al-maliku: nominative kaf damma" },
  { ref: [12,59,4], lexeme: "ituni", connectedVowel: "a", startVowel: "i", grammar: "qala: final lam fatha" },
  { ref: [29,29,11], lexeme: "itina", connectedVowel: "u", startVowel: "i", grammar: "qalu: plural long waw drops before the sakin root hamza, leaving damma" },
  { ref: [46,3,17], lexeme: "ituni", connectedVowel: "i", startVowel: "i", grammar: "al-samawati: genitive ta kasra" },
] as const;
