"use client";

import { useEffect, useState } from "react";
import { FOUNDER_DEFAULTS, type FounderSettings } from "@/lib/founder";

export default function FounderCard() {
  const [s, setS] = useState<FounderSettings>(FOUNDER_DEFAULTS);

  useEffect(() => {
    fetch("/api/site-settings")
      .then((r) => r.json())
      .then((d) => {
        if (d.ok && d.settings) setS({ ...FOUNDER_DEFAULTS, ...d.settings });
      })
      .catch(() => {});
  }, []);

  const initials = s.founder_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("") || "ZA";

  return (
    <div className="team-card">
      <div className="founder-photo-wrap">
        {s.founder_photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="founder-photo" src={s.founder_photo} alt={s.founder_name} />
        ) : (
          <div className="team-avatar founder-photo" aria-hidden="true">{initials}</div>
        )}
      </div>
      <h3>{s.founder_name}</h3>
      <p className="team-role">{s.founder_title}</p>
      <p>{s.founder_bio}</p>
    </div>
  );
}
