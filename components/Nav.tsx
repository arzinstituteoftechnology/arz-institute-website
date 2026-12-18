"use client";

import { useState } from "react";

export default function Nav() {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <div className="container nav-wrap">
        <a className="brand" href="#home">
          <span className="brand-mark">A</span>
          <span className="brand-text">
            ARZ Institute<small>of Technology</small>
          </span>
        </a>
        <nav className={open ? "main-nav open" : "main-nav"}>
          <a href="#services" onClick={() => setOpen(false)}>Services</a>
          <a href="#work" onClick={() => setOpen(false)}>Our Work</a>
          <a href="#about" onClick={() => setOpen(false)}>About</a>
          <a href="#contact" onClick={() => setOpen(false)}>Contact</a>
        </nav>
        <div className="nav-actions">
          <a className="btn btn-ghost" href="tel:+923085366339">
            0308 5366339
          </a>
          <a
            className="btn btn-primary"
            href="https://wa.me/923085366339?text=Assalam-o-Alaikum!%20Mujhe%20website%2Fsoftware%20banwana%20hai."
            target="_blank"
            rel="noopener"
          >
            Get a Quote
          </a>
          <button
            className="menu-btn"
            aria-label="Open menu"
            onClick={() => setOpen(!open)}
          >
            ☰
          </button>
        </div>
      </div>
    </header>
  );
}
