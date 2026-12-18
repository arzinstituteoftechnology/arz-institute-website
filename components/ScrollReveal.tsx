"use client";

import { useEffect } from "react";

/** Adds reveal animations to cards/sections as they scroll into view. */
export default function ScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll(
      ".service-card, .work-card, .stat, .estimate-box, .contact-card, .lead-form, .section-title, .section-sub",
    );
    els.forEach((el, i) => {
      el.classList.add("reveal");
      (el as HTMLElement).style.transitionDelay = `${(i % 4) * 0.12}s`;
    });
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("revealed");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return null;
}
