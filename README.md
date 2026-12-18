# ARZ Institute of Technology — Website

Official website of **ARZ Institute of Technology**, Zafarwal (District Narowal, Punjab).

Services: Full Stack Web Development, E-commerce Websites, Custom Software Development,
Mobile App Development, Social Media Marketing, Content Creation, Ads Making.

- Address: Purana Chawinda Road, near Eliya Gym, Zafarwal
- Phone / WhatsApp: 0308 5366339
- Email: arzinstituteoftechnology@gmail.com
- Open 24 hours

## Stack

- **Next.js 16 + React 19 + TypeScript**
- **Three.js** interactive 3D hero (rotating globe, orbit rings, mouse parallax)
- **MySQL** (mysql2) — quote-request leads saved via `POST /api/leads`
  into the `leads` table (auto-created). If DB env vars are not set,
  the form falls back to WhatsApp so no lead is lost.
- Deployed on **Vercel** from this GitHub repo; custom domain to be attached later.

## Database setup

1. Hostinger hPanel → Databases → MySQL Databases: create a database + user.
2. Allow remote MySQL access for the deployment (hPanel → Remote MySQL).
3. Set env vars (see `.env.example`): `MYSQL_HOST`, `MYSQL_PORT`,
   `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` — in Vercel Project
   Settings → Environment Variables, and `.env.local` for local dev.

## Run locally

```bash
npm install
npm run dev
```
