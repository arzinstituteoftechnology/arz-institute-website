"use client";

import { useState } from "react";

export default function MapEmbed() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="map-wrap">
      {loaded ? (
        <iframe
          title="ARZ Institute of Technology location — Zafarwal"
          src="https://www.google.com/maps?q=32.343086,74.894666&z=16&output=embed"
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
      ) : (
        <button type="button" className="map-facade" onClick={() => setLoaded(true)}>
          <span className="map-pin" aria-hidden="true">📍</span>
          <span className="map-coords">32.343086, 74.894666 · Zafarwal, District Narowal</span>
          <strong>ARZ Institute of Technology</strong>
          <span>Purana Chawinda Road, near Eliya Gym, Zafarwal</span>
          <span className="map-load">Map dekhein →</span>
        </button>
      )}
    </div>
  );
}
