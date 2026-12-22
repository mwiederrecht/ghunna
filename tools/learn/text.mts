import type { Lang } from "./pages.mts";
/** Short interface texts. English and Arabic are written separately. */
export const TEXT: Record<Lang, any> = {
  en: {
    poemFrom: "The poem line behind this rule", poemLesson: "The lesson:", poemSep: ", ", poemAlso: "Some editions read", poemFor: "for", poemSend: "Send this line",
    play: "Play", slow: "Slower", loop: "Repeat", soon: "Being written", share: "Send this page to a class", copied: "Link copied. Paste it to your class.", print: "Print this page", sheet: "Print this chart", ayah: "Whole ayah", change: "(press to change reciter)", line: "line", fullPoem: "the poem in full", read: "read it", source: "Source",
    counts: (n: string) => `${n} count${n === "1" ? "" : "s"}`, onPage: "On this page", home: "Ghunna", next: "Learn next", sources: "Where this comes from", skip: "Skip to the page",
    menu: "Main", dev: "For developers", devLong: "For developers: the ghunna library", crumb: "You are here", footer: "Site",
    teacher: "Tajweed is learned by ear from a teacher. Use these pages to understand and practise, and let a teacher listen to you.",
    credit: "Quran text: Tanzil. Recitations stream from quranicaudio.com and mp3quran.net. Rules are for Hafs from Asim, by way of al-Shatibiyyah, unless a page says otherwise.",
    dg: { nose: "nose", mouth: "mouth", tongue: "tongue", palate: "soft palate", lips: "lips" },
    player: { play: "Play", stop: "Stop", fail: "This recording did not load. Try another reciter.", from: "Recitation from", now: "Reciter:" },
  },
  ar: {
    poemFrom: "البيت الذي فيه هذا الحكم", poemLesson: "الدرس:", poemSep: "، ", poemAlso: "وفي بعض النسخ", poemFor: "بدل", poemSend: "أرسل هذا البيت",
    play: "استمع", slow: "أبطأ", loop: "كرر", soon: "قيد الإعداد", share: "أرسل هذه الصفحة إلى طلابك", copied: "نُسخ الرابط، ألصقه لطلابك.", print: "اطبع الصفحة", sheet: "اطبع هذه اللوحة", ayah: "الآية كاملة", change: "(اضغط لتغيير القارئ)", line: "البيت", fullPoem: "المنظومة كاملة", read: "الرابط", source: "المصدر",
    counts: (n: string) => (n === "١" ? "حركة" : n === "٢" ? "حركتان" : `${n} حركات`), onPage: "في هذه الصفحة", home: "الغنة", next: "تابع التعلم", sources: "المصادر", skip: "انتقل إلى المحتوى",
    menu: "القائمة الرئيسة", dev: "للمطورين", devLong: "للمطورين: مكتبة غُنّة البرمجية", crumb: "موضعك في الموقع", footer: "روابط الموقع",
    teacher: "التجويد يؤخذ بالتلقي من معلم متقن. استعن بهذه الصفحات على الفهم والتدرب، واعرض قراءتك على من يصححها.",
    credit: "النص القرآني من مشروع تنزيل، والتلاوات تُبث من quranicaudio.com وmp3quran.net. والأحكام هنا لرواية حفص عن عاصم من طريق الشاطبية ما لم يُذكر غير ذلك.",
    dg: { nose: "الأنف", mouth: "الفم", tongue: "اللسان", palate: "الحنك اللين", lips: "الشفتان" },
    player: { play: "استمع", stop: "إيقاف", fail: "تعذر تحميل هذا التسجيل. جرّب قارئًا آخر.", from: "التلاوة من", now: "القارئ:" },
  },
};
