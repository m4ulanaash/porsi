# PORSI — Aplikasi Keuangan Pribadi & AI Monthly Advisor

Implementasi MVP lengkap berdasarkan spesifikasi [PRD.md](./PRD.md) (v1.5):
- **Catat Cepat (< 10 Detik):** Modal 1-klik dari *Sidebar* maupun *Bottom Navigation* mobile.
- **Akuntansi 4 Pos Bulanan:** Pemisahan tegas antara pengeluaran konsumtif (`Kebutuhan`, `Keinginan`) dan mutasi pos akumulasi (`Tabungan`, `Dana Darurat`).
- **Engine *Investment Readiness* Deterministik:** Penilaian 3 level kesiapan investasi uang dingin beserta panduan kategori aset sesuai profil risiko.
- **Gemini AI Monthly Advisor (`@google/genai`):** Agregasi angka di server (bebas PII), structured output + validasi Zod, deteksi perubahan data via SHA-256 `snapshot_hash`, dan kuota atomik maks 3x/periode/user.
- **Keamanan Multi-User:** PostgreSQL Row Level Security (RLS) di seluruh tabel, *composite foreign key* anti-IDOR, *Export CSV* ber-BOM UTF-8, dan fitur **Hapus Akun Permanen**.

---

## 1. Persiapan Database Supabase

1. Buka **SQL Editor** pada dashboard proyek Supabase Anda (atau jalankan lewat Supabase CLI `supabase db push`).
2. Jalankan seluruh isi file migrasi:
   - [`supabase/migrations/20261208000001_init_porsi.sql`](./supabase/migrations/20261208000001_init_porsi.sql)
3. Pada menu **Authentication → URL Configuration** di Supabase:
   - Set **Site URL**: `http://localhost:3000` (atau domain Vercel Anda saat produksi).
   - Tambahkan **Redirect URLs**:
     - `http://localhost:3000/auth/callback`
     - `https://domain-anda.vercel.app/auth/callback`

---

## 2. Konfigurasi Environment Variables

Salin `.env.example` menjadi `.env.local` lalu isi nilainya:

```bash
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon-or-publishable-key>
SUPABASE_SERVICE_ROLE_KEY=<service-role-key-server-only>
GEMINI_API_KEY=<gemini-api-key>
GEMINI_MODEL=gemini-2.5-flash
```

---

## 3. Menjalankan & Menguji secara Lokal

```bash
# Jalankan unit tests domain finansial & skema AI (Vitest)
npm test

# Typecheck & Lint
npm run typecheck
npm run lint

# Jalankan development server
npm run dev
```

---

## 4. Deploy ke Vercel

1. Hubungkan repository ke **Vercel**.
2. Masukkan seluruh variabel dari `.env.local` pada **Project Settings → Environment Variables** di Vercel (pastikan `NEXT_PUBLIC_APP_URL` diisi URL domain Vercel produksi Anda).
3. Klik **Deploy**.
