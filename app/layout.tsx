import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Web Developer in Zafarwal & Narowal | ARZ Institute of Technology",
  description:
    "ARZ Institute of Technology — full stack web development, e-commerce websites, custom software, mobile app development, social media marketing, content creation and ads making in Zafarwal & Narowal, Punjab. Open 24 hours. Contact us for your solution.",
  keywords: [
    "web developer Zafarwal",
    "web developer Narowal",
    "website designer Zafarwal",
    "software house Narowal",
    "app developer Punjab",
    "social media marketing Zafarwal",
    "e-commerce website Pakistan",
    "custom software development",
  ],
  robots: { index: true, follow: true },
  openGraph: {
    type: "website",
    title: "ARZ Institute of Technology — Web, Software & App Development in Zafarwal",
    description:
      "Full stack web development, custom software, mobile apps, social media marketing, content creation & ads. Serving Zafarwal and Narowal. Open 24 hours.",
    locale: "en_PK",
  },
  other: {
    "geo.region": "PK-PB",
    "geo.placename": "Zafarwal",
    "geo.position": "32.343086;74.894666",
    ICBM: "32.343086, 74.894666",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "ARZ Institute of Technology",
  description:
    "Full stack web development, e-commerce websites, custom software development, mobile app development, social media marketing, content creation and ads making in Zafarwal and Narowal.",
  telephone: "+92-308-5366339",
  email: "arzinstituteoftechnology@gmail.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "Purana Chawinda Road, near Eliya Gym",
    addressLocality: "Zafarwal",
    addressRegion: "Punjab",
    addressCountry: "PK",
  },
  geo: { "@type": "GeoCoordinates", latitude: 32.343086, longitude: 74.894666 },
  openingHours: "Mo-Su 00:00-24:00",
  areaServed: ["Zafarwal", "Narowal", "Shakargarh", "Punjab"],
  makesOffer: [
    "Full Stack Web Development",
    "E-commerce Website Development",
    "Custom Software Development",
    "Mobile App Development",
    "Social Media Marketing",
    "Content Creation",
    "Ads Making (Facebook, Instagram & Google Ads)",
  ].map((name) => ({
    "@type": "Offer",
    itemOffered: { "@type": "Service", name },
  })),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
