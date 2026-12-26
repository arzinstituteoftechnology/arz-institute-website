"use client";

import { useEffect, useRef, useState } from "react";
import { FORM_AUDIO } from "@/lib/welcomeAudio";
import { playVoice } from "@/lib/voice";

const SERVICES = [
  "Website",
  "EV Bike Website",
  "Local Store Website",
  "Personal Portfolio Website",
  "E-commerce Store",
  "Custom Software",
  "Poultry Farm Software",
  "Restaurant POS Software",
  "Installment Management Software",
  "Mobile App",
  "Game Development (Android/iOS)",
  "Google Maps Listing",
  "Social Media Marketing",
  "Content Creation",
  "Trading Website",
  "AI Chatbot",
  "AI Automation System",
  "Loan Management System",
  "Qist / Installment Shop Software",
  "iOS App",
  "Ads Making",
  "Other / Not sure yet",
];

type Status = "idle" | "sending" | "saved" | "whatsapp" | "error";

/**
 * Quote request form. Saves the lead to MySQL via /api/leads.
 * If the database is not configured yet (or saving fails), it opens
 * WhatsApp with the details pre-filled so no lead is ever lost.
 */
export default function LeadForm() {
  const [status, setStatus] = useState<Status>("idle");
  const formRef = useRef<HTMLFormElement>(null);
  const spokenRef = useRef(false);

  // Female voice guidance when the client reaches this form
  useEffect(() => {
    const el = formRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !spokenRef.current) {
          spokenRef.current = true;
          if (localStorage.getItem("arz-sound") === "on") playVoice(FORM_AUDIO);
          io.disconnect();
        }
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || ""),
      phone: String(data.get("phone") || ""),
      service: String(data.get("service") || ""),
      message: String(data.get("message") || ""),
    };
    setStatus("sending");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        setStatus("saved");
        form.reset();
        return;
      }
      throw new Error("not saved");
    } catch {
      const text = encodeURIComponent(
        `Assalam-o-Alaikum! Mera naam ${payload.name} hai. ` +
          `Mujhe ${payload.service} chahiye. ` +
          (payload.message ? `Details: ${payload.message} ` : "") +
          `Mera number: ${payload.phone}`,
      );
      window.open(`https://wa.me/923085366339?text=${text}`, "_blank");
      setStatus("whatsapp");
    }
  }

  return (
    <form className="lead-form" onSubmit={onSubmit} ref={formRef}>
      <h3>Get a free quote</h3>
      <label>
        Your name
        <input name="name" required placeholder="e.g. Muhammad Ahmad" />
      </label>
      <label>
        Phone / WhatsApp
        <input name="phone" required inputMode="tel" placeholder="03xx xxxxxxx" />
      </label>
      <label>
        Service needed
        <select name="service" required defaultValue="">
          <option value="" disabled>
            Select a service
          </option>
          {SERVICES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </label>
      <label>
        Tell us about your project
        <textarea
          name="message"
          rows={3}
          placeholder="e.g. Meri garments shop hai, online store banana hai…"
        />
      </label>
      <p className="form-privacy">🔒 Your details stay private. We usually reply within a few hours.</p>
      <button className="btn btn-primary btn-lg" type="submit" disabled={status === "sending"}>
        {status === "sending" ? "Sending…" : "Send Message"}
      </button>
      {status === "saved" && (
        <p className="form-note ok">
          Shukriya! Aap ki request mil gayi hai — hum jald rabta karein ge.
        </p>
      )}
      {status === "whatsapp" && (
        <p className="form-note ok">
          WhatsApp khul gaya hai — wahan se message bhej dein, hum foran jawab dein ge.
        </p>
      )}
      {status === "error" && (
        <p className="form-note err">Kuch masla ho gaya — WhatsApp par message kar dein.</p>
      )}
    </form>
  );
}
