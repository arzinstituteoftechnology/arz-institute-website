"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Opt = { id: string; label: string; desc: string; price: number; monthly?: boolean };
type Service = {
  id: string;
  icon: string;
  title: string;
  desc: string;
  base: number;
  monthly?: boolean;
  fromLabel?: string;
  options: Opt[];
};

const USD_RATE = 280; // approx PKR per USD, shown as estimate

const SERVICES: Service[] = [
  {
    id: "website", icon: "🌐", title: "Website", desc: "Business / company website", base: 60000,
    options: [
      { id: "pages", label: "Extra pages (10+)", desc: "More sections & pages", price: 20000 },
      { id: "admin", label: "Admin panel", desc: "Edit content yourself", price: 45000 },
      { id: "booking", label: "Online booking / forms", desc: "Appointments & enquiries", price: 35000 },
      { id: "seo", label: "Google SEO setup", desc: "Maps + search ranking base", price: 25000 },
      { id: "multi", label: "Urdu + English", desc: "Two languages", price: 30000 },
    ],
  },
  {
    id: "evbike", icon: "🏍️", title: "EV Bike Website", desc: "Electric bike showroom / dealer website", base: 90000,
    options: [
      { id: "models-ev", label: "Bike models & prices", desc: "Har model ki detail, range, battery", price: 25000 },
      { id: "booking-ev", label: "Online booking", desc: "Test ride / booking form", price: 30000 },
      { id: "emi-ev", label: "Installment calculator", desc: "Qistoon ka hisaab online", price: 25000 },
      { id: "service-ev", label: "Service & spare parts", desc: "Service booking, parts list", price: 35000 },
      { id: "dealer-ev", label: "Dealer / branch pages", desc: "Har branch ki alag page", price: 30000 },
    ],
  },
  {
    id: "googlemaps", icon: "📍", title: "Google Maps Listing", desc: "Dukaan/shop Google Maps par add karein", base: 20000,
    options: [
      { id: "photos-gm", label: "Photos & logo upload", desc: "Dukaan ki tasaveer aur logo", price: 5000 },
      { id: "services-gm", label: "Services & price list", desc: "Google par rates bhi nazar aayein", price: 5000 },
      { id: "reviews-gm", label: "Reviews setup", desc: "Customer reviews ka system", price: 8000 },
      { id: "posts-gm", label: "Monthly Google posts", desc: "Offers Google par post karein", price: 10000, monthly: true },
      { id: "multi-gm", label: "Har extra location", desc: "Doosri branch bhi add", price: 12000 },
    ],
  },
  {
    id: "localstore", icon: "🏪", title: "Local Store Website", desc: "Dukaan / local business website", base: 45000,
    options: [
      { id: "catalog-ls", label: "Products catalogue", desc: "Items photos aur rates ke saath", price: 20000 },
      { id: "wa-order-ls", label: "WhatsApp ordering", desc: "Order seedha WhatsApp par", price: 15000 },
      { id: "maps-ls", label: "Google Maps & profile", desc: "Maps par dukaan nazar aaye", price: 15000 },
      { id: "offers-ls", label: "Offers / sale page", desc: "Discounts aur deals", price: 12000 },
    ],
  },
  {
    id: "portfolio", icon: "👤", title: "Personal Portfolio Website", desc: "Apna kaam duniya ko dikhayein", base: 35000,
    options: [
      { id: "gallery-pf", label: "Work gallery", desc: "Projects photos/videos", price: 15000 },
      { id: "cv-pf", label: "CV / resume download", desc: "PDF resume button", price: 8000 },
      { id: "blog-pf", label: "Blog section", desc: "Articles likhne ki jagah", price: 18000 },
      { id: "booking-pf", label: "Hire me / booking form", desc: "Client seedha rabta kare", price: 12000 },
    ],
  },
  {
    id: "ecommerce", icon: "🛒", title: "E-commerce Store", desc: "Online shop with orders", base: 150000,
    options: [
      { id: "cod", label: "Cash on Delivery", desc: "COD checkout", price: 20000 },
      { id: "pay", label: "Online payments", desc: "Card / bank / wallet", price: 60000 },
      { id: "seller", label: "Multi-vendor sellers", desc: "Other sellers can sell", price: 250000 },
      { id: "products", label: "1000+ products upload", desc: "We add your catalogue", price: 50000 },
      { id: "app-link", label: "Seller dashboard", desc: "Orders, wallet, reports", price: 90000 },
    ],
  },
  {
    id: "software", icon: "💻", title: "Custom Software", desc: "POS / ERP / management system", base: 200000,
    options: [
      { id: "inventory", label: "Inventory / stock", desc: "Stock in-out & alerts", price: 70000 },
      { id: "accounts", label: "Accounts & reports", desc: "Profit, ledger, closing", price: 80000 },
      { id: "branches", label: "Multi-branch", desc: "Branches connected online", price: 120000 },
      { id: "backup", label: "Cloud backup", desc: "Auto daily backup", price: 40000 },
      { id: "roles", label: "Staff roles & permissions", desc: "Cashier / manager access", price: 45000 },
    ],
  },
  {
    id: "app", icon: "📱", title: "Mobile App", desc: "Android / iOS app", base: 250000,
    options: [
      { id: "ios", label: "iOS version too", desc: "iPhone app", price: 120000 },
      { id: "push", label: "Push notifications", desc: "Offers & updates", price: 35000 },
      { id: "pay-app", label: "In-app payments", desc: "Pay inside the app", price: 70000 },
      { id: "admin-app", label: "Admin panel", desc: "Control app content", price: 60000 },
    ],
  },
  {
    id: "poultry", icon: "🐔", title: "Poultry Farm Software", desc: "Farm / meat shop hisaab kitab", base: 120000,
    options: [
      { id: "offline-p", label: "Offline software", desc: "Bina internet, ek computer par", price: 0 },
      { id: "online-p", label: "Online (cloud) software", desc: "Mobile/computer kahin se bhi, auto backup", price: 60000 },
      { id: "closing-p", label: "Daily closing & profit", desc: "Roz ka hisaab, munafa report", price: 45000 },
      { id: "stock-p", label: "Stock & supply management", desc: "Purchase, supply, faraq, udhaar", price: 50000 },
      { id: "multi-p", label: "Multi-branch / multi-shop", desc: "Sab shops ek system mein", price: 80000 },
      { id: "email-p", label: "Email reports", desc: "Roz report email par", price: 30000 },
    ],
  },
  {
    id: "restaurant", icon: "🍽️", title: "Restaurant POS Software", desc: "Restaurant / cafe billing system", base: 100000,
    options: [
      { id: "offline-r", label: "Offline POS", desc: "Bina internet billing", price: 0 },
      { id: "online-r", label: "Online (cloud) POS", desc: "Live sales mobile par, backup", price: 55000 },
      { id: "tables-r", label: "Tables & KOT", desc: "Dine-in tables, kitchen tickets", price: 40000 },
      { id: "delivery-r", label: "Delivery & takeaway", desc: "Rider / order management", price: 35000 },
      { id: "inventory-r", label: "Inventory & recipes", desc: "Stock, wastage, cost reports", price: 50000 },
      { id: "branches-r", label: "Multi-branch", desc: "Sab branches ek panel se", price: 90000 },
    ],
  },
  {
    id: "installment", icon: "🧾", title: "Installment Management Software", desc: "Qistoon ka hisaab system", base: 90000,
    options: [
      { id: "offline-i", label: "Offline software", desc: "Bina internet, ek computer par", price: 0 },
      { id: "online-i", label: "Online (cloud) software", desc: "Mobile/computer kahin se bhi, auto backup", price: 50000 },
      { id: "reminder-i", label: "Email reminders", desc: "Qist due hone par auto email", price: 35000 },
      { id: "receipt-i", label: "Receipts & printing", desc: "Qist ki raseed print", price: 20000 },
      { id: "reports-i", label: "Reports & defaulter list", desc: "Baqaya aur late customers ki report", price: 30000 },
      { id: "branches-i", label: "Multi-branch", desc: "Sab branches ek system mein", price: 70000 },
    ],
  },
  {
    id: "game", icon: "🎮", title: "Game Development", desc: "Android / iOS game", base: 300000,
    options: [
      { id: "ios-g", label: "iOS version too", desc: "iPhone par bhi", price: 150000 },
      { id: "3d-g", label: "3D graphics", desc: "3D world & characters", price: 250000 },
      { id: "multi-g", label: "Online multiplayer", desc: "Doston ke saath online khelein", price: 300000 },
      { id: "ads-g", label: "Ads & in-app purchases", desc: "Game se kamai ka system", price: 80000 },
      { id: "levels-g", label: "50+ levels", desc: "Zyada levels & missions", price: 120000 },
      { id: "publish-g", label: "Play Store / App Store publish", desc: "Store par launch hum karein", price: 50000 },
    ],
  },
  {
    id: "trading", icon: "📈", title: "Trading Website", desc: "Trading platform with live charts", base: 250000,
    options: [
      { id: "charts-t", label: "Live charts & rates", desc: "Real-time graph aur prices", price: 80000 },
      { id: "wallet-t", label: "User wallet system", desc: "Deposit / withdraw hisaab", price: 90000 },
      { id: "admin-t", label: "Admin control panel", desc: "Users aur trades control", price: 70000 },
      { id: "kyc-t", label: "KYC verification", desc: "ID verify system", price: 50000 },
    ],
  },
  {
    id: "chatbot", icon: "🤖", title: "AI Chatbot", desc: "Website / WhatsApp AI jawab system", base: 80000,
    options: [
      { id: "wa-c", label: "WhatsApp chatbot", desc: "WhatsApp par auto jawab", price: 60000 },
      { id: "urdu-c", label: "Urdu + English", desc: "Dono zubaano mein jawab", price: 30000 },
      { id: "order-c", label: "Order / booking lena", desc: "Chat se order confirm", price: 45000 },
      { id: "train-c", label: "Monthly training & updates", desc: "Har month behtar jawab", price: 15000, monthly: true },
    ],
  },
  {
    id: "automation", icon: "⚙️", title: "AI Automation System", desc: "Business kaam auto karein", base: 120000,
    options: [
      { id: "reply-a", label: "Auto customer replies", desc: "Messages ka foran jawab", price: 50000 },
      { id: "reminder-a", label: "Auto reminders", desc: "Payment / appointment reminder", price: 40000 },
      { id: "report-a", label: "Auto reports", desc: "Roz ki report email par", price: 35000 },
      { id: "crm-a", label: "CRM connection", desc: "Customer record auto update", price: 60000 },
    ],
  },
  {
    id: "loan", icon: "🏦", title: "Loan Management System", desc: "Loan / qist hisaab system", base: 150000,
    options: [
      { id: "schedule-l", label: "Installment schedules", desc: "Qistoon ka calendar", price: 40000 },
      { id: "reminder-l", label: "Due reminders", desc: "Qist due par auto reminder", price: 35000 },
      { id: "defaulter-l", label: "Defaulter reports", desc: "Late customers ki list", price: 30000 },
      { id: "app-l", label: "Customer mobile app", desc: "Customer apna hisaab dekhe", price: 90000 },
    ],
  },
  {
    id: "qistshop", icon: "📺", title: "Qist / Installment Shop Software", desc: "Electronics qistoon wali shop", base: 100000,
    options: [
      { id: "stock-q", label: "Stock management", desc: "TV, fridge, mobile stock", price: 40000 },
      { id: "reminder-q", label: "Qist reminders", desc: "Due date par reminder", price: 30000 },
      { id: "receipt-q", label: "Receipts & printing", desc: "Qist ki raseed print", price: 20000 },
      { id: "online-q", label: "Online (cloud) version", desc: "Mobile se hisaab, auto backup", price: 50000 },
    ],
  },
  {
    id: "iosapp", icon: "🍎", title: "iOS App", desc: "iPhone app + App Store publish", base: 250000,
    options: [
      { id: "push-i", label: "Push notifications", desc: "Offers & updates", price: 35000 },
      { id: "pay-i", label: "In-app payments", desc: "App ke andar payment", price: 70000 },
      { id: "admin-i", label: "Admin panel", desc: "App content control", price: 60000 },
      { id: "android-i", label: "Android version too", desc: "Dono stores par app", price: 120000 },
    ],
  },
  {
    id: "ads", icon: "🎯", title: "Ads Making", desc: "Facebook / Instagram / Google ads", base: 0, fromLabel: "Rs 5,000 se shuru",
    options: [
      { id: "single-ad", label: "Single ad creative", desc: "Ek ad design + copy", price: 5000 },
      { id: "ad-package", label: "Ad package (10 ads)", desc: "10 ad creatives ka package", price: 40000 },
      { id: "monthly-ads", label: "Monthly ads management", desc: "Har month ads chalana aur report", price: 30000, monthly: true },
    ],
  },
  {
    id: "marketing", icon: "📣", title: "Social Media Marketing", desc: "Monthly page management", base: 30000, monthly: true,
    options: [
      { id: "posts", label: "20 posts / month", desc: "Designed posts", price: 15000, monthly: true },
      { id: "reels", label: "12 reels / month", desc: "Short videos", price: 25000, monthly: true },
      { id: "ads-mgmt", label: "Ads management", desc: "FB / Insta / Google ads", price: 20000, monthly: true },
      { id: "tiktok", label: "TikTok included", desc: "TikTok page too", price: 12000, monthly: true },
    ],
  },
  {
    id: "content", icon: "🎬", title: "Content Creation", desc: "Posts, reels, product media", base: 25000, monthly: true,
    options: [
      { id: "photo", label: "Product photography", desc: "Monthly shoot", price: 20000, monthly: true },
      { id: "video", label: "Promo videos", desc: "4 videos / month", price: 30000, monthly: true },
      { id: "logo", label: "Logo & branding", desc: "One-time brand kit", price: 35000 },
    ],
  },
];

const fmt = (n: number) => "Rs " + n.toLocaleString("en-PK");
const usd = (n: number) => "$" + Math.round(n / USD_RATE).toLocaleString("en-US");

export default function EstimateBuilder() {
  const [step, setStep] = useState(0);
  const [serviceId, setServiceId] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [timeline, setTimeline] = useState("normal");
  const boxRef = useRef<HTMLDivElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    const el = boxRef.current; if (!el) return;
    const top = el.getBoundingClientRect().top;
    if (top < 70 || top > window.innerHeight * 0.5) {
      window.scrollTo({ top: window.scrollY + top - 84, behavior: "smooth" });
    }
  }, [step]);

  const service = SERVICES.find((s) => s.id === serviceId) ?? null;

  const totals = useMemo(() => {
    if (!service) return { oneTime: 0, monthly: 0 };
    let oneTime = service.monthly ? 0 : service.base;
    let monthly = service.monthly ? service.base : 0;
    service.options.forEach((o) => {
      if (picked.has(o.id)) {
        if (o.monthly) monthly += o.price;
        else oneTime += o.price;
      }
    });
    if (timeline === "fast") {
      oneTime = Math.round(oneTime * 1.25);
      monthly = Math.round(monthly * 1.15);
    }
    return { oneTime, monthly };
  }, [service, picked, timeline]);

  const toggle = (id: string) =>
    setPicked((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const waText = service
    ? `Assalam-o-Alaikum! Maine website par estimate banaya hai:\nService: ${service.title}\nOptions: ${
        service.options.filter((o) => picked.has(o.id)).map((o) => o.label).join(", ") || "Basic"
      }\nEstimate: ${totals.oneTime ? fmt(totals.oneTime) + " (" + usd(totals.oneTime) + ")" : ""}${
        totals.monthly ? " + " + fmt(totals.monthly) + "/month (" + usd(totals.monthly) + "/month)" : ""
      }\nMujhe is par baat karni hai.`
    : "";
  const waLink = "https://wa.me/923085366339?text=" + encodeURIComponent(waText);

  return (
    <div className="estimate-box" ref={boxRef}>
      <div className="estimate-steps">
        {["Service select karein", "Options select karein", "Estimate"].map((label, i) => (
          <div key={label} className={"estimate-step" + (step === i ? " active" : step > i ? " done" : "")}>
            <span>{i + 1}</span> {label}
          </div>
        ))}
      </div>

      {step === 0 && (
        <div className="estimate-grid">
          {SERVICES.map((s) => (
            <button
              key={s.id}
              className={"estimate-card" + (serviceId === s.id ? " selected" : "")}
              onClick={() => {
                setServiceId(s.id);
                setPicked(new Set());
                setStep(1);
              }}
            >
              <span className="estimate-icon">{s.icon}</span>
              <strong>{s.title}</strong>
              <small>{s.desc}</small>
              <em>{s.fromLabel ?? `${fmt(s.base)}${s.monthly ? " / month" : ""} se shuru`}</em>
            </button>
          ))}
        </div>
      )}

      {step === 1 && service && (
        <>
          <p className="estimate-q">
            {service.icon} <strong>{service.title}</strong> — jo features chahiye, select karein:
          </p>
          <p className="estimate-base-note">
            {service.base > 0
              ? `Base price ${fmt(service.base)}${service.monthly ? " / month" : ""} shamil hai — neeche wale options us ke upar extra hain.`
              : "Har option ki price mukammal hai — koi hidden base charge nahi."}
          </p>
          <div className="estimate-grid">
            {service.options.map((o) => (
              <button
                key={o.id}
                className={"estimate-card" + (picked.has(o.id) ? " selected" : "")}
                onClick={() => toggle(o.id)}
              >
                <strong>{picked.has(o.id) ? "✓ " : ""}{o.label}</strong>
                <small>{o.desc}</small>
                <em>
                  {service.base > 0 ? "+ " : ""}{fmt(o.price)}
                  {o.monthly ? " / month" : ""}
                </em>
              </button>
            ))}
          </div>
          <p className="estimate-q">Kaam kitni jaldi chahiye?</p>
          <div className="estimate-row">
            <button className={"estimate-chip" + (timeline === "normal" ? " selected" : "")} onClick={() => setTimeline("normal")}>
              Normal time
            </button>
            <button className={"estimate-chip" + (timeline === "fast" ? " selected" : "")} onClick={() => setTimeline("fast")}>
              Jaldi chahiye (fast delivery)
            </button>
          </div>
          <div className="estimate-actions">
            <button className="btn btn-ghost" onClick={() => setStep(0)}>← Wapas</button>
            <button className="btn btn-primary" onClick={() => setStep(2)}>Estimate dekhein →</button>
          </div>
        </>
      )}

      {step === 2 && service && (
        <div className="estimate-result">
          <p className="estimate-q">
            {service.icon} <strong>{service.title}</strong>
            {picked.size > 0 &&
              " + " + service.options.filter((o) => picked.has(o.id)).map((o) => o.label).join(", ")}
          </p>
          <ul className="estimate-breakdown">
            {service.base > 0 && (
              <li><span>Base price</span><strong>{fmt(service.base)}{service.monthly ? " / month" : ""}</strong></li>
            )}
            {service.options.filter((o) => picked.has(o.id)).map((o) => (
              <li key={o.id}><span>{o.label}</span><strong>{fmt(o.price)}{o.monthly ? " / month" : ""}</strong></li>
            ))}
            {timeline === "fast" && <li><span>Fast delivery</span><strong>shamil</strong></li>}
          </ul>
          {totals.oneTime > 0 && (
            <div className="estimate-price">
              <span>Estimated price</span>
              <strong>{fmt(totals.oneTime)}</strong>
              <em>≈ {usd(totals.oneTime)} USD</em>
            </div>
          )}
          {totals.monthly > 0 && (
            <div className="estimate-price">
              <span>Monthly estimate</span>
              <strong>{fmt(totals.monthly)} / month</strong>
              <em>≈ {usd(totals.monthly)} USD / month</em>
            </div>
          )}
          <p className="estimate-note">
            Ye ek andaza (estimate) hai — final price aap ki exact requirements dekh kar confirm hogi.
            USD rate approx Rs {USD_RATE} rakha gaya hai.
          </p>
          <div className="estimate-actions">
            <button className="btn btn-ghost" onClick={() => setStep(1)}>← Options change karein</button>
            <a className="btn btn-primary" href={waLink} target="_blank" rel="noopener">
              Ye estimate WhatsApp par bhejein
            </a>
          </div>
          <button
            className="estimate-restart"
            onClick={() => {
              setStep(0);
              setServiceId(null);
              setPicked(new Set());
            }}
          >
            Dobara shuru karein
          </button>
        </div>
      )}
    </div>
  );
}
