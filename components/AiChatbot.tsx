"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  GREETING,
  GREETING_SUGGESTIONS,
  initialContext,
  processChat,
  type ChatContext,
} from "@/lib/chatbotKnowledge";

interface Message {
  from: "bot" | "user";
  text: string;
  /** Optional WhatsApp fallback link (label only — number never displayed). */
  waHref?: string;
}

/* Minimal Web Speech API typings (not in TS DOM lib everywhere). */
interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: ArrayLike<{ isFinal: boolean; 0: { transcript: string } }>;
}

const FEMALE_HINTS = [
  "zira", "aria", "jenny", "neera", "heera", "kalpana", "veena", "lekha",
  "female", "woman", "samantha", "karen", "moira", "fiona", "serena",
  "google हिन्दी", "google urdu", "microsoft uzma", "uzma", "asifa",
];
const MALE_HINTS = ["david", "daniel", "alex", "fred", "male", "ravi", "hemant", "asif"];

/** Pick the most natural-sounding female voice the device offers. */
function pickVoice(langPref: "ur" | "en"): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  const score = (v: SpeechSynthesisVoice) => {
    const name = v.name.toLowerCase();
    const lang = v.lang.toLowerCase();
    let s = 0;
    if (langPref === "ur") {
      if (lang.startsWith("ur")) s += 60;
      else if (lang.startsWith("hi")) s += 50;
      else if (lang === "en-in") s += 35;
      else if (lang.startsWith("en")) s += 15;
    } else {
      if (lang === "en-in") s += 45;
      else if (lang.startsWith("en")) s += 40;
      else if (lang.startsWith("ur") || lang.startsWith("hi")) s += 20;
    }
    if (FEMALE_HINTS.some((h) => name.includes(h))) s += 40;
    if (MALE_HINTS.some((h) => name.includes(h))) s -= 50;
    if (name.includes("natural") || name.includes("neural")) s += 25;
    if (name.includes("google")) s += 12;
    if (name.includes("microsoft")) s += 8;
    if (v.localService) s += 2;
    return s;
  };
  return [...voices].sort((a, b) => score(b) - score(a))[0] ?? null;
}

/** Make bot text sound natural when spoken (no emoji/bullets/Rs reading). */
function speakable(text: string): string {
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/•/g, ". ")
    .replace(/\bRs\s?/g, "rupees ")
    .replace(/≈/g, "takreeban ")
    .replace(/\n+/g, ". ")
    .replace(/\s+/g, " ")
    .trim();
}

export default function AiChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { from: "bot", text: GREETING },
  ]);
  const [suggestions, setSuggestions] = useState<string[]>(GREETING_SUGGESTIONS);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [lang, setLang] = useState<"ur-PK" | "en-US">("ur-PK");

  const ctxRef = useRef<ChatContext>(initialContext());
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const greetedRef = useRef(false);

  /* Warm up the voice list (browsers load it asynchronously). */
  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.getVoices();
    const onVoices = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener("voiceschanged", onVoices);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", onVoices);
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  const speak = useCallback(
    (text: string) => {
      if (!voiceOn || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const clean = speakable(text);
        if (!clean) return;
        // Speak sentence by sentence — sounds far less robotic than one block.
        const sentences = clean.match(/[^.!?]+[.!?]+/g) ?? [clean];
        const voice = pickVoice(lang === "ur-PK" ? "ur" : "en");
        for (const sentence of sentences.slice(0, 12)) {
          const u = new SpeechSynthesisUtterance(sentence.trim());
          if (voice) {
            u.voice = voice;
            u.lang = voice.lang;
          } else {
            u.lang = lang === "ur-PK" ? "ur-PK" : "en-US";
          }
          u.rate = 0.96;
          u.pitch = 1.05;
          window.speechSynthesis.speak(u);
        }
      } catch {
        /* voice is best-effort; text reply always shows */
      }
    },
    [voiceOn, lang],
  );

  const botSay = useCallback(
    (text: string, waHref?: string) => {
      setMessages((m) => [...m, { from: "bot", text, waHref }]);
      speak(text);
    },
    [speak],
  );

  const send = useCallback(
    (raw: string) => {
      const text = raw.trim();
      if (!text || typing) return;
      setMessages((m) => [...m, { from: "user", text }]);
      setInput("");
      setSuggestions([]);
      setTyping(true);
      window.setTimeout(() => {
        const reply = processChat(text, ctxRef.current);
        ctxRef.current = reply.context;
        setTyping(false);
        setSuggestions(reply.suggestions);
        botSay(reply.text);

        if (reply.saveLead) {
          const lead = reply.saveLead;
          fetch("/api/leads", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(lead),
          })
            .then(async (res) => {
              if (res.ok) {
                botSay(
                  `Shukriya ${lead.name}! Aap ki request save ho gayi hai — ARZ team jald aap ke WhatsApp number par rabta karegi. Kuch aur poochna hai to main hazir hoon.`,
                );
                setSuggestions(GREETING_SUGGESTIONS);
              } else {
                throw new Error("save failed");
              }
            })
            .catch(() => {
              const waText = encodeURIComponent(
                `Assalam-o-Alaikum! Mera naam ${lead.name} hai. Mujhe ${lead.service} chahiye. ${lead.message}`,
              );
              botSay(
                "Request abhi save nahi ho saki — neeche wale button se yehi details WhatsApp par bhej dein, team foran jawab degi.",
                `https://wa.me/923085366339?text=${waText}`,
              );
              setSuggestions(GREETING_SUGGESTIONS);
            });
        }
      }, 500);
    },
    [typing, botSay],
  );

  const toggleMic = useCallback(() => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionLike;
      webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    };
    const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
    if (!Ctor) {
      botSay(
        "Is browser mein voice input available nahi hai — Chrome browser mein mic chalega. Tab tak aap likh kar baat kar sakte hain, main jawab dungi.",
      );
      return;
    }
    try {
      window.speechSynthesis?.cancel();
      const rec = new Ctor();
      rec.lang = lang;
      rec.interimResults = true;
      rec.continuous = false;
      rec.onresult = (e) => {
        let interim = "";
        let final = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) final += r[0].transcript;
          else interim += r[0].transcript;
        }
        setInput(final || interim);
        if (final.trim()) {
          setListening(false);
          send(final);
        }
      };
      rec.onerror = (e) => {
        setListening(false);
        if (e.error === "not-allowed" || e.error === "service-not-allowed") {
          botSay("Mic ki permission nahi mili — browser mein mic allow kar dein, phir voice mein baat ho sakegi. Likh kar bhi baat kar sakte hain.");
        }
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [listening, lang, send, botSay]);

  const openChat = () => {
    setOpen(true);
    if (!greetedRef.current) {
      greetedRef.current = true;
      // Greeting voice only after the user's own click (browser policy).
      window.setTimeout(() => speak(GREETING), 250);
    }
    window.setTimeout(() => inputRef.current?.focus(), 300);
  };

  const closeChat = () => {
    setOpen(false);
    window.speechSynthesis?.cancel();
    recognitionRef.current?.stop();
    setListening(false);
  };

  if (!open) {
    return (
      <button className="chat-launcher" onClick={openChat} aria-label="ARZ AI Assistant se baat karein">
        <span className="chat-launcher-avatar" aria-hidden="true">🤖</span>
        <span className="chat-launcher-text">
          AI Assistant
          <small>Voice mein baat karein</small>
        </span>
        <span className="chat-online-dot" aria-hidden="true" />
      </button>
    );
  }

  return (
    <section className="chat-panel" role="dialog" aria-label="ARZ AI Assistant chat">
      <header className="chat-header">
        <span className="chat-header-avatar" aria-hidden="true">🤖</span>
        <div className="chat-header-text">
          <strong>ARZ AI Assistant</strong>
          <small>Online — voice + chat, 24 ghantay</small>
        </div>
        <button
          className="chat-icon-btn"
          onClick={() => setLang(lang === "ur-PK" ? "en-US" : "ur-PK")}
          aria-label="Voice language change karein"
          title={lang === "ur-PK" ? "Voice: Urdu (English ke liye dabayein)" : "Voice: English (Urdu ke liye dabayein)"}
        >
          {lang === "ur-PK" ? "اردو" : "EN"}
        </button>
        <button
          className="chat-icon-btn"
          onClick={() => {
            if (voiceOn) window.speechSynthesis?.cancel();
            setVoiceOn(!voiceOn);
          }}
          aria-label={voiceOn ? "Voice jawab band karein" : "Voice jawab on karein"}
          title={voiceOn ? "Voice jawab ON" : "Voice jawab OFF"}
        >
          {voiceOn ? "🔊" : "🔇"}
        </button>
        <button className="chat-icon-btn" onClick={closeChat} aria-label="Chat band karein">
          ✕
        </button>
      </header>

      <div className="chat-messages" ref={scrollRef} role="log" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.from}`}>
            {m.text.split("\n").map((line, j) => (
              <span key={j}>
                {line}
                {j < m.text.split("\n").length - 1 && <br />}
              </span>
            ))}
            {m.waHref && (
              <a className="chat-wa-btn" href={m.waHref} target="_blank" rel="noopener">
                WhatsApp par bhejein →
              </a>
            )}
          </div>
        ))}
        {typing && (
          <div className="chat-msg bot chat-typing" aria-label="Assistant likh rahi hai">
            <span /><span /><span />
          </div>
        )}
      </div>

      {suggestions.length > 0 && (
        <div className="chat-suggestions">
          {suggestions.map((s) => (
            <button key={s} className="chat-chip" onClick={() => send(s)}>
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        className="chat-input-row"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
      >
        <button
          type="button"
          className={`chat-mic${listening ? " listening" : ""}`}
          onClick={toggleMic}
          aria-label={listening ? "Voice band karein" : "Voice mein baat karein"}
          title="Voice mein baat karein"
        >
          🎤
        </button>
        <input
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={listening ? "Sun rahi hoon… boliye" : "Apna project ya sawal likhein…"}
          aria-label="Message likhein"
        />
        <button type="submit" className="chat-send" aria-label="Message bhejein">
          ➤
        </button>
      </form>
      <p className="chat-foot">Estimate andaza hai — final price requirements dekh kar confirm hogi.</p>
    </section>
  );
}
