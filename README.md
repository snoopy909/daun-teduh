# ZARAWANA — Botanical Studio

*"Ruang hidup yang bernapas."*

Website e-commerce dan katalog tanaman hias full-stack modern dengan estetika **Botanical Modern**, **AI Chatbot Asisten Tanaman** berbasis Google Gemini (`gemini-2.5-flash`), checkout terintegrasi WhatsApp, serta **Dashboard Admin** terproteksi HTTP-only cookie.

## Tech Stack
- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & Animasi:** Tailwind CSS + Framer Motion + Lucide React
- **Tipografi:** `Playfair Display` & `Plus Jakarta Sans` (`next/font/local`)
- **Backend & Database:** Next.js API Routes + Google Cloud Firestore Enterprise (`daun-teduh-db`) / Prisma ORM PostgreSQL + Zod
- **AI Chatbot:** Google Gemini API (`gemini-2.5-flash`) + Smart Catalog Fallback

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env
npx prisma generate
npm run dev
```

Aplikasi tetap langsung berjalan menggunakan **mode fallback memori** jika database belum terhubung, dan chatbot menggunakan **mode smart fallback berbasis katalog** jika `GEMINI_API_KEY` belum diisi.

### Akses Admin Default
- URL: `/admin`
- Email: `admin@zarawana.id`
- Password: `admin123` (dapat diubah via `ADMIN_EMAIL` & `ADMIN_PASSWORD` di `.env`)
