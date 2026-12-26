/**
 * Natural voice layer for the ARZ chatbot (Kashmala).
 *
 * Why the old voice felt fake: the bot's replies are Roman Urdu, but they
 * were handed raw to whatever voice the browser picked (often a Hindi or
 * English voice reading "hai / mein / Rs 320,000" with English phonetics,
 * one long robotic block, no pauses).
 *
 * This module fixes that within what the browser's built-in speech allows:
 *  1. Voice choice: neural/natural female voices first — Microsoft Uzma
 *     (Urdu, Pakistan) in Edge, then Hindi/Indian-English female voices,
 *     then Google/Microsoft natural English female voices. Old desktop
 *     voices (Zira/David/eSpeak) are pushed to the back.
 *  2. Script matching: if an Urdu voice exists, Roman Urdu is converted
 *     to Urdu script (dictionary below) so she pronounces it as Urdu.
 *     With a Hindi/Indian voice the Roman text is kept (closest phonetics)
 *     but numbers/abbreviations are written the way they should sound.
 *  3. Numbers are spoken naturally: "Rs 320,000" -> "teen lakh bees
 *     hazaar rupees", "$100" -> "sau dollar", "20%" -> "bees feesad".
 *  4. Short sentence chunks with real pauses between them, rate 0.92,
 *     pitch 1.05 — slow-natural lehja instead of one fast block.
 *
 * Honest limit: this is still the visitor's browser voice. Edge gives a
 * genuinely natural Pakistani female voice (Uzma Natural); Chrome/Android
 * gives a decent Hindi/Indian female voice; a device with only old desktop
 * voices will still sound synthetic. No website code can change that
 * without a paid cloud TTS service.
 */

export interface SpeechChunk {
  text: string;
  pauseAfterMs: number;
}

export interface SpeechPlan {
  voice: SpeechSynthesisVoice | null;
  lang: string;
  chunks: SpeechChunk[];
}

const FEMALE_NAMES = [
  "uzma", "aria", "jenny", "ana", "michelle", "neerja", "swara", "veena",
  "heera", "kalpana", "lekha", "neera", "zira", "samantha", "karen",
  "moira", "fiona", "serena", "catherine", "susan", "linda", "helena",
  "female", "woman", "हिन्दी", "urdu",
];
const MALE_NAMES = [
  "asad", "david", "daniel", "alex", "fred", "ravi", "hemant", "prabhat",
  "guy", "christopher", "eric", "male", "george", "arthur",
];

function voiceScore(v: SpeechSynthesisVoice, langPref: "ur" | "en"): number {
  const name = v.name.toLowerCase();
  const lang = v.lang.toLowerCase().replace("_", "-");
  let s = 0;
  if (langPref === "ur") {
    if (lang === "ur-pk") s += 100;
    else if (lang.startsWith("ur")) s += 92;
    else if (lang === "hi-in") s += 72;
    else if (lang.startsWith("hi")) s += 66;
    else if (lang === "en-in") s += 58;
    else if (lang === "en-gb") s += 34;
    else if (lang.startsWith("en")) s += 30;
  } else {
    if (lang === "en-in") s += 70;
    else if (lang === "en-gb") s += 62;
    else if (lang === "en-us") s += 58;
    else if (lang.startsWith("en")) s += 50;
    else if (lang.startsWith("ur") || lang.startsWith("hi")) s += 25;
  }
  // Neural voices are the single biggest quality jump.
  if (name.includes("natural") || name.includes("neural")) s += 45;
  if (name.includes("online")) s += 18;
  if (FEMALE_NAMES.some((h) => name.includes(h))) s += 35;
  if (MALE_NAMES.some((h) => name.includes(h))) s -= 70;
  if (name.includes("google")) s += 14;
  if (name.includes("microsoft")) s += 6;
  // Old offline desktop voices sound the most robotic — last resort.
  if (name.includes("desktop")) s -= 30;
  if (name.includes("espeak")) s -= 60;
  if (!v.localService) s += 6; // cloud voices are usually neural
  return s;
}

export function pickVoice(langPref: "ur" | "en"): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return [...voices].sort((a, b) => voiceScore(b, langPref) - voiceScore(a, langPref))[0] ?? null;
}

/* ------------------------------------------------------------------ */
/* Numbers spoken the Pakistani way (lakh / hazaar), both scripts     */
/* ------------------------------------------------------------------ */

const ONES_UR = [
  "صفر","ایک","دو","تین","چار","پانچ","چھ","سات","آٹھ","نو","دس",
  "گیارہ","بارہ","تیرہ","چودہ","پندرہ","سولہ","سترہ","اٹھارہ","انیس","بیس",
  "اکیس","بائیس","تیئیس","چوبیس","پچیس","چھبیس","ستائیس","اٹھائیس","انتیس","تیس",
  "اکتیس","بتیس","تینتیس","چونتیس","پینتیس","چھتیس","سینتیس","اڑتیس","انتالیس","چالیس",
  "اکتالیس","بیالیس","تینتالیس","چوالیس","پینتالیس","چھیالیس","سینتالیس","اڑتالیس","انچاس","پچاس",
  "اکاون","باون","ترپن","چون","پچپن","چھپن","ستاون","اٹھاون","انسٹھ","ساٹھ",
  "اکسٹھ","باسٹھ","ترسٹھ","چونسٹھ","پینسٹھ","چھیاسٹھ","سڑسٹھ","اڑسٹھ","انہتر","ستر",
  "اکہتر","بہتر","تہتر","چوہتر","پچھتر","چھہتر","ستتر","اٹھہتر","اناسی","اسی",
  "اکاسی","بیاسی","تراسی","چوراسی","پچاسی","چھیاسی","ستاسی","اٹھاسی","نواسی","نوے",
  "اکانوے","بانوے","ترانوے","چورانوے","پچانوے","چھیانوے","ستانوے","اٹھانوے","ننانوے",
];
const ONES_ROMAN = [
  "sifar","ek","do","teen","chaar","paanch","chhay","saat","aath","nau","das",
  "gyarah","barah","terah","chaudah","pandrah","solah","satrah","atharah","unnees","bees",
  "ikkees","baees","taees","chaubees","pachchees","chhabbees","sattaees","athaees","untees","tees",
  "iktees","battees","taintees","chauntees","paintees","chhattees","saintees","artees","untaalees","chaalees",
  "iktaalees","bayaalees","taintaalees","chavaalees","paintaalees","chhiyaalees","saintaalees","artaalees","unchaas","pachaas",
  "ikaavan","baavan","tirpan","chavan","pachpan","chhappan","sattaavan","athaavan","unsath","saath",
  "iksath","baasath","tirsath","chaunsath","painsath","chhiyaasath","sarsath","arsath","unhattar","sattar",
  "ikhattar","bahattar","tihattar","chauhattar","pachhattar","chhihattar","sathattar","athhattar","unaasi","assi",
  "ikaasi","bayaasi","tiraasi","chauraasi","pachaasi","chhiyaasi","sataasi","athaasi","navaasi","navay",
  "ikaanvay","baanvay","tiraanvay","chauraanvay","pachaanvay","chhiyaanvay","sataanvay","athaanvay","ninaanvay",
];

function numberWords(n: number, urdu: boolean): string {
  const ones = urdu ? ONES_UR : ONES_ROMAN;
  const hundred = urdu ? "سو" : "sau";
  const thousand = urdu ? "ہزار" : "hazaar";
  const lakh = urdu ? "لاکھ" : "lakh";
  const crore = urdu ? "کروڑ" : "crore";
  if (n < 100) return ones[n];
  const parts: string[] = [];
  const cr = Math.floor(n / 10000000);
  const lk = Math.floor((n % 10000000) / 100000);
  const th = Math.floor((n % 100000) / 1000);
  const hu = Math.floor((n % 1000) / 100);
  const rest = n % 100;
  if (cr) parts.push(`${ones[cr]} ${crore}`);
  if (lk) parts.push(`${ones[lk]} ${lakh}`);
  if (th) parts.push(`${ones[th]} ${thousand}`);
  if (hu) parts.push(hu === 1 ? hundred : `${ones[hu]} ${hundred}`);
  if (rest) parts.push(ones[rest]);
  return parts.join(" ");
}

/* ------------------------------------------------------------------ */
/* Roman Urdu -> Urdu script (chatbot vocabulary)                      */
/* ------------------------------------------------------------------ */

const PHRASES_UR: Record<string, string> = {
  "assalam-o-alaikum": "السلام علیکم",
  "wa alaikum assalam": "وعلیکم السلام",
  "allah hafiz": "اللہ حافظ",
  "cash on delivery": "کیش آن ڈیلیوری",
  "online payments": "آن لائن پیمنٹس",
  "online payment": "آن لائن پیمنٹ",
  "arz institute of technology": "اے آر زیڈ انسٹی ٹیوٹ آف ٹیکنالوجی",
  "ai assistant": "اے آئی اسسٹنٹ",
  "ai chatbot": "اے آئی چیٹ بوٹ",
  "ai automation": "اے آئی آٹومیشن",
  "google maps": "گوگل میپس",
  "google business profile": "گوگل بزنس پروفائل",
  "play store": "پلے اسٹور",
  "app store": "ایپ اسٹور",
  "next.js": "نیکسٹ جے ایس",
  "zubairfarm.com": "زبیر فارم ڈاٹ کام",
  "multi-vendor": "ملٹی وینڈر",
  "multi-branch": "ملٹی برانچ",
  "e-commerce": "ای کامرس",
  "in-app": "ان ایپ",
};

const WORDS_UR: Record<string, string> = {
  // names / brands
  kashmala: "کشمالہ", zeeshan: "ذیشان", ahmad: "احمد", rumamall: "روما مال",
  zubairfarm: "زبیر فارم", meatflow: "میٹ فلو", raheela: "رحیلہ", zam: "زم",
  arz: "اے آر زیڈ", ai: "اے آئی", pos: "پی او ایس", cod: "سی او ڈی",
  erp: "ای آر پی", crm: "سی آر ایم", seo: "ایس ای او", ssl: "ایس ایس ایل",
  pwa: "پی ڈبلیو اے", usd: "امریکی ڈالر", otp: "او ٹی پی", pin: "پن",
  kyc: "کے وائی سی", cv: "سی وی", tv: "ٹی وی", ios: "آئی او ایس",
  // common Urdu words
  mera: "میرا", meri: "میری", mere: "میرے", main: "میں", mein: "میں",
  aap: "آپ", ap: "آپ", aapko: "آپ کو", hum: "ہم", hamara: "ہمارا",
  hamari: "ہماری", hamare: "ہمارے", ye: "یہ", yeh: "یہ", woh: "وہ", wo: "وہ",
  is: "اس", us: "اس", in: "ان", un: "ان", jo: "جو", kya: "کیا", kyun: "کیوں",
  kasay: "کیسے", kaise: "کیسے", kab: "کب", kahan: "کہاں", kon: "کون",
  kaun: "کون", kitna: "کتنا", kitne: "کتنے", kitni: "کتنی", kis: "کس",
  hai: "ہے", hain: "ہیں", ho: "ہو", hoon: "ہوں", hoga: "ہوگا", hogi: "ہوگی",
  honge: "ہوں گے", hota: "ہوتا", hoti: "ہوتی", hote: "ہوتے", hone: "ہونے",
  tha: "تھا", thi: "تھی", nahi: "نہیں", na: "نہ", bhi: "بھی", aur: "اور",
  ya: "یا", lekin: "لیکن", agar: "اگر", to: "تو", phir: "پھر", jab: "جب",
  taake: "تاکہ", yani: "یعنی", masalan: "مثلاً", aam: "عام", tor: "طور",
  par: "پر", se: "سے", ko: "کو", ka: "کا", ki: "کی", ke: "کے",
  liye: "لیے", saath: "ساتھ", sath: "ساتھ", baghair: "بغیر", tak: "تک",
  baad: "بعد", pehle: "پہلے", pehle_: "پہلے", ab: "اب", abhi: "ابھی",
  yahan: "یہاں", wahan: "وہاں", kahin: "کہیں", sab: "سب", har: "ہر",
  koi: "کوئی", kuch: "کچھ", bohat: "بہت", boht: "بہت", zyada: "زیادہ",
  kam: "کم", sirf: "صرف", poora: "پورا", poori: "پوری", mukammal: "مکمل",
  alag: "الگ", apna: "اپنا", apni: "اپنی", apne: "اپنے", khud: "خود",
  dusra: "دوسرا", pehla: "پہلا", aakhri: "آخری", roz: "روز", daily: "روزانہ",
  ghantay: "گھنٹے", ghanta: "گھنٹہ", haftay: "ہفتے", hafta: "ہفتہ",
  din: "دن", time: "وقت", jaldi: "جلدی", foran: "فوراً", jald: "جلد",
  // verbs
  kar: "کر", karein: "کریں", karna: "کرنا", karne: "کرنے", karta: "کرتا",
  karti: "کرتی", karte: "کرتے", karke: "کر کے", kiya: "کیا", ki_ : "کی",
  dein: "دیں", de: "دے", dungi: "دوں گی", dena: "دینا", dene: "دینے",
  lein: "لیں", lena: "لینا", bana: "بنا", banayein: "بنائیں", banana: "بنانا",
  banwana: "بنوانا", banwani: "بنوانی", banayenge: "بنائیں گے",
  banta: "بنتا", banti: "بنٹی", ban: "بن", jaye: "جائے", jayegi: "جائے گی",
  jayega: "جائے گا", jati: "جاتی", jata: "جاتا", aaye: "آئے", aayega: "آئے گا",
  aayegi: "آئے گی", aati: "آتی", ata: "آتا", chahiye: "چاہیے",
  chahen: "چاہیں", chahe: "چاہے", sakte: "سکتے", sakta: "سکتا",
  sakti: "سکتی", saken: "سکیں", bata: "بتا", batayein: "بتائیں",
  share: "شیئر", poochein: "پوچھیں", poochna: "پوچھنا",
  samajh: "سمجھ", samjha: "سمجھا", samajhein: "سمجھیں", gaya: "گیا",
  gayi: "گئی", gaye: "گئے", raha: "رہا", rahi: "رہی", rahe: "رہے",
  milega: "ملے گا", milegi: "ملے گی", milta: "ملتا", milti: "ملتی",
  rakhe: "رکھے", rakhna: "رکھنا", lagta: "لگتا", lagti: "لگتی",
  depend: "منحصر", shuru: "شروع", khatam: "ختم", chale: "چلے",
  chalega: "چلے گا", chalegi: "چلے گی", chal: "چل", rukti: "رکتی",
  // business / tech nouns (Urdu-script phonetics)
  website: "ویب سائٹ", web: "ویب", site: "سائٹ", software: "سافٹ ویئر",
  app: "ایپ", apps: "ایپس", mobile: "موبائل", android: "اینڈرائیڈ",
  iphone: "آئی فون", computer: "کمپیوٹر", online: "آن لائن",
  store: "اسٹور", shop: "شاپ", dukaan: "دکان", dukandar: "دکاندار",
  business: "بزنس", company: "کمپنی", customer: "کسٹمر", customers: "کسٹمرز",
  client: "کلائنٹ", clients: "کلائنٹس", service: "سروس", services: "سروسز",
  price: "قیمت", prices: "قیمتیں", rate: "ریٹ", rates: "ریٹس",
  estimate: "تخمینہ", project: "پراجیکٹ", system: "سسٹم", panel: "پینل",
  admin: "ایڈمن", dashboard: "ڈیش بورڈ", login: "لاگ ان", user: "یوزر",
  staff: "اسٹاف", team: "ٹیم", account: "اکاؤنٹ", accounts: "اکاؤنٹس",
  order: "آرڈر", orders: "آرڈرز", product: "پروڈکٹ", products: "پروڈکٹس",
  catalogue: "کیٹلاگ", cart: "کارٹ", checkout: "چیک آؤٹ",
  payment: "پیمنٹ", payments: "پیمنٹس", cash: "کیش", delivery: "ڈیلیوری",
  wallet: "والٹ", balance: "بیلنس", available: "اویبل", deposit: "ڈپازٹ",
  withdrawal: "وتھڈرال", withdraw: "وتھڈرا", profit: "منافع",
  earning: "کمائی", commission: "کمیشن", referral: "ریفریل",
  seller: "سیلر", sellers: "سیلرز", buyer: "خریدار", wholesale: "ہول سیل",
  retail: "ریٹیل", relist: "ری لسٹ", stock: "اسٹاک", sale: "سیل",
  market: "مارکیٹ", marketplace: "مارکیٹ پلیس", category: "کیٹیگری",
  categories: "کیٹیگریز", search: "سرچ", reviews: "ریویوز",
  rating: "ریٹنگ", ratings: "ریٹنگز", messaging: "میسجنگ",
  technology: "ٹیکنالوجی", database: "ڈیٹا بیس", cloud: "کلاؤڈ",
  hosting: "ہوسٹنگ", domain: "ڈومین", secure: "محفوظ", security: "سیکیورٹی",
  backup: "بیک اپ", data: "ڈیٹا", design: "ڈیزائن", fast: "تیز",
  modern: "جدید", custom: "کسٹم", management: "مینجمنٹ", reports: "رپورٹس",
  report: "رپورٹ", hisaab: "حساب", kitab: "کتاب", inventory: "انوینٹری",
  billing: "بلنگ", receipt: "رسید", receipts: "رسیدیں", raseed: "رسید",
  restaurant: "ریسٹورنٹ", cafe: "کیفے", hotel: "ہوٹل", menu: "مینیو",
  kitchen: "کچن", table: "ٹیبل", tables: "ٹیبلز", takeaway: "ٹیک اوے",
  discount: "ڈسکاؤنٹ", discounts: "ڈسکاؤنٹس", clinic: "کلینک",
  hospital: "ہسپتال", doctor: "ڈاکٹر", patient: "مریض", mareez: "مریض",
  appointment: "اپائنٹمنٹ", token: "ٹوکن", queue: "قطار", bari: "باری",
  medicine: "دوائی", medicines: "دوائیاں", course: "کورس", courses: "کورسز",
  fee: "فیس", fees: "فیس", screenshot: "اسکرین شاٹ", counter: "کاؤنٹر",
  verify: "ویریفائی", approve: "اپروو", confirm: "کنفرم", record: "ریکارڈ",
  poultry: "پولٹری", farm: "فارم", chicken: "چکن", meat: "میٹ",
  supply: "سپلائی", purchase: "خریداری", purchases: "خریداریاں",
  udhaar: "ادھار", recovery: "ریکوری", expenses: "اخراجات",
  branch: "برانچ", branches: "برانچز", entry: "انٹری", operator: "آپریٹر",
  username: "یوزر نیم", qist: "قسط", qistoon: "قسطوں", qiston: "قسطوں",
  installment: "انسٹالمنٹ", loan: "قرضہ", electronics: "الیکٹرانکس",
  trading: "ٹریڈنگ", platform: "پلیٹ فارم", game: "گیم", games: "گیمز",
  chatbot: "چیٹ بوٹ", automation: "آٹومیشن", voice: "آواز",
  chat: "چیٹ", assistant: "اسسٹنٹ", google: "گوگل", maps: "میپس",
  listing: "لسٹنگ", profile: "پروفائل", photos: "تصاویر", photo: "تصویر",
  social: "سوشل", media: "میڈیا", marketing: "مارکیٹنگ", ads: "ایڈز",
  ad: "ایڈ", content: "مواد", videos: "ویڈیوز", video: "ویڈیو",
  posts: "پوسٹس", reels: "ریلز", facebook: "فیس بک", instagram: "انسٹاگرام",
  tiktok: "ٹک ٹاک", whatsapp: "واٹس ایپ", email: "ای میل",
  message: "میسج", number: "نمبر", rabta: "رابطہ", naam: "نام",
  sawal: "سوال", jawab: "جواب", maloomat: "معلومات", detail: "تفصیل",
  features: "فیچرز", feature: "فیچر", options: "آپشنز", option: "آپشن",
  basic: "بیسک", package: "پیکیج", normal: "نارمل", process: "عمل",
  support: "سپورٹ", setup: "سیٹ اپ", live: "لائیو", publish: "پبلش",
  upload: "اپ لوڈ", forms: "فارمز", form: "فارم", pages: "پیجز",
  page: "پیج", gallery: "گیلری", blog: "بلاگ", portfolio: "پورٹ فولیو",
  local: "لوکل", offers: "آفرز", offer: "آفر", calculator: "کیلکولیٹر",
  booking: "بکنگ", bookings: "بکنگز", reminders: "یاد دہانیاں",
  reminder: "یاد دہانی", notifications: "نوٹیفکیشنز", calendar: "کیلنڈر",
  schedule: "شیڈول", monthly: "ماہانہ", month: "مہینہ", level: "لیول",
  levels: "لیولز", hissa: "حصہ", rakam: "رقم", paisa: "پیسہ",
  paisay: "پیسے", munafa: "منافع", farq: "فرق", katauti: "کٹوتی",
  model: "ماڈل", step: "مرحلہ", short: "مختصر", zero: "زیرو",
  authenticator: "آتھنٹیکیٹر", payout: "پے آؤٹ", request: "درخواست",
  registration: "رجسٹریشن", terms: "شرائط", gmail: "جی میل",
  code: "کوڈ", button: "بٹن", mic: "مائیک", browser: "براؤزر",
  permission: "اجازت", select: "منتخب", note: "نوٹ", theek: "ٹھیک",
  acha: "اچھا", achi: "اچھی", khoob: "خوب", shukriya: "شکریہ",
  khush: "خوش", amdeed: "آمدید", hazir: "حاضر", zaroor: "ضرور",
  bilkul: "بالکل", sach: "سچ", guarantee: "گارنٹی", madad: "مدد",
  istemal: "استعمال", asal: "اصل", sahi: "صحیح", ghalat: "غلط",
  mehfooz: "محفوظ", private: "پرائیویٹ", hidden: "چھپا", charge: "چارج",
  exact: "بالکل درست", final: "حتمی", requirements: "ضروریات",
  scope: "دائرہ", mutabiq: "مطابق", wajah: "وجہ", tarah: "طرح",
  tarha: "طرح", cheez: "چیز", cheezon: "چیزوں", jagah: "جگہ",
  kaam: "کام", banda: "بندہ", log: "لوگ", duniya: "دنیا",
  institute: "انسٹی ٹیوٹ", founder: "بانی", owner: "مالک",
  rehnumai: "رہنمائی", training: "ٹریننگ", bahar: "باہر",
  andar: "اندر", neeche: "نیچے", upar: "اوپر", seedha: "سیدھا",
  asaan: "آسان", mushkil: "مشکل", bara: "بڑا", bari_: "بڑی",
  chhota: "چھوٹا", naya: "نیا", nayi: "نئی", purana: "پرانا",
  mashhoor: "مشہور", khaas: "خاص", aam_: "عام",
  react: "ری ایکٹ", laravel: "لاراول", mysql: "مائی ایس کیو ایل",
  typescript: "ٹائپ اسکرپٹ", unity: "یونٹی", kotlin: "کوٹلن",
  swift: "سوئفٹ", flutter: "فلٹر", wordpress: "ورڈپریس",
  // misc verbs/forms seen in replies
  note_: "نوٹ", likh: "لکھ", likhein: "لکھیں", parh: "پڑھ",
  dekhe: "دیکھے", dekhein: "دیکھیں", dekh: "دیکھ", sun: "سن",
  bol: "بول", bolein: "بولیں", dabayein: "دبائیں", dabate: "دباتے",
  bhejein: "بھیجیں", bhej: "بھیج", bhejna: "بھیجنا", aana: "آنا",
  jana: "جانا", rehna: "رہنا", rehta: "رہتا", rehti: "رہتی",
  parta: "پڑتا", parti: "پڑتی", parega: "پڑے گا", hissa_: "حصہ",
  kaatta: "کاٹتا", kaat: "کاٹ", katta: "کٹتا", katti: "کٹتی",
  barhta: "بڑھتا", dhundh: "ڈھونڈ", dhundhein: "ڈھونڈیں",
  pohancha: "پہنچا", pohanchana: "پہنچانا", pohanch: "پہنچ",
  bache: "بچے", bach: "بچ", tayyar: "تیار", dil: "دل",
  chahe_: "چاہے", wapas: "واپس", dobara: "دوبارہ", phir_: "پھر",
  isi: "اسی", usi: "اسی", wohi: "وہی", yehi: "یہی", aisi: "ایسی",
  aisa: "ایسا", waisa: "ویسا", waisi: "ویسی", jitna: "جتنا",
  utna: "اتنا", itna: "اتنا", itni: "اتنی", kul: "کل",
  dono: "دونوں", teen_: "تین", chaar_: "چار",
};

const NUMBER_WORDS_UR: Record<string, string> = {
  ...Object.fromEntries(ONES_ROMAN.map((w, i) => [w, ONES_UR[i]])),
  sau: "سو", hazaar: "ہزار", lakh: "لاکھ", crore: "کروڑ",
  rupees: "روپے", dollar: "ڈالر", feesad: "فیصد", takreeban: "تقریباً",
  asharia: "اعشاریہ", mujh: "مجھ", baat: "بات", plus: "جمع",
};

function toUrduScript(text: string): string {
  let t = text.toLowerCase();
  for (const [phrase, urdu] of Object.entries(PHRASES_UR)) {
    t = t.split(phrase).join(` ${urdu} `);
  }
  t = t.replace(/[a-z][a-z'-]*/g, (w) => WORDS_UR[w] ?? NUMBER_WORDS_UR[w] ?? w);
  return t
    .replace(/\?/g, "؟")
    .replace(/,/g, "،")
    .replace(/\./g, "۔")
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Text preparation: symbols, abbreviations, numbers                   */
/* ------------------------------------------------------------------ */

function prepare(text: string, urdu: boolean): string {
  let t = text
    // Ranges first: 3-6 haftay -> teen se chhay haftay
    .replace(/(\d+)\s*[-–—]\s*(\d+)/g, (_m, a, b) =>
      `${numberWords(Number(a), false)} se ${numberWords(Number(b), false)}`)
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}️]/gu, " ")
    .replace(/•/g, ". ")
    .replace(/[—–]/g, ", ")
    .replace(/≈/g, urdu ? "takreeban " : "takreeban ")
    .replace(/\+/g, urdu ? " plus " : " plus ")
    .replace(/\//g, " / ")
    .replace(/\(([^)]*)\)/g, ", $1, ")
    .replace(/["“”]/g, "")
    .replace(/\bZERO\b/g, "zero")
    .replace(/\n+/g, ". ");
  // Money: Rs 320,000 / $100
  t = t.replace(/\bRs\.?\s*([\d,]+)/gi, (_m, n) =>
    `${numberWords(Number(n.replace(/,/g, "")), false)} rupees`);
  t = t.replace(/\$\s*([\d,]+)/g, (_m, n) =>
    `${numberWords(Number(n.replace(/,/g, "")), false)} dollar`);
  // Percent: 20% -> bees feesad
  t = t.replace(/(\d+(?:\.\d+)?)\s*%/g, (_m, n) =>
    `${numberWords(Math.round(Number(n)), false)} feesad`);
  // Decimals like 0.8 -> sifar asharia aath
  t = t.replace(/(\d+)\.(\d+)/g, (_m, a, b) =>
    `${numberWords(Number(a), false)} asharia ${[...b].map((d) => ONES_ROMAN[Number(d)]).join(" ")}`);
  // Any remaining standalone numbers (24 ghantay, 1000+ products, levels)
  t = t.replace(/\b\d{1,3}(?:,\d{3})+\b|\b\d+\b/g, (n) =>
    numberWords(Number(n.replace(/,/g, "")), false));
  return t
    .replace(/\s+([,.!?;:])/g, "$1")
    .replace(/[:;,]\s*\./g, ".")
    .replace(/\.\s*\./g, ".")
    .replace(/\s+/g, " ")
    .trim();
}

/** Spell abbreviations out for Roman-script voices (ARZ -> A R Z). */
function expandAbbreviations(text: string): string {
  return text
    .replace(/\bARZ\b/g, "A R Z")
    .replace(/\bAI\b/g, "A I")
    .replace(/\bPOS\b/g, "P O S")
    .replace(/\bCOD\b/g, "C O D")
    .replace(/\bERP\b/g, "E R P")
    .replace(/\bCRM\b/g, "C R M")
    .replace(/\bSEO\b/g, "S E O")
    .replace(/\bSSL\b/g, "S S L")
    .replace(/\bPWA\b/g, "P W A")
    .replace(/\bOTP\b/g, "O T P")
    .replace(/\biOS\b/g, "i O S")
    .replace(/Next\.js/gi, "Next J S")
    .replace(/zubairfarm\.com/gi, "zubair farm dot com");
}

/** Small respellings so an English voice reads Roman Urdu less wrongly. */
function englishPhonetic(text: string): string {
  const map: Record<string, string> = {
    hai: "hye", hain: "hain", mein: "mayn", hoon: "hoon", kya: "kyaa",
    aap: "aap", chahiye: "chaahiye", karein: "karain", dein: "dain",
    lein: "lain", rupees: "rupees", feesad: "fee-sad", asharia: "ashaariya",
  };
  return text.replace(/\b[a-z]+\b/gi, (w) => map[w.toLowerCase()] ?? w);
}

/* ------------------------------------------------------------------ */
/* Chunking with natural pauses                                        */
/* ------------------------------------------------------------------ */

function chunk(text: string): SpeechChunk[] {
  const sentences = text.match(/[^.!?؟۔]+[.!?؟۔]*/g) ?? [text];
  const chunks: SpeechChunk[] = [];
  let buf = "";
  const flush = (pause: number) => {
    if (buf.trim()) chunks.push({ text: buf.trim(), pauseAfterMs: pause });
    buf = "";
  };
  for (const raw of sentences) {
    const s = raw.trim();
    if (!s) continue;
    // Very long sentence: split on commas so prosody resets.
    const pieces = s.length > 150 ? s.split(/,\s+/) : [s];
    for (const piece of pieces) {
      if ((buf + " " + piece).length > 150 && buf) flush(200);
      buf = buf ? `${buf} ${piece}` : piece;
      if (buf.length >= 90) {
        flush(/[؟?]$/.test(buf.trim()) ? 340 : 240);
      }
    }
    if (buf && /[.!?؟۔]$/.test(s)) flush(/[؟?]$/.test(s) ? 340 : 260);
  }
  flush(0);
  return chunks
    .filter((c) => /[\p{L}\p{N}]/u.test(c.text))
    .slice(0, 16);
}

/**
 * Build a speech plan for a bot reply: best voice + text in the script /
 * phonetics that voice actually pronounces well.
 */
export function planSpeech(text: string, langPref: "ur" | "en"): SpeechPlan | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voice = pickVoice(langPref);
  const voiceLang = (voice?.lang ?? "").toLowerCase().replace("_", "-");
  const isUrduVoice = voiceLang.startsWith("ur");
  const isHindiOrIndian =
    voiceLang.startsWith("hi") || voiceLang === "en-in" || voiceLang.startsWith("ur");

  const roman = prepare(text, false);
  let spoken: string;
  if (langPref === "ur" && isUrduVoice) {
    // Real Urdu voice: give her Urdu script, she will sound Pakistani.
    spoken = toUrduScript(roman);
  } else if (langPref === "ur" && isHindiOrIndian) {
    // Hindi / Indian-English voice: Roman Urdu phonetics are closest.
    spoken = expandAbbreviations(roman);
  } else {
    spoken = englishPhonetic(expandAbbreviations(roman));
  }
  const chunks = chunk(spoken);
  if (!chunks.length) return null;
  return {
    voice,
    lang: voice?.lang ?? (langPref === "ur" ? "ur-PK" : "en-US"),
    chunks,
  };
}
