"use client";

import { useState } from "react";

const LAT = 32.343086;
const LNG = 74.894666;

export default function MapEmbed() {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="map-block">
      <div className="map-wrap">
        {loaded ? (
          <iframe
            title="ARZ Institute of Technology location — Zafarwal"
            src={`https://www.google.com/maps?q=${LAT},${LNG}&z=16&output=embed`}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        ) : (
          <button type="button" className="map-facade" onClick={() => setLoaded(true)}>
            <span className="map-pin" aria-hidden="true">📍</span>
            <strong>ARZ Institute of Technology</strong>
            <span>Purana Chawinda Road, near Eliya Gym, Zafarwal</span>
            <span className="map-load">Asal Google Map dekhein →</span>
          </button>
        )}
      </div>
      <a
        className="map-directions"
        href={`https://www.google.com/maps/dir/?api=1&destination=${LAT},${LNG}`}
        target="_blank"
        rel="noopener"
      >
        🧭 Get Directions
      </a>
    </div>
  );
}
