"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { ESTIMATE_SERVICES as SERVICES, USD_RATE } from "@/lib/estimateServices";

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
