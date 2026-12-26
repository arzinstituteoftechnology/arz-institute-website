/**
 * ARZ AI Assistant — trained knowledge base + conversation engine.
 *
 * No external API key: smart rule-based matching over everything ARZ offers.
 * Services and rates come from lib/estimateServices.ts (the SAME data the
 * website price estimator uses), so the chatbot can never quote a different
 * price from the estimator. This file adds the training layer on top:
 * keywords (English / Roman Urdu / Urdu script), technology, timelines,
 * FAQs, company info, and a project -> options -> estimate -> lead flow.
 */
import {
  ESTIMATE_SERVICES,
  USD_RATE,
  type EstimateService,
} from "./estimateServices";

export type ChatStage =
  | "idle"
  | "options"
  | "timeline"
  | "leadName"
  | "leadPhone"
  | "done";

export interface ChatContext {
  stage: ChatStage;
  serviceId?: string;
  picked: string[];
  timeline?: "normal" | "fast";
  project?: string;
  name?: string;
  estimateText?: string;
}

export interface LeadPayload {
  name: string;
  phone: string;
  service: string;
  message: string;
}

export interface ChatReply {
  text: string;
  suggestions: string[];
  context: ChatContext;
  /** Component should POST this to /api/leads, then confirm to the user. */
  saveLead?: LeadPayload;
}

export const initialContext = (): ChatContext => ({ stage: "idle", picked: [] });

export const GREETING =
  "Assalam-o-Alaikum! Mera naam Kashmala hai, main ARZ Institute of Technology ki AI assistant hoon. " +
  "Aap mujh se voice ya likh kar baat kar sakte hain — apna project share karein, " +
  "main aap ko us ki estimate price bhi bana kar de dungi. Kya banwana hai aap ko?";

export const GREETING_SUGGESTIONS = [
  "Website banwani hai",
  "Online store / e-commerce chahiye",
  "Software ki price bata dein",
  "Services bata dein",
  "Apna project share karna hai",
];

/* ------------------------------------------------------------------ */
/* Training layer: per-service keywords, technology, timeline, detail */
/* ------------------------------------------------------------------ */

interface ServiceTraining {
  keywords: string[];
  tech: string;
  timeline: string;
  detail: string;
}

const TRAINING: Record<string, ServiceTraining> = {
  website: {
    keywords: ["website", "web site", "business website", "company website", "ویب سائٹ", "web banana", "site banwani", "site chahiye"],
    tech: "Next.js + React + TypeScript, mobile-friendly design, MySQL database, SSL security aur fast cloud hosting",
    timeline: "aam tor par 1–2 haftay",
    detail: "Fast, modern aur mobile-friendly business website — pages, contact/booking forms, Google par nazar aana, aur chahen to admin panel taake aap khud content change kar saken.",
  },
  evbike: {
    keywords: ["ev bike", "electric bike", "bike showroom", "bike dealer", "e-bike", "الیکٹرک بائیک"],
    tech: "Next.js website, bike models/prices database, installment calculator aur online booking forms",
    timeline: "aam tor par 2–3 haftay",
    detail: "Electric bike showroom/dealer website — har model ki detail, range, battery, prices, qist calculator, test-ride booking aur service pages ke saath.",
  },
  googlemaps: {
    keywords: ["google maps", "maps listing", "google par dukaan", "google profile", "business profile", "location add", "گوگل میپس"],
    tech: "Google Business Profile setup, categories, photos, services, timings aur reviews system",
    timeline: "aam tor par 2–5 din (verification Google par depend karti hai)",
    detail: "Aap ki dukaan/business Google Maps aur Search par add karte hain — photos, timings, services aur reviews setup ke saath, taake qareebi customers aap ko pehle dhundh saken. Note: Google par pehli position ki guarantee koi nahi de sakta, lekin mukammal aur sahi profile ranking mein bohat madad karti hai.",
  },
  localstore: {
    keywords: ["local store", "dukaan ki website", "shop website", "dukan website", "store website", "دکان کی ویب سائٹ"],
    tech: "Next.js website, products catalogue, WhatsApp ordering aur Google Maps presence",
    timeline: "aam tor par 1–2 haftay",
    detail: "Local dukaan/business ki website — products photos aur rates ke saath, WhatsApp par order, offers page aur Google Maps par dukaan nazar aana.",
  },
  portfolio: {
    keywords: ["portfolio", "personal website", "cv website", "freelancer website", "اپنا کام دکھانا"],
    tech: "Next.js portfolio website, work gallery, blog aur hire-me booking form",
    timeline: "aam tor par 1 hafta",
    detail: "Freelancers aur professionals ke liye portfolio website — work gallery, CV download, blog aur client ke seedha rabta karne ka form.",
  },
  ecommerce: {
    keywords: ["ecommerce", "e-commerce", "online store", "online shop", "online dukaan", "shopping website", "آن لائن اسٹور", "products bechna", "online sell"],
    tech: "Next.js + React store, MySQL database, secure checkout, admin panel aur order management. Cash on Delivery, online payments, multi-vendor sellers aur seller dashboard add-on options hain",
    timeline: "aam tor par 3–6 haftay",
    detail: "Online store ka base package — product catalogue, cart, checkout aur orders ka basic system. Cash on Delivery, online payments, multi-vendor sellers aur seller dashboard base package mein shamil nahi hain; ye add-on features hain aur sirf select karne par un ki alag price estimate mein add hoti hai.",
  },
  software: {
    keywords: ["custom software", "software banwana", "management system", "erp", "pos system", "clinic system", "hospital software", "school software", "inventory software", "سافٹ ویئر", "hisaab kitab software"],
    tech: "Web-based software (Next.js + MySQL) ya desktop app, secure staff login, roles/permissions, reports aur auto backup",
    timeline: "aam tor par 3–8 haftay, scope par depend karta hai",
    detail: "Aap ke business process ke mutabiq custom software — POS, ERP, inventory, accounts, reports, staff roles aur backup. Clinic appointment system, school system waghera bhi isi mein banta hai.",
  },
  app: {
    keywords: ["mobile app", "android app", "app banwani", "app chahiye", "موبائل ایپ", "application banwani"],
    tech: "Android/iOS app jo aap ki website ya software se connected ho, secure login, push notifications aur admin panel ke saath",
    timeline: "aam tor par 4–8 haftay",
    detail: "Android aur cross-platform mobile apps — customers aur staff kahin se bhi kaam kar saken, push notifications aur in-app payments ke options ke saath.",
  },
  poultry: {
    keywords: ["poultry", "murghi", "chicken farm", "meat shop", "farm software", "پولٹری", "saji chicken"],
    tech: "Poultry/meat ERP software, daily closing, stock/supply hisaab, profit reports aur cloud backup",
    timeline: "aam tor par 2–4 haftay",
    detail: "Poultry farm aur meat shop ka hisaab kitab software — purchase, supply, daily closing, stock, udhaar, faraq aur profit reports, sab ek jagah.",
  },
  restaurant: {
    keywords: ["restaurant", "cafe", "pos billing", "billing software", "hotel software", "ریسٹورنٹ"],
    tech: "Restaurant POS — dine-in/takeaway/delivery orders, KOT kitchen tickets, thermal receipts, inventory aur sales reports",
    timeline: "aam tor par 2–4 haftay",
    detail: "Restaurant/cafe billing system — tables, kitchen tickets, delivery orders, discounts, tax, receipts aur inventory cost reports.",
  },
  installment: {
    keywords: ["installment software", "qistoon ka software", "qist management", "قسطوں کا سافٹ ویئر"],
    tech: "Installment management software, customer accounts, due-date reminders, receipts aur defaulter reports",
    timeline: "aam tor par 2–4 haftay",
    detail: "Qistoon ka mukammal system — customers, monthly installments, due dates, reminders, receipts aur complete hisaab reports.",
  },
  game: {
    keywords: ["game", "gaming", "2d game", "3d game", "گیم", "game banwani"],
    tech: "Unity-based 2D/3D game development, Android/iOS build, ads aur in-app purchases, Play Store/App Store publish",
    timeline: "aam tor par 6–12 haftay, game ke size par depend karta hai",
    detail: "Android aur iPhone games — levels, missions, online multiplayer, ads aur in-app purchases, stores par publish karne ke saath.",
  },
  trading: {
    keywords: ["trading", "trading website", "trading platform", "forex", "crypto trading", "ٹریڈنگ"],
    tech: "Trading platform — live charts/rates, user accounts, wallet, deposit/withdraw system, KYC aur admin control panel, secure database ke saath",
    timeline: "aam tor par 4–8 haftay",
    detail: "Trading website/platform — live charts, user wallet, deposits, withdrawals, admin controls aur secure hisaab system.",
  },
  chatbot: {
    keywords: ["chatbot", "chat bot", "ai assistant", "whatsapp bot", "auto jawab", "چیٹ بوٹ"],
    tech: "AI chatbot jo aap ke business ki maloomat par trained ho — website aur WhatsApp par Urdu/English mein foran jawab, orders/enquiries auto handle",
    timeline: "aam tor par 1–3 haftay",
    detail: "AI chatbot aap ki website aur WhatsApp ke liye — customers ko 24 ghantay foran jawab, price batana, order/booking lena aur lead aap tak pohanchana.",
  },
  automation: {
    keywords: ["automation", "ai automation", "auto system", "workflow", "آٹومیشن", "kaam auto"],
    tech: "AI automation workflows — auto customer replies, reminders, reports, follow-ups aur CRM connection",
    timeline: "aam tor par 2–4 haftay",
    detail: "Business ke repeat kaam auto karein — customer replies, payment/appointment reminders, roz ki reports aur follow-ups baghair manual mehnat ke.",
  },
  loan: {
    keywords: ["loan", "loan management", "loan software", "قرض", "loan system"],
    tech: "Loan management system — customer accounts, installment schedules, due reminders, receipts aur defaulter reports, customer app ke option ke saath",
    timeline: "aam tor par 3–6 haftay",
    detail: "Loan aur qistoon ka mukammal system — customer accounts, qist calendar, due reminders, receipts aur late customers ki reports.",
  },
  qistshop: {
    keywords: ["qist shop", "electronics qist", "qiston par electronics", "electronics shop software", "tv fridge qist", "قسطوں پر الیکٹرانکس"],
    tech: "Qist-shop software — electronics stock, customer qist hisaab, due reminders, receipts aur cloud backup",
    timeline: "aam tor par 2–4 haftay",
    detail: "Qiston par electronics (TV, fridge, mobile) dene wali shops ke liye software — customer hisaab, stock, qist reminders aur receipts.",
  },
  iosapp: {
    keywords: ["ios app", "iphone app", "app store", "آئی فون ایپ"],
    tech: "iOS app design + development, App Store publish, secure login, push notifications aur admin panel",
    timeline: "aam tor par 4–8 haftay",
    detail: "iPhone apps — design, development aur App Store par publish, aap ki website/software se connected, secure login ke saath.",
  },
  ads: {
    keywords: ["ads making", "ad banana", "facebook ads", "instagram ads", "google ads", "advertisement", "اشتہار"],
    tech: "Facebook/Instagram/Google ad creatives, copywriting aur targeted campaigns, monthly management aur reports ke saath",
    timeline: "single ad 1–2 din, monthly management ongoing",
    detail: "Facebook, Instagram aur Google ads — creative design, copy aur targeted campaign jo aap ke customers tak pohanchay.",
  },
  marketing: {
    keywords: ["social media marketing", "marketing", "page management", "facebook page", "instagram marketing", "tiktok marketing", "سوشل میڈیا مارکیٹنگ"],
    tech: "Facebook, Instagram aur TikTok page management, designed posts/reels, ads management aur monthly growth reports",
    timeline: "monthly service, pehle month se shuru",
    detail: "Social media page management aur growth campaigns — posts, reels aur ads jo followers ko asal customers mein badlein.",
  },
  content: {
    keywords: ["content creation", "reels banana", "posts design", "product photography", "promo video", "کانٹینٹ"],
    tech: "Posts, reels, product photos aur promotional videos — brand design ke saath, har platform ke liye ready",
    timeline: "monthly service, pehle month se shuru",
    detail: "Content creation — designed posts, reels, product photography, promo videos aur logo/branding.",
  },
};

/** Option-level synonyms so free-text project descriptions auto-pick options. */
const OPTION_SYNONYMS: Record<string, string[]> = {
  admin: ["admin panel", "khud change", "khud edit"],
  booking: ["booking", "appointment", "online order form"],
  seo: ["seo", "google par ana", "ranking"],
  multi: ["urdu english", "do zuban", "two language"],
  cod: ["cash on delivery", "cod"],
  pay: ["online payment", "card payment", "easypaisa", "jazzcash"],
  seller: ["multi vendor", "sellers bhi", "other sellers"],
  products: ["products upload", "catalogue upload"],
  inventory: ["inventory", "stock"],
  accounts: ["accounts", "ledger", "profit report"],
  branches: ["multi branch", "branches", "doosri branch"],
  backup: ["backup"],
  roles: ["staff roles", "permissions", "cashier"],
  ios: ["ios", "iphone"],
  push: ["push notification", "notifications"],
  "pay-app": ["in-app payment", "app payment"],
  "online-p": ["online", "cloud"],
  "online-r": ["online", "cloud"],
  "online-i": ["online", "cloud"],
  "online-q": ["online", "cloud"],
  "wa-c": ["whatsapp"],
  "urdu-c": ["urdu"],
  "order-c": ["order lena", "booking lena"],
  "charts-t": ["live chart", "charts", "live rates"],
  "wallet-t": ["wallet", "deposit withdraw"],
  "kyc-t": ["kyc", "id verify"],
  "3d-g": ["3d"],
  "multi-g": ["multiplayer", "online khelein"],
  "reminder-i": ["reminder"],
  "reminder-l": ["reminder"],
  "reminder-q": ["reminder"],
  "reminder-a": ["reminder"],
  "stock-q": ["stock"],
  "stock-p": ["stock", "supply"],
  "tables-r": ["table", "dine-in", "kot"],
  "delivery-r": ["delivery", "takeaway", "rider"],
  "inventory-r": ["inventory", "recipe", "wastage"],
  "gallery-pf": ["gallery"],
  "blog-pf": ["blog"],
  "catalog-ls": ["catalogue", "catalog", "products list"],
  "wa-order-ls": ["whatsapp order", "whatsapp ordering"],
  "maps-ls": ["google maps"],
  "models-ev": ["models", "range", "battery"],
  "emi-ev": ["installment calculator", "qist calculator"],
  "pages": ["extra pages", "zyada pages"],
  "schedule-l": ["schedule", "calendar"],
  "defaulter-l": ["defaulter", "late customer"],
  "app-l": ["customer app", "mobile app"],
  "receipt-q": ["receipt", "raseed"],
  "receipt-i": ["receipt", "raseed"],
  "closing-p": ["daily closing", "closing", "munafa"],
  "email-p": ["email report"],
  "reply-a": ["auto reply", "auto jawab"],
  "report-a": ["auto report", "roz ki report"],
  "crm-a": ["crm"],
  "publish-g": ["play store", "app store publish"],
  "levels-g": ["levels", "missions"],
  "ads-g": ["ads", "in-app purchase"],
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const fmt = (n: number) => "Rs " + n.toLocaleString("en-PK");
const usd = (n: number) => "$" + Math.round(n / USD_RATE).toLocaleString("en-US");

function normalize(s: string): string {
  return s
    .toLowerCase()
    .replace(/[؟?!.,،؛:;()[\]{}"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function serviceById(id?: string): EstimateService | undefined {
  return ESTIMATE_SERVICES.find((s) => s.id === id);
}

function basePriceText(s: EstimateService): string {
  if (s.base === 0) return s.fromLabel ?? "options ke mutabiq";
  return `${fmt(s.base)}${s.monthly ? " / month" : ""} se shuru`;
}

/** Score every service against the message; specific phrases beat generic. */
function detectService(text: string): EstimateService | undefined {
  const t = " " + normalize(text) + " ";
  let best: { s: EstimateService; score: number } | undefined;
  for (const s of ESTIMATE_SERVICES) {
    const training = TRAINING[s.id];
    let score = 0;
    for (const kw of training?.keywords ?? []) {
      if (t.includes(normalize(kw))) score += kw.length > 8 ? 3 : 2;
    }
    if (t.includes(normalize(s.title))) score += 4;
    if (score > 0 && (!best || score > best.score)) best = { s, score };
  }
  return best?.s;
}

function detectOptions(s: EstimateService, text: string): string[] {
  const t = normalize(text);
  const picked: string[] = [];
  for (const o of s.options) {
    const syns = OPTION_SYNONYMS[o.id] ?? [];
    const labelHit = t.includes(normalize(o.label));
    const synHit = syns.some((syn) => t.includes(normalize(syn)));
    if (labelHit || synHit) picked.push(o.id);
  }
  return picked;
}

function calculate(s: EstimateService, picked: string[], timeline?: string) {
  let oneTime = s.monthly ? 0 : s.base;
  let monthly = s.monthly ? s.base : 0;
  for (const o of s.options) {
    if (!picked.includes(o.id)) continue;
    if (o.monthly) monthly += o.price;
    else oneTime += o.price;
  }
  if (timeline === "fast") {
    oneTime = Math.round(oneTime * 1.25);
    monthly = Math.round(monthly * 1.15);
  }
  return { oneTime, monthly };
}

/**
 * Running total shown under the feature rates while the client is still
 * selecting: base + selected add-ons = total, refreshed on every selection
 * so the client always sees what the bill has reached so far.
 */
function runningTotalText(s: EstimateService, picked: string[]): string {
  const { oneTime, monthly } = calculate(s, picked);
  let addonOneTime = 0;
  let addonMonthly = 0;
  let addonCount = 0;
  for (const o of s.options) {
    if (!picked.includes(o.id)) continue;
    addonCount += 1;
    if (o.monthly) addonMonthly += o.price;
    else addonOneTime += o.price;
  }
  const lines: string[] = ["------------------------------"];
  lines.push(
    s.base > 0
      ? `Base: ${fmt(s.base)}${s.monthly ? " / month" : ""}`
      : "Base: — (price selected options se banti hai)",
  );
  if (addonCount === 0) {
    lines.push(`Selected add-ons: abhi koi nahi — ${fmt(0)}`);
  } else {
    const parts: string[] = [];
    if (addonOneTime > 0) parts.push(fmt(addonOneTime));
    if (addonMonthly > 0) parts.push(`${fmt(addonMonthly)} / month`);
    if (!parts.length) parts.push(fmt(0));
    lines.push(`Selected add-ons (${addonCount}): ${parts.join(" + ")}`);
  }
  if (oneTime > 0 && monthly > 0) {
    lines.push(`💰 Ab tak ka TOTAL (one-time): ${fmt(oneTime)} (≈ ${usd(oneTime)} USD)`);
    lines.push(`💰 Ab tak ka TOTAL (monthly): ${fmt(monthly)} / month (≈ ${usd(monthly)} USD / month)`);
  } else if (oneTime > 0) {
    lines.push(`💰 Ab tak ka TOTAL: ${fmt(oneTime)} (≈ ${usd(oneTime)} USD)`);
  } else if (monthly > 0) {
    lines.push(`💰 Ab tak ka TOTAL: ${fmt(monthly)} / month (≈ ${usd(monthly)} USD / month)`);
  } else {
    lines.push(`💰 Ab tak ka TOTAL: ${fmt(0)} — option select karein, total yahin update hota rahega`);
  }
  return lines.join("\n");
}

function estimateText(s: EstimateService, ctx: ChatContext): string {
  const subtotal = calculate(s, ctx.picked);
  const { oneTime, monthly } = calculate(s, ctx.picked, ctx.timeline);
  const lines: string[] = [`${s.icon} ${s.title} — aap ki estimate:`];
  if (s.base > 0)
    lines.push(`• Base package: ${fmt(s.base)}${s.monthly ? " / month" : ""}`);
  for (const o of s.options) {
    if (ctx.picked.includes(o.id))
      lines.push(`• Add-on — ${o.label}: ${fmt(o.price)}${o.monthly ? " / month" : ""}`);
  }
  lines.push("------------------------------");
  if (ctx.timeline === "fast") {
    // Show the maths so base + add-ons visibly adds up to the TOTAL.
    if (subtotal.oneTime > 0)
      lines.push(`Subtotal (base + add-ons): ${fmt(subtotal.oneTime)}`);
    if (subtotal.monthly > 0)
      lines.push(`Subtotal monthly (base + add-ons): ${fmt(subtotal.monthly)} / month`);
    const fastParts: string[] = [];
    if (oneTime > subtotal.oneTime) fastParts.push(`+ ${fmt(oneTime - subtotal.oneTime)}`);
    if (monthly > subtotal.monthly)
      fastParts.push(`+ ${fmt(monthly - subtotal.monthly)} / month`);
    if (fastParts.length) lines.push(`• Fast delivery charges: ${fastParts.join("  ")}`);
  }
  if (oneTime > 0 && monthly > 0) {
    lines.push(`💰 TOTAL (one-time): ${fmt(oneTime)} (≈ ${usd(oneTime)} USD)`);
    lines.push(`💰 TOTAL (monthly): ${fmt(monthly)} / month (≈ ${usd(monthly)} USD / month)`);
  } else if (oneTime > 0) {
    lines.push(`💰 TOTAL: ${fmt(oneTime)} (≈ ${usd(oneTime)} USD)`);
  } else if (monthly > 0) {
    lines.push(`💰 TOTAL: ${fmt(monthly)} / month (≈ ${usd(monthly)} USD / month)`);
  } else {
    lines.push(`💰 TOTAL: ${fmt(0)}`);
  }
  lines.push(
    "Ye ek andaza hai — final price aap ki exact requirements dekh kar likh kar confirm hogi, koi hidden charge nahi hoga.",
  );
  return lines.join("\n");
}

function optionsPrompt(s: EstimateService, ctx: ChatContext): ChatReply {
  const pickedLabels = s.options
    .filter((o) => ctx.picked.includes(o.id))
    .map((o) => o.label);
  const list = s.options
    .map((o, i) =>
      ctx.picked.includes(o.id)
        ? `${i + 1}. ✓ ${o.label} — note ho gaya hai, estimate mein sirf ek dafa add hoga`
        : `${i + 1}. ${o.label} — add-on ${fmt(o.price)}${o.monthly ? "/month" : ""}`,
    )
    .join("\n");
  const head = pickedLabels.length
    ? `Theek hai, ye add-on features note kar liye hain: ${pickedLabels.join(", ")}.\n`
    : "";
  return {
    text:
      `${head}${s.icon} ${s.title} ki base price ${basePriceText(s)} hai.\n` +
      `Neeche wale tamam features add-ons hain — base price mein shamil nahi. Jo select karein ge, sirf wohi base ke ilawa add honge; jo pehle se note hain, un ki price dobara nahi lagegi.\n${list}\n` +
      `${runningTotalText(s, ctx.picked)}\n` +
      `Aur add-on chahiye to naam ya number likh dein (ya neeche se select karein) — har selection par total neeche update ho jayega. Agar add-ons nahi chahiye to "Sirf basic package" keh dein, aur jab ho jaye to "Estimate bana dein".`,
    suggestions: [
      ...s.options.filter((o) => !ctx.picked.includes(o.id)).map((o) => o.label),
      "Sirf basic package",
      "Estimate bana dein",
    ],
    context: { ...ctx, stage: "options", serviceId: s.id },
  };
}

function timelinePrompt(s: EstimateService, ctx: ChatContext): ChatReply {
  return {
    text:
      `Bohat khoob. Aakhri sawal — ${s.title} ka kaam kitni jaldi chahiye? Normal time mein ${TRAINING[s.id]?.timeline ?? "scope ke mutabiq time lagega"}. Jaldi chahiye ho to fast delivery lagti hai.\n` +
      `${runningTotalText(s, ctx.picked)}\n` +
      `Normal time par yehi total rahega. Fast delivery par one-time total par 25% aur monthly total par 15% izafa hoga — final estimate mein TOTAL alag se wazeh likha hoga.`,
    suggestions: ["Normal time", "Jaldi chahiye (fast delivery)"],
    context: { ...ctx, stage: "timeline", serviceId: s.id },
  };
}

function finishEstimate(s: EstimateService, ctx: ChatContext): ChatReply {
  const est = estimateText(s, ctx);
  return {
    text:
      `${est}\n\nAgar ye estimate theek lage to main aap ki request team tak pohancha dun — ` +
      `pehle apna naam bata dein, phir WhatsApp number, hum khud rabta kar lein ge.`,
    suggestions: ["Skip kar dein"],
    context: { ...ctx, stage: "leadName", serviceId: s.id, estimateText: est },
  };
}

/* ------------------------------------------------------------------ */
/* General knowledge (FAQs, company, process, technology)              */
/* ------------------------------------------------------------------ */

interface Intent {
  patterns: string[];
  answer: string;
  suggestions?: string[];
}

const SERVICE_LIST_TEXT =
  "Hum ye sab banate hain:\n" +
  ESTIMATE_SERVICES.map((s) => `${s.icon} ${s.title} — ${basePriceText(s)}`).join("\n") +
  "\nKis cheez ki detail ya price chahiye? Apna project bhi share kar sakte hain, main estimate bana dungi.";

const INTENTS: Intent[] = [
  {
    patterns: [
      "ap ka naam", "aap ka naam", "tumhara naam", "tera naam", "naam kya hai",
      "naam kya ha", "what is your name", "your name", "who are you",
      "ap kon ho", "aap kaun hain", "تمہارا نام", "آپ کا نام", "نام کیا ہے",
    ],
    answer:
      "Mera naam Kashmala hai, main ARZ Institute of Technology ki AI assistant hoon. " +
      "Main aap ko services, prices aur technology ki maloomat de sakti hoon, aur aap ke project ki estimate bhi bana sakti hoon. Batayein, aap ko kya banwana hai?",
    suggestions: GREETING_SUGGESTIONS,
  },
  {
    patterns: [
      "kis company ne banaya", "kis ne banaya", "kis ne banai", "kis ne create",
      "who made you", "who created you", "who built you", "company ne banaya",
      "تمہیں کس نے بنایا", "آپ کو کس نے بنایا", "کس کمپنی نے بنایا",
    ],
    answer:
      "Mujhe ARZ Institute of Technology ne banaya hai — wahi company jo websites, software, mobile apps, games, AI chatbot aur AI automation systems banati hai. " +
      "Main unhi ke clients ki madad ke liye yahan hoon: sawalon ke jawab, project samajhna aur estimate price banana.",
    suggestions: GREETING_SUGGESTIONS,
  },
  {
    patterns: [
      "founder", "owner kaun", "owner kon", "malik kaun", "malik kon",
      "company ka owner", "ceo kaun", "ceo kon", "who is the owner",
      "who founded", "بانی", "مالک کون",
    ],
    answer:
      "ARZ Institute of Technology ke founder aur owner Zeeshan Ahmad hain. " +
      "Wohi team ki rehnumai karte hain jo aap ke liye website, software, app ya AI system banati hai.",
    suggestions: GREETING_SUGGESTIONS,
  },
  {
    patterns: ["assalam", "salam", "hello", "hi ", "hey", "السلام"],
    answer:
      "Wa alaikum assalam! Khush amdeed ARZ Institute of Technology mein. Batayein, aap ko kya banwana hai — website, software, app, ya kuch aur? Apna project share karein, main estimate bhi bana dungi.",
    suggestions: GREETING_SUGGESTIONS,
  },
  {
    patterns: ["services bata", "kya kya banate", "kya services", "sab services", "what services", "خدمات"],
    answer: SERVICE_LIST_TEXT,
    suggestions: ["Website banwani hai", "Software ki price bata dein", "Apna project share karna hai"],
  },
  {
    patterns: ["technology", "tech stack", "kis technology", "kaunsi technology", "programming language", "ٹیکنالوجی"],
    answer:
      "Hum modern aur reliable technology use karte hain: websites aur web software ke liye Next.js + React + TypeScript, database MySQL/MariaDB, mobile apps Android/iOS (cross-platform bhi), games Unity 2D/3D, AI chatbot/automation trained systems, aur sab kuch secure login, SSL aur auto backup ke saath cloud par. Har project ke liye wahi technology chunte hain jo us ke liye sab se behtar aur lambi chale.",
    suggestions: ["Apna project share karna hai", "Services bata dein"],
  },
  {
    patterns: ["process", "kaam kaise hota", "kaise shuru", "steps", "طریقہ"],
    answer:
      "Kaam ka process simple hai: 1) Aap apna project batate hain, 2) Hum likhi hui estimate aur time confirm karte hain, 3) Advance se kaam shuru, design/demo aap ko dikhate hain, 4) Development aur testing, 5) Launch/delivery aur istemal ki training, 6) Delivery ke baad bhi support — hum 24 ghantay available hain.",
    suggestions: ["Apna project share karna hai", "Payment kaise hoti hai?"],
  },
  {
    patterns: ["payment", "advance", "paisa kaise", "ادائیگی", "payment kaise"],
    answer:
      "Kaam advance payment se shuru hota hai aur baqi payment delivery par hoti hai. Advance kitna hoga ye project ke size par depend karta hai — pehle din hi price aur payment plan likh kar confirm karte hain, har payment ki receipt milti hai aur beech mein koi hidden charge nahi aata.",
    suggestions: ["Apna project share karna hai", "Price bata dein"],
  },
  {
    patterns: ["domain", "hosting", "ڈومین", "ہوسٹنگ"],
    answer:
      "Ji, domain aur hosting hum setup kar ke website live kar dein ge. Domain aap ke naam par register hota hai taake ownership hamesha aap ke paas rahe. Hosting fast aur secure rakhtay hain, SSL certificate ke saath.",
    suggestions: ["Website banwani hai", "Apna project share karna hai"],
  },
  {
    patterns: ["support", "revision", "delivery ke baad", "masla ho", "سپورٹ"],
    answer:
      "Delivery ke baad agreed scope ke andar reasonable revisions included hain, aur hum 24 ghantay available hain — koi masla ho to message karein, jawab mil jayega. Chahen to monthly maintenance/support package bhi le sakte hain jis mein updates, backup aur chhoti changes shamil hoti hain.",
    suggestions: ["Apna project share karna hai"],
  },
  {
    patterns: ["time kitna", "kitna time", "kitne din", "deadline", "جلدی", "کتنا وقت"],
    answer:
      "Time project par depend karta hai: simple website 1–2 haftay, e-commerce/custom software 3–6 haftay, mobile app 4–8 haftay, game 6–12 haftay. Apna project share karein to main usi ke mutabiq time aur estimate dono bata dungi. Jaldi chahiye ho to fast delivery option bhi hai.",
    suggestions: ["Apna project share karna hai", "Services bata dein"],
  },
  {
    patterns: ["kahan hai", "address", "location", "office kahan", "پتہ", "timing", "open", "hours"],
    answer:
      "ARZ Institute of Technology Purana Chawinda Road, near Eliya Gym, Zafarwal (District Narowal) mein hai — hum 24 ghantay, 7 din open hain. Zafarwal/Narowal ke clients mil kar bhi baat kar sakte hain, aur hum online poore Pakistan aur bahar ke clients ke saath bhi kaam karte hain.",
    suggestions: ["Apna project share karna hai", "Rabta karna hai"],
  },
  {
    patterns: ["rabta", "contact", "baat karni", "insan se", "human", "whatsapp par", "رابطہ"],
    answer:
      "Bilkul! Aap apna naam aur WhatsApp number yahin de dein, team khud aap se rabta kar legi. Ya page par diye gaye WhatsApp button aur contact form se bhi message kar sakte hain — hum 24 ghantay jawab dete hain. Pehle apna naam bata dein?",
    suggestions: ["Apna project share karna hai"],
  },
  {
    patterns: ["discount", "kam price", "sasta", "negotiate", "رعایت"],
    answer:
      "Price hamesha kaam ke scope ke mutabiq hoti hai — agar budget limited hai to hum features ko phases mein baant kar pehle zaroori cheezein bana dete hain, baqi baad mein add ho jati hain. Apna project aur budget share karein, main usi mein behtareen package bana dungi.",
    suggestions: ["Apna project share karna hai"],
  },
  {
    patterns: ["portfolio", "previous work", "pehle kaam", "examples", "sample", "کام دکھائیں"],
    answer:
      "Hamare live projects mein ZubairFarm — MeatFlow (poultry/meat ERP, zubairfarm.com), Zam Zam POS (restaurant billing system) aur Raheela Homeopathic Clinic ki website (appointment booking + medicine shop + admin backend) shamil hain. Ye systems asal businesses roz istemal kar rahe hain.",
    suggestions: ["Apna project share karna hai", "Services bata dein"],
  },
  {
    patterns: ["security", "secure", "backup", "data safe", "حفاظت"],
    answer:
      "Security ka khaas khayal rakhte hain: secure login, staff roles/permissions, SSL, aur auto cloud backup taake data kabhi zaya na ho. Admin panel sirf authorized logon ke liye hota hai aur har system mein hisaab ki reports mehfooz rehti hain.",
    suggestions: ["Apna project share karna hai"],
  },
  {
    patterns: ["seo", "google par ana", "ranking", "first page"],
    answer:
      "Website ke saath Google SEO setup aur Google Maps listing dono karte hain taake customers aap ko search mein dhundh saken. Sach ye hai ke Google par pehli position ki guarantee koi nahi de sakta — lekin sahi technical SEO, mukammal profile aur reviews ranking mein bohat madad karte hain.",
    suggestions: ["Google Maps Listing chahiye", "Website banwani hai"],
  },
  {
    patterns: ["shukriya", "thank", "شکریہ", "great", "bohat acha"],
    answer:
      "Bohat shukriya! Jab bhi project shuru karna ho, yahin apni requirement share kar dein — main estimate bana dungi aur team aap se rabta kar legi. Kuch aur poochna hai?",
    suggestions: GREETING_SUGGESTIONS,
  },
  {
    patterns: ["allah hafiz", "bye", "خدا حافظ"],
    answer: "Allah Hafiz! ARZ Institute of Technology 24 ghantay available hai — jab chahen wapas aa kar project share kar dein.",
    suggestions: GREETING_SUGGESTIONS,
  },
];

/* Detailed public-level training for our live projects. No client-private
   data, no internal rates or hisaab formulas — only what a visitor can
   already see, explained so a similar business can ask for its own system. */
const PROJECT_INTENTS: Intent[] = [
  {
    patterns: [
      "zubairfarm", "zubair farm", "meatflow", "meat flow", "زبیر فارم", "میٹ فلو",
    ],
    answer:
      "ZubairFarm — MeatFlow hamara banaya hua poultry aur meat business ka mukammal ERP software hai, jo zubairfarm.com par live hai aur asal business roz istemal kar raha hai.\n" +
      "Is mein kya hai: alag alag panels — Admin, POS (retail sale), Entry Operator (roz ki entry) aur Recovery Operator (udhaar recovery) — har staff ka apna username aur PIN, taake har banda sirf apna kaam dekhe. Roz ki purchase, supply aur POS sale ki entry hoti hai, phir system khud daily hisaab aur profit reports bana deta hai. Udhaar/recovery ka record, expenses, multi-branch support, mobile par chalne wali PWA app aur auto backup bhi shamil hai.\n" +
      "Technology: Next.js + MySQL par bana cloud software hai — mobile ya computer, kahin se bhi login karke kaam ho sakta hai, data secure aur backup ke saath.\n" +
      "Ye kis ke liye hai: poultry farm, chicken sale centre aur meat shop — wholesale aur retail dono kaam karne walon ke liye.\n" +
      "Agar aap ke farm ya meat shop ke liye bhi aisa hi system chahiye to main abhi aap ki estimate price bana dun?",
    suggestions: ["Poultry Farm Software ki estimate bana dein", "Apna project share karna hai", "Services bata dein"],
  },
  {
    patterns: [
      "zam zam", "zamzam", "زم زم",
    ],
    answer:
      "Zam Zam POS hamara banaya hua restaurant billing system hai — restaurant aur cafe ke roz ke kaam ke liye.\n" +
      "Is mein kya hai: menu aur rates management, tez order entry aur billing, receipt print, tables/dine-in aur takeaway orders, kitchen tak order pohanchana, discounts, din bhar ki sales aur hisaab reports, aur staff ke liye alag login taake cashier aur manager ka kaam alag rahe. Rush ke time par bhi billing rukti nahi — system isi liye compact aur fast banaya gaya hai.\n" +
      "Technology: Laravel par bana hai, web aur desktop dono versions mein chal sakta hai, database ke saath mehfooz hisaab aur reports.\n" +
      "Ye kis ke liye hai: restaurant, cafe, fast food aur hotel — jahan roz billing, orders aur sales ka hisaab hota hai.\n" +
      "Agar aap ke restaurant ke liye bhi aisa POS chahiye to main abhi estimate price bana dun?",
    suggestions: ["Restaurant POS Software ki estimate bana dein", "Apna project share karna hai", "Services bata dein"],
  },
  {
    patterns: [
      "raheela clinic", "raheela homeopathic", "clinic ki website", "clinic website",
      "رحیلہ کلینک", "ہومیوپیتھک کلینک",
    ],
    answer:
      "Raheela Homeopathic Clinic ki website aur system hum ne banaya hai — sirf website nahi, poora clinic management system hai.\n" +
      "Is mein kya hai: online appointment booking (fee online jama karke screenshot bhejna ya counter par dena — admin verify karta hai, phir appointment confirm hoti hai), har mareez ka token number aur queue system taake bari ka pata rahe, staff pehle se patient file tayyar kar deta hai taake doctor ka time bache, mareez ka apna account jahan us ki medicine aur course ka roz ka record rehta hai, online medicine shop, aur clinic courses (masalan allergy course) website se enroll karke backend se manage karna. Admin panel se appointments, queue, orders, medicines aur courses sab control hote hain.\n" +
      "Technology: Next.js + MySQL par bana hai, mobile-friendly design aur voice welcome ke saath.\n" +
      "Ye kis ke liye hai: clinic, hospital, doctor aur homeopathic/herbal practice — jahan appointment, token, patient record aur medicine sale ek hi system mein chahiye.\n" +
      "Agar aap ke clinic ke liye bhi aisa system chahiye to main abhi estimate price bana dun?",
    suggestions: ["Custom Software ki estimate bana dein", "Apna project share karna hai", "Services bata dein"],
  },
  {
    patterns: [
      "rumamall kya", "ruma mall kya", "rumamall hai", "rumamall project",
      "روما مال کیا", "روما مال",
    ],
    answer:
      "RumaMall ek global online marketplace hai — yani ek aisi website jahan bohat si categories ke products hote hain aur sellers apni online dukaan bana kar wohi products apne naam se bech sakte hain.\n" +
      "Is mein kya hai: bara product catalogue (electronics, fashion, bags, watches, gaming waghera), search aur categories, cart aur checkout, seller dashboard, orders ka poora system, buyer-seller messaging, reviews aur ratings, wallet aur earning system, aur referral system. Admin ke liye alag panel hai jahan se stores, orders, payments aur poori website manage hoti hai.\n" +
      "Seller ko apna stock khareed kar rakhna nahi parta — system mein maujood products ko apni dukaan par relist karke bechna shuru kar sakta hai. Earning ka poora model main alag se bhi samjha sakti hoon — poochein \"RumaMall se earning kasay hogi\".",
    suggestions: ["RumaMall se earning kasay hogi?", "RumaMall par seller kasay banein?", "Apna project share karna hai"],
  },
  {
    patterns: [
      "rumamall earning", "rumamall se earning", "earning kasay hogi", "earning kaise hogi",
      "rumamall profit", "rumamall munafa", "rumamall business model", "business model samjha",
      "روما مال سے کمائی", "کمائی کیسے ہوگی",
    ],
    answer:
      "RumaMall ka business model simple hai, step by step samjhein:\n" +
      "1) Seller system ke products apni dukaan par relist karta hai. Har product ki retail price hoti hai, aur seller ke liye wholesale price us se 20% kam hoti hai — yani retail ka 0.8 hissa. Masalan product $100 ka hai to seller ki wholesale price $80 hogi.\n" +
      "2) Jab buyer order karta hai, seller apne Wallet se sirf wholesale price ($80) pay karta hai. Wholesale payment verify hue baghair order aage nahi barhta — ye system ka rule hai taake koi dhoka na ho.\n" +
      "3) Order deliver ho jaye aur admin use complete kare, to seller ko poori retail rakam ($100) us ke Available balance mein mil jati hai — yani wholesale ke $80 wapas aur $20 profit, dono.\n" +
      "4) Sale par commission ZERO hai — RumaMall seller ki sale se koi hissa nahi kaatta, profit poora seller ka hota hai.\n" +
      "5) Is ke ilawa referral earning bhi hai: Level 1 par referred seller ke profit ka 10%, Level 2 par 5% aur Level 3 par 2% milta hai. Ye paisa platform deta hai, us seller ke profit se nahi katta.\n" +
      "To short mein: seller wholesale par product uthata hai, retail par bechta hai, farq us ka profit hai — baghair stock rakhe, baghair commission diye.",
    suggestions: ["RumaMall par seller kasay banein?", "Referral system samjha dein", "Wallet aur withdrawal kasay hai?"],
  },
  {
    patterns: [
      "seller kasay bane", "seller kaise bane", "seller banna", "rumamall seller",
      "dukaan kasay banayein rumamall", "store kasay banayein", "سیلر کیسے بنیں",
    ],
    answer:
      "RumaMall par seller banna asaan hai:\n" +
      "1) Seller registration form bharein — Gmail par OTP code aayega, wo confirm karein, kuch sawalon ke jawab dein aur terms accept karein.\n" +
      "2) Aap ki store ki request admin ke paas jati hai, approve hone par aap ki online dukaan ban jati hai aur seller dashboard mil jata hai.\n" +
      "3) Apne Wallet mein deposit karein — yehi paisa wholesale payment ke liye istemal hota hai.\n" +
      "4) Catalogue se products chun kar apni dukaan par relist karein. Buyer order kare to Wallet se wholesale price pay karein, order complete hone par poori retail rakam Available balance mein aa jayegi.\n" +
      "Sale commission zero hai, is liye jo profit banta hai wo poora aap ka hai. Agar aap ke liye bhi aisi marketplace website banwani ho to main estimate bana dun?",
    suggestions: ["RumaMall se earning kasay hogi?", "E-commerce Website ki estimate bana dein", "Apna project share karna hai"],
  },
  {
    patterns: [
      "wholesale model", "relist", "wholesale kasay", "wholesale price kasay",
      "converter", "ہول سیل", "ری لسٹ",
    ],
    answer:
      "Wholesale aur relist model is tarah kaam karta hai:\n" +
      "System ke har product ki ek retail price hai. Seller jab product apni dukaan par relist karta hai, to us ke liye wholesale price retail ka 0.8 hissa hoti hai — yani 20% kam. Masalan $50 wala product seller ko $40 wholesale mein parta hai, aur bechne par $10 profit banta hai.\n" +
      "Buyer ka order aane par seller apne Wallet se wholesale rakam pay karta hai. Ye payment verify hone ke baad hi order process aur ship hota hai — pehle payment, phir delivery, taake system mehfooz rahe.\n" +
      "Order deliver aur admin complete kare to poori retail rakam seller ke Available balance mein aa jati hai: wholesale wapas plus profit. Is tarah seller ko pehle se stock khareedna nahi parta, sirf order aane par wholesale pay karna hota hai.",
    suggestions: ["RumaMall se earning kasay hogi?", "Wallet aur withdrawal kasay hai?", "Apna project share karna hai"],
  },
  {
    patterns: [
      "referral", "refer karne", "team earning", "level 1", "l1 l2", "ریفریل",
    ],
    answer:
      "RumaMall ka referral system teen levels ka hai:\n" +
      "• Level 1 (jo seller aap seedha layein): us ke profit ka 10%\n" +
      "• Level 2 (aap ke seller ke laye hue seller): profit ka 5%\n" +
      "• Level 3: profit ka 2%\n" +
      "Sab se achi baat: ye referral paisa platform apni taraf se deta hai — jis seller ne sale ki hai, us ke profit se ek paisa bhi nahi katta. Masalan aap ke Level 1 seller ne $20 profit kamaya to aap ko $2 referral milega, aur seller ko us ke poore $20 bhi milenge.\n" +
      "Referral earning order ship hone par aap ke Available balance mein aati hai, jahan se aap withdrawal kar sakte hain.",
    suggestions: ["RumaMall se earning kasay hogi?", "Wallet aur withdrawal kasay hai?", "Apna project share karna hai"],
  },
  {
    patterns: [
      "wallet", "available balance", "withdrawal", "paisa nikalna", "earning nikalna",
      "withdraw kasay", "والٹ", "رقم نکالنا",
    ],
    answer:
      "RumaMall mein do balances hain, dono ka kaam alag hai:\n" +
      "• Wallet: is mein aap deposit karte hain, aur isi se orders ki wholesale payment hoti hai. Wholesale sirf Wallet se pay hoti hai.\n" +
      "• Available: aap ki earning yahan aati hai — order complete hone par poori retail rakam, aur referral earning bhi. Withdrawal isi Available balance se hota hai.\n" +
      "Withdrawal ki security ke liye authenticator app (2FA) lazmi hai — yani paisa nikalne se pehle aap ke phone ki authenticator app se code confirm hota hai, taake koi aur aap ke account se paisa na nikaal sake. Withdrawal request admin approve karta hai, phir payout ho jata hai.",
    suggestions: ["RumaMall se earning kasay hogi?", "Commission kitna hai?", "Apna project share karna hai"],
  },
  {
    patterns: [
      "commission kitna", "commission hai", "sale commission", "rumamall commission", "کمیشن",
    ],
    answer:
      "RumaMall par sale commission ZERO hai — 0%. Seller jo product bechta hai, us ke profit se platform koi hissa nahi kaatta. Masalan $100 retail aur $80 wholesale wala product becha to $20 profit poora seller ka hai, aur order complete hone par poore $100 Available balance mein aate hain.\n" +
      "Referral earning bhi seller ke profit se nahi katti — wo platform apni taraf se deta hai. Yani seller ki kamai par koi katauti nahi hoti.",
    suggestions: ["RumaMall se earning kasay hogi?", "Referral system samjha dein", "Apna project share karna hai"],
  },
];

function matchIntent(text: string): Intent | undefined {
  const t = normalize(text);
  return INTENTS.find((i) => i.patterns.some((p) => t.includes(normalize(p))));
}

/* ------------------------------------------------------------------ */
/* Main conversation engine                                            */
/* ------------------------------------------------------------------ */

const PRICE_WORDS = ["price", "kitne", "kitna", "rate", "cost", "قیمت", "charges", "fees"];
const PROJECT_WORDS = [
  "meri", "mera", "hamari", "chahiye", "banwana", "banwani", "banana hai",
  "project", "business hai", "shop hai", "dukaan hai", "چاہیے", "بنوانا", "بنوانی", "میرے لیے", "estimate bana",
];

export function processChat(rawInput: string, ctx: ChatContext): ChatReply {
  const input = rawInput.trim();
  const t = normalize(input);
  const service = serviceById(ctx.serviceId);

  /* ----- lead capture stages ----- */
  if (ctx.stage === "leadName") {
    if (t.includes("skip")) {
      return {
        text: "Koi baat nahi! Estimate aap ke samne hai — jab dil chahe, yahin wapas aa kar project share kar dein ya WhatsApp button se rabta kar lein. Kuch aur poochna hai?",
        suggestions: GREETING_SUGGESTIONS,
        context: initialContext(),
      };
    }
    const name = input.replace(/^(mera naam|my name is|i am|main)\s+/i, "").trim();
    if (name.length < 2) {
      return {
        text: "Apna naam bata dein taake team aap ko sahi naam se rabta kar sake.",
        suggestions: ["Skip kar dein"],
        context: ctx,
      };
    }
    return {
      text: `Shukriya ${name}! Ab apna WhatsApp number bata dein — team usi par rabta karegi. Aap ki maloomat private rahegi.`,
      suggestions: ["Skip kar dein"],
      context: { ...ctx, stage: "leadPhone", name },
    };
  }

  if (ctx.stage === "leadPhone") {
    if (t.includes("skip")) {
      return {
        text: "Theek hai, koi masla nahi. Jab ready hon to WhatsApp button ya contact form se rabta kar lein — hum 24 ghantay available hain.",
        suggestions: GREETING_SUGGESTIONS,
        context: initialContext(),
      };
    }
    const digits = input.replace(/[^\d+]/g, "");
    const digitCount = digits.replace(/\D/g, "").length;
    if (digitCount < 10 || digitCount > 15) {
      return {
        text: "Ye number theek nahi lag raha — apna mukammal WhatsApp number likh dein, masalan 03xx xxxxxxx.",
        suggestions: ["Skip kar dein"],
        context: ctx,
      };
    }
    const svcTitle = service?.title ?? "General enquiry";
    const messageParts = [
      ctx.project ? `Project: ${ctx.project}` : "",
      ctx.picked.length && service
        ? `Features: ${service.options.filter((o) => ctx.picked.includes(o.id)).map((o) => o.label).join(", ")}`
        : "",
      ctx.timeline ? `Timeline: ${ctx.timeline === "fast" ? "Fast delivery" : "Normal"}` : "",
      ctx.estimateText ? `Chatbot estimate:\n${ctx.estimateText}` : "",
      "Source: Website AI chatbot",
    ].filter(Boolean);
    return {
      text: "Ek minute, aap ki request save kar rahi hoon…",
      suggestions: [],
      context: { ...ctx, stage: "done" },
      saveLead: {
        name: ctx.name ?? "",
        phone: digits,
        service: svcTitle,
        message: messageParts.join("\n").slice(0, 2000),
      },
    };
  }

  /* ----- estimate flow stages ----- */
  if (ctx.stage === "options" && service) {
    if (
      t.includes("estimate bana") || t.includes("estimate dekha") ||
      t === "estimate" || t.includes("price bata") || t.includes("total bata")
    ) {
      return timelinePrompt(service, ctx);
    }
    if (t.includes("basic")) {
      return timelinePrompt(service, { ...ctx, picked: [] });
    }
    // Client answered the timeline question early, or said "bas / nahi /
    // itna hi" — move forward instead of re-asking the options forever.
    if (t.includes("jaldi") || t.includes("fast") || t.includes("urgent")) {
      return finishEstimate(service, { ...ctx, timeline: "fast" });
    }
    if (
      t.includes("normal") || t === "nahi" || t === "bas" ||
      t.includes("itna hi") || t.includes("koi nahi") || t.includes("aur nahi") ||
      t === "done" || t === "ok" || t === "theek hai" || t === "theek ha"
    ) {
      return timelinePrompt(service, ctx);
    }
    // numbers like "1, 3" or "1 aur 3"
    const numbers = input.match(/\d+/g)?.map(Number) ?? [];
    const byNumber = numbers
      .filter((n) => n >= 1 && n <= service.options.length)
      .map((n) => service.options[n - 1].id);
    const byName = detectOptions(service, input);
    const chosen = [...new Set([...byNumber, ...byName])];
    if (chosen.length) {
      const picked = [...new Set([...ctx.picked, ...chosen])];
      const labels = service.options
        .filter((o) => picked.includes(o.id))
        .map((o) => o.label);
      return {
        text:
          `Note kar liya: ${labels.join(", ")}.\nYe add-ons estimate mein sirf ek dafa shamil honge.\n` +
          `${runningTotalText(service, picked)}\n` +
          `Aur koi add-on chahiye to select karein — total har selection par update ho jayega. Warna "Estimate bana dein" keh dein.`,
        suggestions: [
          ...service.options.filter((o) => !picked.includes(o.id)).map((o) => o.label),
          "Estimate bana dein",
        ],
        context: { ...ctx, picked },
      };
    }
    const intent = matchIntent(input);
    if (intent) {
      const again = optionsPrompt(service, ctx);
      return { ...again, text: `${intent.answer}\n\n${again.text}` };
    }
    return optionsPrompt(service, ctx);
  }

  if (ctx.stage === "timeline" && service) {
    const fast = t.includes("jaldi") || t.includes("fast") || t.includes("urgent");
    return finishEstimate(service, { ...ctx, timeline: fast ? "fast" : "normal" });
  }

  /* ----- idle: understand the message ----- */
  if (t.includes("project share")) {
    return {
      text: "Zaroor! Apna project apne alfaaz mein bata dein — masalan: \"Meri garments ki dukaan hai, online store chahiye jahan cash on delivery ho.\" Main usi se service samajh kar estimate bana dungi. Voice mein bhi bol sakte hain, mic wala button dabayein.",
      suggestions: ["Website banwani hai", "Online store / e-commerce chahiye", "Software ki price bata dein"],
      context: ctx,
    };
  }

  // Live-project questions first, so "ZubairFarm kya hai" explains the
  // project instead of jumping straight into a generic estimate flow.
  const projectIntent = PROJECT_INTENTS.find((i) =>
    i.patterns.some((p) => t.includes(normalize(p))),
  );
  if (projectIntent) {
    return {
      text: projectIntent.answer,
      suggestions: projectIntent.suggestions ?? GREETING_SUGGESTIONS,
      context: ctx,
    };
  }

  const detected = detectService(input);
  const wantsPrice = PRICE_WORDS.some((w) => t.includes(w));
  const sharesProject =
    input.length >= 35 || PROJECT_WORDS.some((w) => t.includes(w));

  if (detected && (wantsPrice || sharesProject)) {
    const picked = detectOptions(detected, input);
    const next: ChatContext = {
      stage: "options",
      serviceId: detected.id,
      picked,
      project: input.slice(0, 500),
    };
    const training = TRAINING[detected.id];
    const intro =
      `Samajh gayi — aap ko ${detected.title} chahiye. ${training?.detail ?? detected.desc}\n` +
      `Technology: ${training?.tech ?? "modern, secure aur fast system"}.\n` +
      `Time: ${training?.timeline ?? "scope ke mutabiq"}.\n`;
    const prompt = optionsPrompt(detected, next);
    return { ...prompt, text: intro + prompt.text };
  }

  if (detected) {
    const training = TRAINING[detected.id];
    return {
      text:
        `${detected.icon} ${detected.title} — ${training?.detail ?? detected.desc}\n` +
        `Price: ${basePriceText(detected)}.\nTechnology: ${training?.tech ?? ""}.\nTime: ${training?.timeline ?? ""}.\n` +
        `Chahen to main aap ke project ke mutabiq mukammal estimate bana dun?`,
      suggestions: [`${detected.title} ki estimate bana dein`, "Services bata dein", "Apna project share karna hai"],
      context: { ...ctx, serviceId: detected.id },
    };
  }

  if (t.includes("estimate bana") && service) {
    return optionsPrompt(service, { ...ctx, picked: detectOptions(service, input) });
  }

  const intent = matchIntent(input);
  if (intent) {
    // Contact intent starts lead capture directly.
    if (intent.answer.includes("Pehle apna naam bata dein")) {
      return {
        text: intent.answer,
        suggestions: ["Skip kar dein"],
        context: { ...ctx, stage: "leadName", project: ctx.project ?? "General enquiry via chatbot" },
      };
    }
    return {
      text: intent.answer,
      suggestions: intent.suggestions ?? GREETING_SUGGESTIONS,
      context: ctx,
    };
  }

  if (wantsPrice) {
    return {
      text: "Price service par depend karti hai. Kuch mashhoor rates ye hain:\n• Local Store Website — Rs 45,000 se\n• Business Website — Rs 60,000 se\n• E-commerce Store — Rs 150,000 se\n• Custom Software — Rs 200,000 se\n• Mobile App — Rs 250,000 se\n• Google Maps Listing — Rs 20,000\nApna project share karein, main exact estimate bana dungi.",
      suggestions: GREETING_SUGGESTIONS,
      context: ctx,
    };
  }

  // Honest fallback: never invent an answer, guide to what it knows.
  return {
    text:
      "Ye sawal meri training se bahar hai, lekin main aap ko sahi jagah pohancha sakti hoon. " +
      "Main in cheezon mein madad kar sakti hoon: services aur prices, technology, kaam ka process, payment, time, aur aap ke project ki estimate. " +
      "Apna project apne alfaaz mein share karein, ya neeche se koi topic select karein — aur chahen to naam/number de dein, team khud rabta kar ke jawab de degi.",
    suggestions: [...GREETING_SUGGESTIONS, "Rabta karna hai"],
    context: ctx,
  };
}
