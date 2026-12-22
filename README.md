# Daun Teduh — Botanical Studio

*"Ruang hidup yang bernapas."*

Website e-commerce dan katalog tanaman hias full-stack modern dengan estetika **Botanical Modern**, **AI Chatbot Asisten Tanaman** berbasis Google Gemini (`gemini-2.5-flash`), checkout terintegrasi WhatsApp, serta **Dashboard Admin** terproteksi HTTP-only cookie.

## Tech Stack
- **Framework:** Next.js 15 (App Router) + TypeScript
- **Styling & Animasi:** Tailwind CSS + Framer Motion + Lucide React
- **Tipografi:** `Playfair Display` & `Plus Jakarta Sans` (`next/font/google`)
- **Backend & Database:** Next.js API Routes + Prisma ORM + PostgreSQL (Neon / Supabase Free Tier) + Zod
- **AI Chatbot:** Google Gemini API (`gemini-2.5-flash`) + Smart Catalog Fallback

## Menjalankan Secara Lokal

```bash
npm install
cp .env.example .env
npx prisma generate
npm run dev
```

Aplikasi tetap langsung berjalan menggunakan **mode fallback memori** jika `DATABASE_URL` belum diisi, dan chatbot menggunakan **mode smart fallback berbasis katalog** jika `GEMINI_API_KEY` belum diisi.

### Menghubungkan Database PostgreSQL (Neon Free Tier)
Setelah mengisi `DATABASE_URL` di `.env`:

```bash
npm run db:push
npm run db:seed
```

### Akses Admin Default
- URL: `/admin`
- Email: `admin@daunteduh.id`
- Password: `admin123` (dapat diubah via `ADMIN_EMAIL` & `ADMIN_PASSWORD` di `.env`)
