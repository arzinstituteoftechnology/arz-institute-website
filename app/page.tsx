import ScrollJourney from "@/components/ScrollJourney";
import LeadForm from "@/components/LeadForm";
import EstimateBuilder from "@/components/EstimateBuilder";
import ScrollReveal from "@/components/ScrollReveal";
import Nav from "@/components/Nav";
import MapEmbed from "@/components/MapEmbed";
import FounderCard from "@/components/FounderCard";
import AiChatbot from "@/components/AiChatbot";

const WA =
  "https://wa.me/923085366339?text=" +
  encodeURIComponent("Assalam-o-Alaikum! Mujhe website/software banwana hai.");

const services = [
  {
    icon: "🌐",
    title: "Full Stack Web Development",
    text: "Fast, modern, mobile-friendly websites — from a simple business site to a complete web application with admin panel, database and user accounts.",
  },
  {
    icon: "🏍️",
    title: "EV Bike & Dealer Websites",
    text: "Electric bike showroom websites with models, prices, battery range, installment calculator, test-ride booking and service pages.",
  },
  {
    icon: "🏪",
    title: "Local Store Websites",
    text: "Websites for local shops and businesses — product catalogue, WhatsApp ordering, Google Maps presence and offers page.",
  },
  {
    icon: "👤",
    title: "Personal Portfolio Websites",
    text: "Portfolio websites for freelancers and professionals — work gallery, CV download, blog and hire-me booking form.",
  },
  {
    icon: "🛒",
    title: "E-commerce Website Development",
    text: "Online stores with product catalogues, cart, checkout, cash on delivery, online payments and seller dashboards.",
  },
  {
    icon: "💻",
    title: "Custom Software Development",
    text: "Software built around your exact business process — POS systems, poultry & meat ERP, inventory, accounts, reports and backups.",
  },
  {
    icon: "📱",
    title: "Mobile App Development",
    text: "Android and cross-platform mobile apps connected to your website or software, so your customers and staff can work from anywhere.",
  },
  {
    icon: "🎮",
    title: "Android & iOS Game Development",
    text: "2D and 3D mobile games for Android and iPhone — levels, multiplayer, ads and in-app purchases, published on Play Store and App Store.",
  },
  {
    icon: "📍",
    title: "Google Maps Listing — Rs 20,000",
    text: "We add your local store, shop or business location on Google Maps & Search — photos, timings, services and reviews setup, so nearby customers find you first.",
  },
  {
    icon: "🧾",
    title: "Installment Management Software",
    text: "Qistoon ka mukammal system — customers, monthly installments, due dates, reminders, receipts and complete hisaab reports for shops and dealers.",
  },
  {
    icon: "📣",
    title: "Social Media Marketing",
    text: "Facebook, Instagram and TikTok page management and growth campaigns that turn followers into real customers.",
  },
  {
    icon: "🎬",
    title: "Content Creation",
    text: "Posts, reels, product photos and promotional videos designed for your brand — ready to publish on every platform.",
  },
  {
    icon: "🎯",
    title: "Ads Making",
    text: "Facebook, Instagram and Google ad creatives and campaigns, targeted to Zafarwal, Narowal or anywhere your customers are.",
  },
  {
    icon: "📈",
    title: "Trading Website Development",
    text: "Trading platforms with live charts, user accounts, deposits, withdrawals, admin controls and secure wallet management.",
  },
  {
    icon: "🤖",
    title: "AI Chatbot",
    text: "AI chatbot for your website and WhatsApp — customers ko foran jawab, orders aur enquiries auto handle, 24 hours.",
  },
  {
    icon: "⚙️",
    title: "AI Automation System",
    text: "Business ke repeat kaam auto karein — customer replies, reminders, reports aur follow-ups baghair manual mehnat ke.",
  },
  {
    icon: "🏦",
    title: "Loan Management System",
    text: "Loan aur qistoon ka mukammal system — customer accounts, installment schedules, due reminders, receipts aur defaulter reports.",
  },
  {
    icon: "📺",
    title: "Qist / Installment Shop Software",
    text: "Qiston par electronics dene wali shops ke liye software — TV, fridge, mobile ki qistein, customer hisaab, stock aur payment reminders.",
  },
  {
    icon: "🍎",
    title: "iOS App Development",
    text: "iPhone apps designed, built and published on the App Store — connected to your website or software with secure login.",
  },
];

const work = [
  {
    icon: "🐔",
    grad: "linear-gradient(135deg,#16a34a,#84cc16)",
    tag: "Custom Software / ERP",
    title: "ZubairFarm — MeatFlow",
    text: "Poultry & meat business ERP: purchases, supplies, daily closing, stock, receivables, payables and profit reports — hisaab kitab, fully digital.",
    link: "https://zubairfarm.com",
    linkText: "zubairfarm.com →",
  },
  {
    icon: "🍽️",
    grad: "linear-gradient(135deg,#f59e0b,#ef4444)",
    tag: "POS Software",
    title: "Zam Zam POS",
    text: "Restaurant point-of-sale: dine-in, takeaway and delivery orders, live cart, discounts, tax, thermal receipts and kitchen tickets.",
    link: "",
    linkText: "Desktop + web versions",
  },
  {
    icon: "🌿",
    grad: "linear-gradient(135deg,#059669,#2dd4bf)",
    tag: "Clinic Website + Shop",
    title: "Raheela Homeopathic Clinic",
    text: "3D clinic website with doctor appointment booking, medicine shop with cart and cash on delivery, welcome voice and a full admin backend.",
    link: "https://raheela-clinic-website.vercel.app",
    linkText: "raheela-clinic-website.vercel.app →",
  },
];

const testimonials = [
  {
    name: "Local Shop Owner",
    place: "Zafarwal",
    stars: 5,
    text: "Meri shop ki website aur Google Maps listing banayi — ab customers Google se seedha call karte hain. Kaam waqt par aur saaf suthra mila.",
  },
  {
    name: "Poultry Business Owner",
    place: "Narowal",
    stars: 5,
    text: "Rozana ka hisaab kitab software mein aa gaya hai — purchase, supply, profit sab ek jagah. Pehle register par ghanton lagte thay.",
  },
  {
    name: "Restaurant Owner",
    place: "Shakargarh",
    stars: 5,
    text: "POS system se order aur bill bohat asaan ho gaya. Support bhi foran milti hai, raat ko bhi jawab aa jata hai.",
  },
];

const faqs = [
  { q: "Website banwane ki price kitni hai?", a: "Local store website Rs 45,000 se, business website Rs 60,000 se aur e-commerce store Rs 150,000 se shuru hoti hai. Upar price estimate builder se apni exact estimate khud bana sakte hain — final price requirements dekh kar confirm hoti hai." },
  { q: "Kaam mein kitna time lagta hai?", a: "Simple website aam tor par 1–2 haftay, e-commerce ya custom software 3–6 haftay lag sakta hai. Jaldi chahiye ho to fast delivery option bhi hai — time pehle din hi likh kar confirm karte hain." },
  { q: "Payment kaise hoti hai? Advance kitna hai?", a: "Kaam advance payment se shuru hota hai aur baqi payment delivery par hoti hai. Har payment ki receipt milti hai, aur price pehle se likhi hui confirm hoti hai — beech mein koi hidden charge nahi." },
  { q: "Domain aur hosting bhi aap dein ge?", a: "Ji, domain aur hosting hum setup kar dein ge aur website live kar ke dein ge. Domain aap ke naam par register hota hai taake ownership aap ke paas rahe." },
  { q: "Delivery ke baad revisions aur support milegi?", a: "Agreed scope ke andar reasonable revisions included hain. Delivery ke baad bhi hum 24 hours available hain — koi masla ho to WhatsApp par message karein, jawab mil jayega." },
  { q: "Kya aap Zafarwal/Narowal se bahar bhi kaam karte hain?", a: "Ji bilkul — hum online poore Pakistan aur bahar ke clients ke saath bhi kaam karte hain. Zafarwal aur Narowal ke clients hum se mil kar bhi baat kar sakte hain, baqi sab WhatsApp aur online meetings se ho jata hai." },
];

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export default function Home() {
  return (
    <>
      <Nav />
      <ScrollReveal />

      <ScrollJourney />

      <section className="section" id="services">
        <div className="container">
          <p className="eyebrow center">Our Services</p>
          <h2 className="section-title">Everything your business needs online</h2>
          <p className="section-sub">
            One team for your website, software, app and marketing — based in
            Zafarwal, working across Narowal and all of Pakistan.
          </p>
          <div className="services-grid">
            {services.map((s) => (
              <article className="service-card" key={s.title}>
                <div className="service-icon">{s.icon}</div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
                <a
                  className="service-wa"
                  href={"https://wa.me/923085366339?text=" + encodeURIComponent("Assalam-o-Alaikum! Mujhe " + s.title + " ki price chahiye.")}
                  target="_blank"
                  rel="noopener"
                >
                  WhatsApp par price lein →
                </a>
              </article>
            ))}
            <article className="service-card service-cta">
              <h3>Not sure what you need?</h3>
              <p>
                Tell us about your business on WhatsApp — we will suggest the
                right solution and a clear price, free.
              </p>
              <a className="btn btn-white" href={WA} target="_blank" rel="noopener">
                Ask on WhatsApp
              </a>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="estimate">
        <div className="container">
          <p className="eyebrow center">Price Estimate</p>
          <h2 className="section-title">Apni price khud banayein</h2>
          <p className="section-sub">
            Service select karein, options choose karein — estimate foran samne,
            PKR aur USD dono mein.
          </p>
          <EstimateBuilder />
        </div>
      </section>

      <section className="section section-dark" id="work">
        <div className="container">
          <p className="eyebrow center light">Our Work</p>
          <h2 className="section-title light">Real projects, running live</h2>
          <p className="section-sub light">
            We don&apos;t just promise — these systems are built by us and used
            by real businesses every day.
          </p>
          <div className="work-grid">
            {work.map((w) => (
              <article className="work-card" key={w.title}>
                <div className="work-visual" style={{ background: w.grad }} aria-hidden="true">
                  <span>{w.icon}</span>
                </div>
                <p className="work-tag">{w.tag}</p>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                {w.link ? (
                  <a href={w.link} target="_blank" rel="noopener">
                    {w.linkText}
                  </a>
                ) : (
                  <span className="work-note">{w.linkText}</span>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="about">
        <div className="container about-grid">
          <div>
            <p className="eyebrow">About Us</p>
            <h2 className="section-title left">
              A local technology team you can actually visit
            </h2>
            <p>
              ARZ Institute of Technology is based on Purana Chawinda Road,
              Zafarwal. We build websites, custom software and mobile apps for
              businesses in Zafarwal, Narowal, Shakargarh and across Pakistan —
              and we stay available after delivery, 24 hours.
            </p>
            <p>
              From a single shop website to a complete trading platform or ERP
              system, you deal directly with the people who build your product.
              No middlemen, no disappearing after payment.
            </p>
          </div>
          <div className="about-stats">
            <div className="stat">
              <strong>24h</strong>
              <span>Open, every day</span>
            </div>
            <div className="stat">
              <strong>19</strong>
              <span>Core services</span>
            </div>
            <div className="stat">
              <strong>100%</strong>
              <span>Custom-built — no ready-made templates</span>
            </div>
            <div className="stat">
              <strong>2</strong>
              <span>Cities served locally — Zafarwal &amp; Narowal</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-soft" id="reviews">
        <div className="container">
          <p className="eyebrow center">Client Reviews</p>
          <h2 className="section-title">What local businesses say</h2>
          <p className="section-sub">
            Real work for real businesses in Zafarwal, Narowal and nearby areas.
          </p>
          <div className="reviews-grid">
            {testimonials.map((t) => (
              <article className="review-card" key={t.name}>
                <p className="review-stars" aria-label={t.stars + " star rating"}>
                  {"★".repeat(t.stars)}
                </p>
                <p className="review-text">“{t.text}”</p>
                <p className="review-name">{t.name}</p>
                <p className="review-place">{t.place}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="team">
        <div className="container">
          <p className="eyebrow center">Our Team</p>
          <h2 className="section-title">Meet the founder</h2>
          <FounderCard />
        </div>
      </section>

      <section className="section" id="faq">
        <div className="container">
          <p className="eyebrow center">FAQ</p>
          <h2 className="section-title">Aksar poochay janay walay sawal</h2>
          <div className="faq-list">
            {faqs.map((f) => (
              <details className="faq-item" key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
          />
        </div>
      </section>

      <section className="section section-soft" id="contact">
        <div className="container">
          <p className="eyebrow center">Contact</p>
          <h2 className="section-title">Start your project today</h2>
          <p className="section-sub">
            Call or WhatsApp any time — we are open 24 hours. Or fill the form
            and we will call you back.
          </p>
          <div className="contact-grid">
            <div className="contact-card">
              <h3>📍 Visit Us</h3>
              <p>
                ARZ Institute of Technology
                <br />
                Purana Chawinda Road, near Eliya Gym
                <br />
                Zafarwal, District Narowal, Punjab
              </p>
              <h3>📞 Call / WhatsApp</h3>
              <p>
                <a href="tel:+923085366339">Contact us for your solution</a>
              </p>
              <h3>✉️ Email</h3>
              <p>
                <a href="mailto:arzinstituteoftechnology@gmail.com">
                  arzinstituteoftechnology@gmail.com
                </a>
              </p>
              <h3>🕐 Timings</h3>
              <p>Open 24 hours, 7 days a week</p>
              <MapEmbed />
            </div>
            <LeadForm />
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="container footer-grid">
          <div>
            <p className="footer-brand">ARZ Institute of Technology</p>
            <p>
              Web development, custom software, mobile apps, social media
              marketing, content creation &amp; ads — Zafarwal &amp; Narowal.
            </p>
          </div>
          <div>
            <p className="footer-head">Services</p>
            <ul>
              <li><a href="#services">Full Stack Web Development</a></li>
              <li><a href="#services">E-commerce Websites</a></li>
              <li><a href="#services">Custom Software</a></li>
              <li><a href="#services">Mobile Apps</a></li>
              <li><a href="#services">Trading Websites</a></li>
              <li><a href="#services">AI Chatbot &amp; Automation</a></li>
              <li><a href="#services">Loan &amp; Qist Software</a></li>
              <li><a href="#services">Social Media &amp; Ads</a></li>
            </ul>
          </div>
          <div>
            <p className="footer-head">Contact</p>
            <ul>
              <li>Purana Chawinda Road, near Eliya Gym, Zafarwal</li>
              <li><a href="tel:+923085366339">Contact us for your solution</a></li>
              <li>
                <a href="mailto:arzinstituteoftechnology@gmail.com">
                  arzinstituteoftechnology@gmail.com
                </a>
              </li>
              <li>Open 24 hours</li>
            </ul>
            <p className="footer-head" style={{ marginTop: 18 }}>Follow Us</p>
            <ul className="social-links">
              <li><a href="#" aria-label="ARZ Institute on Facebook">Facebook</a></li>
              <li><a href="#" aria-label="ARZ Institute on Instagram">Instagram</a></li>
              <li><a href="#" aria-label="ARZ Institute on LinkedIn">LinkedIn</a></li>
            </ul>
          </div>
        </div>
        <div className="container footer-bottom">
          <p>{`© ${new Date().getFullYear()} ARZ Institute of Technology, Zafarwal. All rights reserved.`}</p>
          <p className="footer-legal">
            <a href="/privacy">Privacy Policy</a> · <a href="/terms">Terms of Service</a>
          </p>
        </div>
      </footer>

      <a className="wa-float" href={WA} target="_blank" rel="noopener" aria-label="Chat on WhatsApp">
        <svg viewBox="0 0 32 32" width="30" height="30" fill="#fff" aria-hidden="true">
          <path d="M16 3C9.4 3 4 8.3 4 14.9c0 2.6.8 5 2.4 7.1L4.6 29l7.2-1.9c1.3.7 2.7 1 4.2 1 6.6 0 12-5.3 12-11.9S22.6 3 16 3zm5.9 16.9c-.2.6-1.2 1.2-1.7 1.2-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.5-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1.1-1.4-1.1-2.7s.7-1.9.9-2.2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.1.3.7 1.2 1.6 1.9 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.3z" />
        </svg>
      </a>
      <AiChatbot />
    </>
  );
}
